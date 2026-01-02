/**
 * AdminUserDetail Page
 * Detailed view of a specific user with activity and admin actions
 */

import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { useNavigation } from '@/lib/hooks/useNavigation';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  Button,
  Avatar,
  AvatarFallback,
  AvatarImage,
  Badge,
} from '@/components/ui';
import { LoadingSpinner, ErrorMessage, EmptyState } from '@/components/ui';
import { useAuthStore } from '@zyp/auth-store';
import { getInitials } from '@/lib/utils';
import { formatRelativeTime } from '@/lib/utils/time';
import { MessageSquare, Users, Shield, Clock } from 'lucide-react';
import type { User, ConversationListItem } from '@/lib/contracts';
import { apiClient } from '@/lib/utils/api-client';

interface UserActivity {
  totalConversations: number;
  totalMessages: number;
  lastActive: string;
  joinedAt: string;
}

export interface AdminUserDetailProps {
  /**
   * Callback fired when page needs to navigate
   * Used in shell mode (no Router context)
   */
  onNavigate?: (path: string) => void;
}

export default function AdminUserDetail({ onNavigate }: AdminUserDetailProps = {}) {
  const params = useParams();
  const { navigate } = useNavigation(onNavigate);
  const userId = params.id as string;
  const currentUser = useAuthStore((state) => state.user);
  const [targetUser, setTargetUser] = useState<User | null>(null);
  const [activity, setActivity] = useState<UserActivity | null>(null);
  const [conversations, setConversations] = useState<ConversationListItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    // Check if current user is admin
    if (currentUser?.settings?.role !== 'admin' && navigate) {
      navigate('/conversations');
      return;
    }

    fetchUserDetails();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [userId, currentUser, navigate]);

  const fetchUserDetails = async () => {
    try {
      const [userResult, activityResult] = await Promise.all([
        apiClient.get<User>(`/users/${userId}`),
        apiClient.get<{ activity: UserActivity; conversations: ConversationListItem[] }>(`/admin/users/${userId}`),
      ]);

      if (userResult.success) {
        setTargetUser(userResult.data);
      }

      if (activityResult.success) {
        setActivity(activityResult.data.activity);
        setConversations(activityResult.data.conversations || []);
      } else {
        setError(activityResult.message || 'Failed to load user activity');
      }
    } catch {
      setError('An error occurred while loading user details');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background">
        <LoadingSpinner message="Loading user details..." />
      </div>
    );
  }

  if (error || !targetUser) {
    return (
      <div className="min-h-screen bg-background">
        <div className="container mx-auto p-6">
          <ErrorMessage message={error || 'User not found'} retry={fetchUserDetails} />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto p-6">
        <Button
          onClick={() => navigate && navigate('/admin/users')}
          variant="ghost"
          className="mb-4"
        >
          ← Back to Users
        </Button>

        {/* User Profile Card */}
        <Card className="mb-6">
          <CardHeader>
            <div className="flex items-start gap-4">
              <Avatar className="h-20 w-20">
                <AvatarImage src={targetUser.avatarUrl || undefined} />
                <AvatarFallback className="text-lg">
                  {targetUser.displayName
                    ? getInitials(
                        targetUser.displayName.split(' ')[0],
                        targetUser.displayName.split(' ')[1] || ''
                      )
                    : 'U'}
                </AvatarFallback>
              </Avatar>

              <div className="flex-1">
                <div className="flex items-center gap-2 mb-2">
                  <h1 className="text-2xl font-bold">{targetUser.displayName}</h1>
                  {targetUser.settings?.role === 'admin' && (
                    <Badge variant="secondary">
                      <Shield className="h-3 w-3 mr-1" />
                      Admin
                    </Badge>
                  )}
                </div>
                <p className="text-muted-foreground">{targetUser.phoneNumber}</p>
                <p className="text-sm text-muted-foreground mt-1">User ID: {targetUser.id}</p>
              </div>

              <div className="flex flex-col gap-2">
                <Button variant="outline" size="sm" disabled>
                  Send Message
                </Button>
                <Button variant="outline" size="sm" disabled>
                  View Actions
                </Button>
              </div>
            </div>
          </CardHeader>
        </Card>

        {/* Activity Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                Conversations
              </CardTitle>
              <MessageSquare className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{activity?.totalConversations || 0}</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                Messages Sent
              </CardTitle>
              <Users className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{activity?.totalMessages || 0}</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                Last Active
              </CardTitle>
              <Clock className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-sm">
                {activity?.lastActive ? formatRelativeTime(activity.lastActive) : 'Never'}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Conversations List */}
        <Card>
          <CardHeader>
            <CardTitle>User Conversations</CardTitle>
          </CardHeader>
          <CardContent>
            {conversations.length === 0 ? (
              <EmptyState
                icon={MessageSquare}
                title="No conversations yet"
                description="This user hasn't participated in any conversations"
              />
            ) : (
              <div className="divide-y">
                {conversations.map((conv) => (
                  <div key={conv.id} className="py-3 flex items-center justify-between">
                    <div>
                      <p className="font-medium">
                        {conv.name || `Conversation ${conv.id.substring(0, 8)}`}
                      </p>
                      <p className="text-sm text-muted-foreground">Type: {conv.type}</p>
                    </div>
                    <Button
                      onClick={() => navigate && navigate(`/conversations/${conv.id}`)}
                      variant="ghost"
                      size="sm"
                    >
                      View
                    </Button>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Admin Actions Placeholder */}
        <Card className="mt-6">
          <CardHeader>
            <CardTitle>Admin Actions</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              <Button variant="outline" className="w-full" disabled>
                Suspend User
              </Button>
              <Button variant="outline" className="w-full" disabled>
                Reset Password
              </Button>
              <Button variant="outline" className="w-full text-red-600" disabled>
                Delete User
              </Button>
              <p className="text-xs text-muted-foreground text-center mt-4">
                Admin actions coming soon
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
