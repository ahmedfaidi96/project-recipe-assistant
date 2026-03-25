import { useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAdminCheck } from '@/hooks/useAdminCheck';
import { useAdminAnalytics } from '@/hooks/useAdminAnalytics';
import { AdminStatCard } from '@/components/admin/AdminStatCard';
import { AIUsageChart } from '@/components/admin/AIUsageChart';
import { ActionBreakdownChart } from '@/components/admin/ActionBreakdownChart';
import { UsersTable } from '@/components/admin/UsersTable';
import { AppHealthIndicator } from '@/components/admin/AppHealthIndicator';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { 
  Users, 
  MessageSquare, 
  Activity, 
  Clock,
  ArrowLeft,
  ShieldAlert
} from 'lucide-react';

export default function AdminDashboard() {
  const navigate = useNavigate();
  const { isAdmin, loading: adminLoading } = useAdminCheck();
  const { 
    users, 
    aiUsageOverTime, 
    actionBreakdown, 
    summaryStats, 
    isLoading: analyticsLoading 
  } = useAdminAnalytics();

  useEffect(() => {
    if (!adminLoading && !isAdmin) {
      navigate('/', { replace: true });
    }
  }, [isAdmin, adminLoading, navigate]);

  if (adminLoading) {
    return (
      <div className="min-h-screen bg-background p-6">
        <div className="max-w-7xl mx-auto space-y-6">
          <Skeleton className="h-8 w-48" />
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            {[1, 2, 3, 4].map((i) => (
              <Skeleton key={i} className="h-32" />
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (!isAdmin) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center space-y-4">
          <ShieldAlert className="h-16 w-16 text-destructive mx-auto" />
          <h1 className="text-2xl font-bold">Access Denied</h1>
          <p className="text-muted-foreground">You don't have permission to view this page.</p>
          <Button asChild>
            <Link to="/">Go Home</Link>
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-7xl mx-auto p-6 space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Button variant="ghost" size="icon" asChild>
              <Link to="/">
                <ArrowLeft className="h-5 w-5" />
              </Link>
            </Button>
            <div>
              <h1 className="text-3xl font-bold">Admin Dashboard</h1>
              <p className="text-muted-foreground">Monitor your app's performance and user activity</p>
            </div>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <AdminStatCard
            title="Total Users"
            value={summaryStats.totalUsers}
            description="Registered accounts"
            icon={Users}
          />
          <AdminStatCard
            title="AI Prompts"
            value={summaryStats.totalAIPrompts}
            description={`${summaryStats.avgPromptsPerUser} avg per user`}
            icon={MessageSquare}
          />
          <AdminStatCard
            title="Active Users"
            value={summaryStats.activeUsers}
            description="Users with activity"
            icon={Activity}
          />
          <AdminStatCard
            title="Est. Total Time"
            value={`${Math.round(summaryStats.totalEstimatedMinutes / 60)}h`}
            description={`${summaryStats.totalEstimatedMinutes} minutes total`}
            icon={Clock}
          />
        </div>

        {/* Charts Row */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          {analyticsLoading ? (
            <>
              <Skeleton className="col-span-2 h-[400px]" />
              <Skeleton className="h-[400px]" />
            </>
          ) : (
            <>
              <AIUsageChart data={aiUsageOverTime} />
              <ActionBreakdownChart data={actionBreakdown} />
            </>
          )}
        </div>

        {/* Health & Users Row */}
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-4">
          <AppHealthIndicator
            totalUsers={summaryStats.totalUsers}
            activeUsers={summaryStats.activeUsers}
            totalAIPrompts={summaryStats.totalAIPrompts}
            avgPromptsPerUser={summaryStats.avgPromptsPerUser}
          />
          {analyticsLoading ? (
            <Skeleton className="col-span-3 h-[400px]" />
          ) : (
            <UsersTable users={users} />
          )}
        </div>
      </div>
    </div>
  );
}
