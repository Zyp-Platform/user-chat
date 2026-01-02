/**
 * AdminDashboard Page
 * Overview of system statistics and KPIs
 */

import { useState, useEffect } from 'react';
import { useNavigation } from '@/lib/hooks/useNavigation';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from '@/components/ui';
import {
  LoadingSpinner,
  ErrorMessage,
} from '@/components/ui';

import { useAuthStore } from '@zyp/auth-store';
import { MessageSquare, Users, TrendingUp, AlertCircle } from 'lucide-react';
import { apiClient } from '@/lib/utils/api-client';

interface DashboardStats {
  totalConversations: number;
  totalMessages: number;
  activeUsers: number;
  flaggedContent: number;
  newConversationsToday: number;
  newMessagesToday: number;
}

export interface AdminDashboardProps {
  /**
   * Callback fired when page needs to navigate
   * Used in shell mode (no Router context)
   */
  onNavigate?: (path: string) => void;
}

export default function AdminDashboard({ onNavigate }: AdminDashboardProps = {}) {
  const { navigate } = useNavigation(onNavigate);
  const user = useAuthStore((state) => state.user);
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    // Check if user is admin
    if (user?.settings?.role !== 'admin' && navigate) {
      navigate('/conversations');
      return;
    }

    fetchDashboardStats();
  }, [user, navigate]);

  const fetchDashboardStats = async () => {
    try {
      const result = await apiClient.get<DashboardStats>('/admin/dashboard');

      if (result.success) {
        setStats(result.data);
      } else {
        setError(result.message || 'Failed to load dashboard stats');
      }
    } catch {
      setError('An error occurred while loading dashboard');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <LoadingSpinner />
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-background">
        <div className="container mx-auto p-6">
          <ErrorMessage message={error} retry={fetchDashboardStats} />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto p-6">
        <div className="mb-6">
          <h1 className="text-3xl font-bold mb-2">Admin Dashboard</h1>
          <p className="text-muted-foreground">System overview and statistics</p>
        </div>

        {/* KPI Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {/* Total Conversations */}
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                Total Conversations
              </CardTitle>
              <MessageSquare className="h-5 w-5 text-muted-foreground" aria-hidden="true" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">{stats?.totalConversations || 0}</div>
              {stats?.newConversationsToday !== undefined && (
                <p className="text-xs text-muted-foreground mt-1">
                  +{stats.newConversationsToday} today
                </p>
              )}
            </CardContent>
          </Card>

          {/* Total Messages */}
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                Total Messages
              </CardTitle>
              <TrendingUp className="h-5 w-5 text-muted-foreground" aria-hidden="true" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">{stats?.totalMessages || 0}</div>
              {stats?.newMessagesToday !== undefined && (
                <p className="text-xs text-muted-foreground mt-1">
                  +{stats.newMessagesToday} today
                </p>
              )}
            </CardContent>
          </Card>

          {/* Active Users */}
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                Active Users
              </CardTitle>
              <Users className="h-5 w-5 text-muted-foreground" aria-hidden="true" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">{stats?.activeUsers || 0}</div>
              <p className="text-xs text-muted-foreground mt-1">Last 24 hours</p>
            </CardContent>
          </Card>

          {/* Flagged Content */}
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                Flagged Content
              </CardTitle>
              <AlertCircle className="h-5 w-5 text-red-500" aria-hidden="true" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-red-600">{stats?.flaggedContent || 0}</div>
              <p className="text-xs text-muted-foreground mt-1">Needs review</p>
            </CardContent>
          </Card>
        </div>

        {/* Quick Actions */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card
            className="cursor-pointer hover:bg-muted/50 transition-colors"
            onClick={() => navigate && navigate('/admin/users')}
            role="button"
            tabIndex={0}
            onKeyDown={(e: React.KeyboardEvent) => e.key === 'Enter' && navigate && navigate('/admin/users')}
            aria-label="Manage users"
          >
            <CardHeader>
              <CardTitle>Manage Users</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground">
                View and manage user accounts, roles, and permissions
              </p>
            </CardContent>
          </Card>

          <Card
            className="cursor-pointer hover:bg-muted/50 transition-colors"
            onClick={() => navigate && navigate('/admin/reports')}
            role="button"
            tabIndex={0}
            onKeyDown={(e: React.KeyboardEvent) => e.key === 'Enter' && navigate && navigate('/admin/reports')}
            aria-label="Review reports"
          >
            <CardHeader>
              <CardTitle>Review Reports</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground">
                Handle flagged content and user reports
              </p>
            </CardContent>
          </Card>

          <Card className="cursor-pointer hover:bg-muted/50 transition-colors opacity-50">
            <CardHeader>
              <CardTitle>System Settings</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground">
                Configure system-wide settings (Coming soon)
              </p>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
