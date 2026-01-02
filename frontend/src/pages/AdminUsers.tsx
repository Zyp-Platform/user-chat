/**
 * AdminUsers Page
 * List and manage all users
 */

import { useState, useEffect } from 'react';
import { useNavigation } from '@/lib/hooks/useNavigation';
import {
  Card,
  CardContent,
  Input,
  Button,
  Avatar,
  AvatarFallback,
  AvatarImage,
  Badge,
} from '@/components/ui';
import { LoadingSpinner, ErrorMessage, EmptyState } from '@/components/ui';
import { useAuthStore } from '@zyp/auth-store';
import { getInitials } from '@/lib/utils';
import { Search, Users, ChevronRight } from 'lucide-react';
import type { UserListItem } from '@/lib/contracts';
import { apiClient } from '@/lib/utils/api-client';

export interface AdminUsersProps {
  /**
   * Callback fired when page needs to navigate
   * Used in shell mode (no Router context)
   */
  onNavigate?: (path: string) => void;
}

export default function AdminUsers({ onNavigate }: AdminUsersProps = {}) {
  const { navigate } = useNavigation(onNavigate);
  const user = useAuthStore((state) => state.user);
  const [users, setUsers] = useState<UserListItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    // Check if user is admin
    if (user?.settings?.role !== 'admin' && navigate) {
      navigate('/conversations');
      return;
    }

    fetchUsers();
  }, [user, navigate]);

  const fetchUsers = async () => {
    try {
      const result = await apiClient.get<UserListItem[]>('/admin/users');

      if (result.success) {
        setUsers(result.data || []);
      } else {
        setError(result.message || 'Failed to load users');
      }
    } catch {
      setError('An error occurred while loading users');
    } finally {
      setLoading(false);
    }
  };

  const filteredUsers = users.filter(
    (u) =>
      u.displayName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      u.phoneNumber?.includes(searchTerm) ||
      u.id.includes(searchTerm)
  );

  if (loading) {
    return (
      <div className="min-h-screen bg-background">
        <LoadingSpinner message="Loading users..." />
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-background">
        <div className="container mx-auto p-6">
          <ErrorMessage message={error} retry={fetchUsers} />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto p-6">
        <div className="mb-6">
          <Button onClick={() => navigate && navigate('/admin')} variant="ghost" className="mb-4">
            ← Back to Dashboard
          </Button>
          <h1 className="text-3xl font-bold mb-2">Manage Users</h1>
          <p className="text-muted-foreground">View and search all users ({users.length} total)</p>
        </div>

        {/* Search */}
        <div className="mb-6">
          <div className="relative max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search by name, phone, or ID..."
              value={searchTerm}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) => setSearchTerm(e.target.value)}
              className="pl-9"
              aria-label="Search users"
            />
          </div>
        </div>

        {/* User List */}
        {filteredUsers.length === 0 ? (
          <EmptyState
            icon={Users}
            title={searchTerm ? 'No users found' : 'No users yet'}
            description={
              searchTerm
                ? 'Try adjusting your search criteria'
                : 'Users will appear here once they register'
            }
          />
        ) : (
          <Card>
            <CardContent className="p-0">
              <div className="divide-y">
                {filteredUsers.map((userItem) => (
                  <button
                    key={userItem.id}
                    onClick={() => navigate && navigate(`/admin/users/${userItem.id}`)}
                    className="w-full flex items-center gap-4 p-4 hover:bg-muted/50 transition-colors min-h-[88px]"
                    aria-label={`View details for ${userItem.displayName}`}
                  >
                    <Avatar className="h-14 w-14 flex-shrink-0">
                      <AvatarImage src={userItem.avatarUrl || undefined} />
                      <AvatarFallback>
                        {userItem.displayName
                          ? getInitials(
                              userItem.displayName.split(' ')[0],
                              userItem.displayName.split(' ')[1] || ''
                            )
                          : 'U'}
                      </AvatarFallback>
                    </Avatar>

                    <div className="flex-1 text-left min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <h3 className="font-semibold truncate">{userItem.displayName}</h3>
                        {userItem.settings?.role === 'admin' && (
                          <Badge variant="secondary">Admin</Badge>
                        )}
                      </div>
                      <p className="text-sm text-muted-foreground truncate">
                        {userItem.phoneNumber}
                      </p>
                      <p className="text-xs text-muted-foreground truncate">ID: {userItem.id}</p>
                    </div>

                    <ChevronRight className="h-5 w-5 text-muted-foreground flex-shrink-0" />
                  </button>
                ))}
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
