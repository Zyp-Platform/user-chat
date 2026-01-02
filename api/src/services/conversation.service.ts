/**
 * Conversation Service
 * Adapted for user-chat microservice (cross-database architecture)
 *
 * Business logic for conversation management and participants
 */

import { conversationRepository } from '../repositories/conversation.repository.js';
import { conversationParticipantRepository } from '../repositories/conversation-participant.repository.js';
import type {
  Conversation,
  CreateConversationInput,
  UpdateConversationInput as UpdateConversationInputBase,
  ConversationParticipant,
  CreateConversationParticipantInput,
} from '../contracts.js';
import { checkUserBlock, getUserProfile } from '../utils/user-core-client.js';
// @ts-expect-error - Workspace module resolution with NodeNext moduleResolution
// Root tsconfig.json created for path resolution, but NodeNext may not resolve correctly
// See: ADR-004 (workspace TypeScript configuration) - Prisma TS2834 affects module resolution
import { BadRequestError, NotFoundError } from '@zyp/fastify-plugins';

// Re-export for use in controllers
export type UpdateConversationInput = UpdateConversationInputBase;

export interface CreateConversationWithParticipantsInput {
  type: 'direct' | 'group';
  createdBy: string;
  participantIds: string[];
  title?: string;
  name?: string;
  avatarUrl?: string;
}

export interface ConversationWithParticipants extends Conversation {
  participants: ConversationParticipant[];
}

export class ConversationService {
  /**
   * Create a new conversation with participants
   */
  async createConversation(
    input: CreateConversationWithParticipantsInput,
    token: string
  ): Promise<ConversationWithParticipants> {
    // Validate conversation type and participants
    if (input.type === 'direct' && input.participantIds.length !== 2) {
      throw new BadRequestError('Direct conversations must have exactly 2 participants');
    }

    if (input.type === 'group' && input.participantIds.length < 2) {
      throw new BadRequestError('Group conversations must have at least 2 participants');
    }

    // Ensure creator is in participant list
    if (!input.participantIds.includes(input.createdBy)) {
      input.participantIds.push(input.createdBy);
    }

    // Check for blocks between participants
    for (let i = 0; i < input.participantIds.length; i++) {
      for (let j = i + 1; j < input.participantIds.length; j++) {
        const hasBlock = await checkUserBlock(
          input.participantIds[i],
          input.participantIds[j],
          token
        );
        if (hasBlock) {
          throw new BadRequestError('Cannot create conversation with blocked users');
        }
      }
    }

    // For direct conversations, check if one already exists
    if (input.type === 'direct') {
      const existing = await conversationRepository.findDirectConversation(
        input.participantIds[0],
        input.participantIds[1]
      );
      if (existing) {
        const participants = await conversationParticipantRepository.findAllByConversation(
          existing.id
        );
        return {
          ...existing,
          participants,
        };
      }
    }

    // Get user profile for denormalization
    const creatorProfile = await getUserProfile(input.createdBy, token);

    // Create conversation
    const conversationInput: CreateConversationInput = {
      type: input.type,
      createdBy: input.createdBy,
      createdByName: (creatorProfile?.displayName ?? undefined) as string | undefined,
      title: input.title,
      name: input.name,
      avatarUrl: input.avatarUrl,
    };

    const conversation = await conversationRepository.create(conversationInput);

    // Add participants
    const participants: ConversationParticipant[] = [];
    for (const participantId of input.participantIds) {
      const participantProfile = await getUserProfile(participantId, token);

      const participantInput: CreateConversationParticipantInput = {
        conversationId: conversation.id,
        userId: participantId,
        userName: (participantProfile?.displayName ?? undefined) as string | undefined,
        userAvatar: (participantProfile?.avatarUrl ?? undefined) as string | undefined,
        role: participantId === input.createdBy ? 'admin' : 'member',
        status: 'accepted',
      };

      const participant = await conversationParticipantRepository.create(participantInput);
      participants.push(participant);
    }

    return {
      ...conversation,
      participants,
    };
  }

  /**
   * Get all conversations for a user
   */
  async getUserConversations(userId: string): Promise<Conversation[]> {
    return await conversationRepository.findByUserId(userId);
  }

  /**
   * Get conversation with participants
   */
  async getConversationWithParticipants(
    conversationId: string
  ): Promise<ConversationWithParticipants | null> {
    const conversation = await conversationRepository.findById(conversationId);
    if (!conversation) {
      return null;
    }

    const participants =
      await conversationParticipantRepository.findAllByConversation(conversationId);

    return {
      ...conversation,
      participants,
    };
  }

  /**
   * Update conversation details
   */
  async updateConversation(
    conversationId: string,
    userId: string,
    updates: UpdateConversationInputBase
  ): Promise<Conversation> {
    const conversation = await conversationRepository.findById(conversationId);
    if (!conversation) {
      throw new NotFoundError('Conversation not found');
    }

    const isParticipant = await conversationParticipantRepository.isParticipant(
      conversationId,
      userId
    );
    if (!isParticipant) {
      throw new BadRequestError('You are not a participant in this conversation');
    }

    if (conversation.type === 'group') {
      const isAdmin = await conversationParticipantRepository.isAdmin(conversationId, userId);
      if (!isAdmin) {
        throw new BadRequestError('Only admins can update group conversations');
      }
    }

    return await conversationRepository.update(conversationId, updates);
  }

  /**
   * Add participant to conversation
   */
  async addParticipant(
    conversationId: string,
    userId: string,
    newParticipantId: string,
    token: string
  ): Promise<ConversationParticipant> {
    const conversation = await conversationRepository.findById(conversationId);
    if (!conversation || conversation.type !== 'group') {
      throw new NotFoundError('Can only add participants to group conversations');
    }

    const isAdmin = await conversationParticipantRepository.isAdmin(conversationId, userId);
    if (!isAdmin) {
      throw new BadRequestError('Only admins can add participants');
    }

    const isAlreadyParticipant = await conversationParticipantRepository.isParticipant(
      conversationId,
      newParticipantId
    );
    if (isAlreadyParticipant) {
      throw new BadRequestError('User is already a participant');
    }

    // Check for blocks
    const participants =
      await conversationParticipantRepository.findAllByConversation(conversationId);
    for (const participant of participants) {
      const hasBlock = await checkUserBlock(participant.userId, newParticipantId, token);
      if (hasBlock) {
        throw new BadRequestError('Cannot add user due to blocking');
      }
    }

    // Get user profile for denormalization
    const userProfile = await getUserProfile(newParticipantId, token);

    const input: CreateConversationParticipantInput = {
      conversationId,
      userId: newParticipantId,
      userName: (userProfile?.displayName ?? undefined) as string | undefined,
      userAvatar: (userProfile?.avatarUrl ?? undefined) as string | undefined,
      role: 'member',
      status: 'accepted',
    };

    return await conversationParticipantRepository.create(input);
  }

  /**
   * Remove participant from conversation
   */
  async removeParticipant(
    conversationId: string,
    userId: string,
    participantIdToRemove: string
  ): Promise<void> {
    const isAdmin = await conversationParticipantRepository.isAdmin(conversationId, userId);
    if (!isAdmin && userId !== participantIdToRemove) {
      throw new BadRequestError('Only admins can remove other participants');
    }

    const participant = await conversationParticipantRepository.findByConversationAndUser(
      conversationId,
      participantIdToRemove
    );

    if (!participant) {
      throw new NotFoundError('User is not a participant');
    }

    await conversationParticipantRepository.delete(participant.id);
  }

  /**
   * Pin conversation for user
   */
  async pinConversation(conversationId: string, userId: string): Promise<void> {
    const participant = await conversationParticipantRepository.findByConversationAndUser(
      conversationId,
      userId
    );
    if (!participant) {
      throw new BadRequestError('You are not a participant in this conversation');
    }

    await conversationParticipantRepository.pin(participant.id);
  }

  /**
   * Archive conversation for user
   */
  async archiveConversation(conversationId: string, userId: string): Promise<void> {
    const participant = await conversationParticipantRepository.findByConversationAndUser(
      conversationId,
      userId
    );
    if (!participant) {
      throw new BadRequestError('You are not a participant in this conversation');
    }

    await conversationParticipantRepository.archive(participant.id);
  }

  /**
   * Mute conversation for user
   */
  async muteConversation(conversationId: string, userId: string, mutedUntil?: Date): Promise<void> {
    const participant = await conversationParticipantRepository.findByConversationAndUser(
      conversationId,
      userId
    );
    if (!participant) {
      throw new BadRequestError('You are not a participant in this conversation');
    }

    await conversationParticipantRepository.mute(participant.id, mutedUntil);
  }

  /**
   * Delete conversation (soft delete)
   */
  async deleteConversation(conversationId: string, userId: string): Promise<Conversation> {
    const conversation = await conversationRepository.findById(conversationId);
    if (!conversation) {
      throw new NotFoundError('Conversation not found');
    }

    // Verify user is a participant
    const isParticipant = await conversationParticipantRepository.isParticipant(
      conversationId,
      userId
    );
    if (!isParticipant) {
      throw new BadRequestError('You are not a participant in this conversation');
    }

    // Delete the conversation
    return await conversationRepository.delete(conversationId);
  }

  /**
   * Get pending conversation requests for user
   */
  async getPendingRequests(userId: string): Promise<ConversationParticipant[]> {
    return await conversationParticipantRepository.findPendingRequests(userId);
  }

  /**
   * Accept conversation request
   */
  async acceptRequest(conversationId: string, userId: string): Promise<void> {
    const participant = await conversationParticipantRepository.findByConversationAndUser(
      conversationId,
      userId
    );
    if (!participant) {
      throw new BadRequestError('You are not a participant in this conversation');
    }

    await conversationParticipantRepository.updateStatus(participant.id, 'accepted');
  }

  /**
   * Decline conversation request
   */
  async declineRequest(conversationId: string, userId: string): Promise<void> {
    const participant = await conversationParticipantRepository.findByConversationAndUser(
      conversationId,
      userId
    );
    if (!participant) {
      throw new BadRequestError('You are not a participant in this conversation');
    }

    await conversationParticipantRepository.updateStatus(participant.id, 'declined');
  }
}

export const conversationService = new ConversationService();
