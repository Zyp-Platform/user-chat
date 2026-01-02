/**
 * User Chat Database Seed Script
 * Seeds test data for conversations, messages, participants, and reactions
 * Uses faker for realistic, deterministic data generation
 */

import { PrismaClient } from './generated/client/index.js';
import { faker } from '@faker-js/faker';
import { randomUUID } from 'crypto';

const prisma = new PrismaClient();

// Seed faker for deterministic data
faker.seed(12346);

// ============================================================================
// Factory Functions - Create realistic test data
// ============================================================================

/**
 * Common emoji reactions
 */
const COMMON_EMOJIS = ['👍', '❤️', '😂', '😮', '😢', '🔥', '🎉', '👏', '✅', '❌'];

/**
 * Message content templates for realistic conversations
 */
const MESSAGE_TEMPLATES = [
  () => ({ text: faker.lorem.sentence() }),
  () => ({ text: `Hey! ${faker.lorem.sentence()}` }),
  () => ({ text: `I think ${faker.lorem.sentence().toLowerCase()}` }),
  () => ({ text: `What do you think about ${faker.word.words(3)}?` }),
  () => ({ text: `That's interesting! ${faker.lorem.sentence()}` }),
  () => ({ text: `Agreed! ${faker.lorem.words(5)}` }),
  () => ({ text: `Thanks for sharing!` }),
  () => ({ text: `Let me know when you're available` }),
];

/**
 * Create a conversation
 */
function makeConversation(createdBy: string, type: 'direct' | 'group' = 'direct') {
  return {
    id: randomUUID(),
    type,
    title: type === 'group' ? faker.company.catchPhrase() : null,
    name: type === 'group' ? faker.company.buzzPhrase() : null,
    avatarUrl: faker.helpers.maybe(() => faker.image.avatar(), { probability: 0.5 }),
    createdBy,
    createdByName: faker.person.fullName(),
    lastMessageAt: faker.date.recent({ days: 7 }),
  };
}

/**
 * Create a conversation participant
 */
function makeParticipant(conversationId: string, userId: string, role: 'admin' | 'member' = 'member') {
  return {
    id: randomUUID(),
    conversationId,
    userId,
    userName: faker.person.fullName(),
    userAvatar: faker.helpers.maybe(() => faker.image.avatar(), { probability: 0.6 }),
    role,
    joinedAt: faker.date.past({ years: 1 }),
    lastReadAt: faker.helpers.maybe(() => faker.date.recent({ days: 1 }), { probability: 0.7 }),
    muted: faker.helpers.maybe(() => faker.datatype.boolean(), { probability: 0.1 }),
    mutedUntil: null,
    pinned: faker.helpers.maybe(() => faker.datatype.boolean(), { probability: 0.2 }),
    archived: faker.helpers.maybe(() => faker.datatype.boolean(), { probability: 0.1 }),
    status: 'accepted',
  };
}

/**
 * Create a message in a conversation
 */
function makeMessage(conversationId: string, senderId: string) {
  const contentType = faker.helpers.arrayElement(['text', 'text', 'text', 'photo', 'link']); // Bias toward text
  const status = faker.helpers.arrayElement(['sent', 'delivered', 'read']);

  return {
    id: randomUUID(),
    conversationId,
    senderId,
    senderName: faker.person.fullName(),
    senderAvatar: faker.helpers.maybe(() => faker.image.avatar(), { probability: 0.6 }),
    content: faker.helpers.arrayElement(MESSAGE_TEMPLATES)(),
    type: contentType,
    replyTo: null, // Simplified for seed - could add reply chains
    status,
    sentAt: faker.date.recent({ days: 30 }),
    deliveredAt: status !== 'sent' ? faker.date.recent({ days: 29 }) : null,
    readAt: status === 'read' ? faker.date.recent({ days: 28 }) : null,
    deleted: false,
    edited: faker.helpers.maybe(() => faker.datatype.boolean(), { probability: 0.1 }),
    editedAt: null,
  };
}

/**
 * Create a message reaction
 */
function makeReaction(messageId: string, userId: string) {
  return {
    id: randomUUID(),
    messageId,
    userId,
    userName: faker.person.fullName(),
    userAvatar: faker.helpers.maybe(() => faker.image.avatar(), { probability: 0.6 }),
    emoji: faker.helpers.arrayElement(COMMON_EMOJIS),
    createdAt: faker.date.recent({ days: 7 }),
  };
}

/**
 * Create a user block relationship
 */
function makeUserBlock(blockerId: string, blockedId: string) {
  return {
    id: randomUUID(),
    blockerId,
    blockedId,
    blockedAt: faker.date.recent({ days: 60 }),
    reason: faker.helpers.maybe(() => faker.lorem.sentence(), { probability: 0.5 }),
  };
}

// ============================================================================
// Main Seed Function
// ============================================================================

async function main() {
  console.log('🌱 Seeding user-chat database...\n');

  // Clean existing data
  console.log('🧹 Cleaning existing data...');
  await prisma.messageReaction.deleteMany();
  await prisma.message.deleteMany();
  await prisma.conversationParticipant.deleteMany();
  await prisma.conversation.deleteMany();
  await prisma.userBlock.deleteMany();
  console.log('✅ Existing data cleared\n');

  // Create test user IDs (these would normally come from user-core service)
  const testUserIds = Array.from({ length: 15 }, () => randomUUID());

  // ============================================================================
  // Seed Direct Conversations (10)
  // ============================================================================
  console.log('💬 Seeding direct conversations...');
  const directConversations = [];

  for (let i = 0; i < 10; i++) {
    const user1 = faker.helpers.arrayElement(testUserIds);
    const user2 = faker.helpers.arrayElement(testUserIds.filter((id) => id !== user1));

    const conversation = await prisma.conversation.create({
      data: makeConversation(user1, 'direct'),
    });

    // Add participants
    await prisma.conversationParticipant.create({
      data: makeParticipant(conversation.id, user1, 'member'),
    });
    await prisma.conversationParticipant.create({
      data: makeParticipant(conversation.id, user2, 'member'),
    });

    directConversations.push({ conversation, participants: [user1, user2] });
  }
  console.log(`✅ Created ${directConversations.length} direct conversations\n`);

  // ============================================================================
  // Seed Group Conversations (5)
  // ============================================================================
  console.log('👥 Seeding group conversations...');
  const groupConversations = [];

  for (let i = 0; i < 5; i++) {
    const creator = faker.helpers.arrayElement(testUserIds);
    const participantCount = faker.number.int({ min: 3, max: 8 });
    const participants = [creator];

    // Add random participants
    while (participants.length < participantCount) {
      const userId = faker.helpers.arrayElement(testUserIds);
      if (!participants.includes(userId)) {
        participants.push(userId);
      }
    }

    const conversation = await prisma.conversation.create({
      data: makeConversation(creator, 'group'),
    });

    // Add participants (first one is admin/creator)
    for (let j = 0; j < participants.length; j++) {
      await prisma.conversationParticipant.create({
        data: makeParticipant(conversation.id, participants[j], j === 0 ? 'admin' : 'member'),
      });
    }

    groupConversations.push({ conversation, participants });
  }
  console.log(`✅ Created ${groupConversations.length} group conversations\n`);

  // ============================================================================
  // Seed Messages (10-20 per conversation)
  // ============================================================================
  console.log('📨 Seeding messages...');
  let totalMessages = 0;
  const allConversations = [...directConversations, ...groupConversations];
  const allMessages = [];

  for (const { conversation, participants } of allConversations) {
    const messageCount = faker.number.int({ min: 10, max: 20 });

    for (let i = 0; i < messageCount; i++) {
      const senderId = faker.helpers.arrayElement(participants);
      const message = await prisma.message.create({
        data: makeMessage(conversation.id, senderId),
      });
      allMessages.push(message);
      totalMessages++;
    }
  }
  console.log(`✅ Created ${totalMessages} messages\n`);

  // ============================================================================
  // Seed Message Reactions (15-20% of messages get reactions)
  // ============================================================================
  console.log('❤️ Seeding message reactions...');
  let totalReactions = 0;

  // Select ~20% of messages to add reactions to
  const messagesWithReactions = faker.helpers.arrayElements(
    allMessages,
    Math.floor(allMessages.length * 0.2)
  );

  for (const message of messagesWithReactions) {
    const reactionCount = faker.number.int({ min: 1, max: 5 });
    const reactors = faker.helpers.arrayElements(testUserIds, reactionCount);

    for (const userId of reactors) {
      await prisma.messageReaction.create({
        data: makeReaction(message.id, userId),
      });
      totalReactions++;
    }
  }
  console.log(`✅ Created ${totalReactions} message reactions\n`);

  // ============================================================================
  // Seed User Blocks (5-8)
  // ============================================================================
  console.log('🚫 Seeding user blocks...');
  const blockCount = faker.number.int({ min: 5, max: 8 });
  const blockedPairs = new Set<string>();

  for (let i = 0; i < blockCount; i++) {
    const blocker = faker.helpers.arrayElement(testUserIds);
    const blocked = faker.helpers.arrayElement(testUserIds.filter((id) => id !== blocker));
    const pairKey = `${blocker}-${blocked}`;

    if (!blockedPairs.has(pairKey)) {
      await prisma.userBlock.create({
        data: makeUserBlock(blocker, blocked),
      });
      blockedPairs.add(pairKey);
    }
  }
  console.log(`✅ Created ${blockedPairs.size} user blocks\n`);

  // ============================================================================
  // Summary
  // ============================================================================
  console.log('✅ Seeding completed successfully!\n');
  console.log('📊 Summary:');
  console.log(`  - Conversations: ${await prisma.conversation.count()} (${directConversations.length} direct, ${groupConversations.length} group)`);
  console.log(`  - Participants: ${await prisma.conversationParticipant.count()}`);
  console.log(`  - Messages: ${await prisma.message.count()}`);
  console.log(`  - Reactions: ${await prisma.messageReaction.count()}`);
  console.log(`  - User Blocks: ${await prisma.userBlock.count()}`);
  console.log('\n💡 Run "cd apps/user-chat/api && pnpm prisma studio" to view the data\n');
}

main()
  .catch((e) => {
    console.error('❌ Seeding failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
