/**
 * AdminReports Page
 * List and manage flagged content and user reports
 */

import { useState, useEffect } from 'react';
import { useNavigation } from '@/lib/hooks/useNavigation';
import { Card, CardContent, CardHeader, CardTitle, Button, Badge } from '@/components/ui';
import { LoadingSpinner, ErrorMessage, EmptyState } from '@/components/ui';
import { useAuthStore } from '@zyp/auth-store';
import { formatRelativeTime } from '@/lib/utils/time';
import { AlertCircle, CheckCircle, Clock } from 'lucide-react';
import { apiClient } from '@/lib/utils/api-client';

interface Report {
  id: string;
  type: 'message' | 'conversation' | 'user';
  reportedById: string;
  reportedByName?: string;
  targetId: string;
  targetType: string;
  reason: string;
  description?: string;
  status: 'pending' | 'reviewed' | 'resolved' | 'dismissed';
  createdAt: string;
  reviewedAt?: string;
  reviewedBy?: string;
}

export interface AdminReportsProps {
  /**
   * Callback fired when page needs to navigate
   * Used in shell mode (no Router context)
   */
  onNavigate?: (path: string) => void;
}

export default function AdminReports({ onNavigate }: AdminReportsProps = {}) {
  const { navigate } = useNavigation(onNavigate);
  const user = useAuthStore((state) => state.user);
  const [reports, setReports] = useState<Report[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [filter, setFilter] = useState<'all' | 'pending' | 'resolved'>('all');

  useEffect(() => {
    // Check if user is admin
    if (user?.settings?.role !== 'admin' && navigate) {
      navigate('/conversations');
      return;
    }

    fetchReports();
  }, [user, navigate]);

  const fetchReports = async () => {
    try {
      const result = await apiClient.get<Report[]>('/admin/reports');

      if (result.success) {
        setReports(result.data || []);
      } else {
        setError(result.message || 'Failed to load reports');
      }
    } catch {
      setError('An error occurred while loading reports');
    } finally {
      setLoading(false);
    }
  };

  const handleResolveReport = async (reportId: string) => {
    try {
      const result = await apiClient.post(`/admin/reports/${reportId}/resolve`);

      if (result.success) {
        // Update local state
        setReports((prev) =>
          prev.map((report) =>
            report.id === reportId
              ? { ...report, status: 'resolved', reviewedAt: new Date().toISOString() }
              : report
          )
        );
      } else {
        alert(result.message || 'Failed to resolve report');
      }
    } catch {
      alert('An error occurred while resolving report');
    }
  };

  const filteredReports = reports.filter((report) => {
    if (filter === 'all') return true;
    if (filter === 'pending') return report.status === 'pending';
    if (filter === 'resolved') return report.status === 'resolved';
    return true;
  });

  const pendingCount = reports.filter((r) => r.status === 'pending').length;
  const resolvedCount = reports.filter((r) => r.status === 'resolved').length;

  if (loading) {
    return (
      <div className="min-h-screen bg-background">
        <LoadingSpinner message="Loading reports..." />
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-background">
        <div className="container mx-auto p-6">
          <ErrorMessage message={error} retry={fetchReports} />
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
          <h1 className="text-3xl font-bold mb-2">Content Reports</h1>
          <p className="text-muted-foreground">
            Review and manage flagged content ({reports.length} total)
          </p>
        </div>

        {/* Filter Tabs */}
        <div className="flex gap-2 mb-6">
          <Button
            onClick={() => setFilter('all')}
            variant={filter === 'all' ? 'default' : 'outline'}
            size="sm"
          >
            All ({reports.length})
          </Button>
          <Button
            onClick={() => setFilter('pending')}
            variant={filter === 'pending' ? 'default' : 'outline'}
            size="sm"
          >
            <Clock className="h-4 w-4 mr-1" />
            Pending ({pendingCount})
          </Button>
          <Button
            onClick={() => setFilter('resolved')}
            variant={filter === 'resolved' ? 'default' : 'outline'}
            size="sm"
          >
            <CheckCircle className="h-4 w-4 mr-1" />
            Resolved ({resolvedCount})
          </Button>
        </div>

        {/* Reports List */}
        {filteredReports.length === 0 ? (
          <EmptyState
            icon={AlertCircle}
            title={filter === 'pending' ? 'No pending reports' : 'No reports found'}
            description={
              filter === 'pending'
                ? 'All reports have been reviewed'
                : 'Reports will appear here when users flag content'
            }
          />
        ) : (
          <div className="space-y-4">
            {filteredReports.map((report) => (
              <Card key={report.id}>
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div>
                      <CardTitle className="text-lg flex items-center gap-2">
                        <AlertCircle className="h-5 w-5 text-red-500" />
                        {report.type.charAt(0).toUpperCase() + report.type.slice(1)} Report
                      </CardTitle>
                      <p className="text-sm text-muted-foreground mt-1">
                        Reported {formatRelativeTime(report.createdAt)}
                        {report.reportedByName && ` by ${report.reportedByName}`}
                      </p>
                    </div>
                    <Badge
                      variant={
                        report.status === 'pending'
                          ? 'default'
                          : report.status === 'resolved'
                            ? 'secondary'
                            : 'outline'
                      }
                    >
                      {report.status}
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    <div>
                      <p className="text-sm font-medium mb-1">Reason:</p>
                      <p className="text-sm text-muted-foreground">{report.reason}</p>
                    </div>

                    {report.description && (
                      <div>
                        <p className="text-sm font-medium mb-1">Description:</p>
                        <p className="text-sm text-muted-foreground">{report.description}</p>
                      </div>
                    )}

                    <div className="grid grid-cols-2 gap-4 text-xs text-muted-foreground">
                      <div>
                        <span className="font-medium">Report ID:</span> {report.id.substring(0, 8)}
                        ...
                      </div>
                      <div>
                        <span className="font-medium">Target ID:</span>{' '}
                        {report.targetId.substring(0, 8)}...
                      </div>
                    </div>

                    {report.status === 'pending' ? (
                      <div className="flex gap-2 pt-2">
                        <Button
                          onClick={() => handleResolveReport(report.id)}
                          size="sm"
                          className="flex-1"
                        >
                          <CheckCircle className="h-4 w-4 mr-1" />
                          Resolve
                        </Button>
                        <Button variant="outline" size="sm" className="flex-1" disabled>
                          View Content
                        </Button>
                      </div>
                    ) : (
                      <div className="pt-2">
                        <p className="text-xs text-muted-foreground">
                          Reviewed {report.reviewedAt && formatRelativeTime(report.reviewedAt)}
                        </p>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
