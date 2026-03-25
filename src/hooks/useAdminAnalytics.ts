import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';

interface UserWithActivity {
  id: string;
  display_name: string | null;
  avatar_url: string | null;
  created_at: string;
  activity_count: number;
  ai_prompts_count: number;
  last_active: string | null;
  estimated_time_minutes: number;
}

interface DailyAIUsage {
  date: string;
  prompts: number;
}

interface ActionTypeBreakdown {
  action_type: string;
  count: number;
}

export function useAdminAnalytics() {
  // Fetch all users with their activity counts
  const usersQuery = useQuery({
    queryKey: ['admin-users'],
    queryFn: async (): Promise<UserWithActivity[]> => {
      // Get all profiles
      const { data: profiles, error: profilesError } = await supabase
        .from('profiles')
        .select('*')
        .order('created_at', { ascending: false });

      if (profilesError) throw profilesError;

      // Get all activity
      const { data: activity, error: activityError } = await supabase
        .from('user_activity')
        .select('*');

      if (activityError) throw activityError;

      // Aggregate activity per user
      const userActivityMap = new Map<string, {
        total: number;
        aiPrompts: number;
        lastActive: string | null;
        timestamps: string[];
      }>();

      activity?.forEach((act) => {
        const existing = userActivityMap.get(act.user_id) || {
          total: 0,
          aiPrompts: 0,
          lastActive: null,
          timestamps: []
        };

        existing.total += 1;
        existing.timestamps.push(act.created_at);

        if (act.action_type === 'ask_ai_question') {
          existing.aiPrompts += 1;
        }

        if (!existing.lastActive || act.created_at > existing.lastActive) {
          existing.lastActive = act.created_at;
        }

        userActivityMap.set(act.user_id, existing);
      });

      return (profiles || []).map((profile) => {
        const userActivity = userActivityMap.get(profile.id);
        
        // Estimate time: assume 2 minutes per action as baseline
        const estimatedTime = (userActivity?.total || 0) * 2;

        return {
          id: profile.id,
          display_name: profile.display_name,
          avatar_url: profile.avatar_url,
          created_at: profile.created_at,
          activity_count: userActivity?.total || 0,
          ai_prompts_count: userActivity?.aiPrompts || 0,
          last_active: userActivity?.lastActive || null,
          estimated_time_minutes: estimatedTime
        };
      });
    }
  });

  // Fetch AI usage over time (last 30 days)
  const aiUsageQuery = useQuery({
    queryKey: ['admin-ai-usage'],
    queryFn: async (): Promise<DailyAIUsage[]> => {
      const thirtyDaysAgo = new Date();
      thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

      const { data, error } = await supabase
        .from('user_activity')
        .select('created_at')
        .eq('action_type', 'ask_ai_question')
        .gte('created_at', thirtyDaysAgo.toISOString());

      if (error) throw error;

      // Group by date
      const dailyMap = new Map<string, number>();
      
      // Initialize last 30 days with 0
      for (let i = 0; i < 30; i++) {
        const date = new Date();
        date.setDate(date.getDate() - i);
        const dateStr = date.toISOString().split('T')[0];
        dailyMap.set(dateStr, 0);
      }

      data?.forEach((item) => {
        const dateStr = item.created_at.split('T')[0];
        dailyMap.set(dateStr, (dailyMap.get(dateStr) || 0) + 1);
      });

      return Array.from(dailyMap.entries())
        .map(([date, prompts]) => ({ date, prompts }))
        .sort((a, b) => a.date.localeCompare(b.date));
    }
  });

  // Fetch action type breakdown
  const actionBreakdownQuery = useQuery({
    queryKey: ['admin-action-breakdown'],
    queryFn: async (): Promise<ActionTypeBreakdown[]> => {
      const { data, error } = await supabase
        .from('user_activity')
        .select('action_type');

      if (error) throw error;

      const countMap = new Map<string, number>();
      data?.forEach((item) => {
        countMap.set(item.action_type, (countMap.get(item.action_type) || 0) + 1);
      });

      return Array.from(countMap.entries())
        .map(([action_type, count]) => ({ action_type, count }))
        .sort((a, b) => b.count - a.count);
    }
  });

  // Calculate summary stats
  const summaryStats = {
    totalUsers: usersQuery.data?.length || 0,
    totalAIPrompts: usersQuery.data?.reduce((sum, u) => sum + u.ai_prompts_count, 0) || 0,
    activeUsers: usersQuery.data?.filter((u) => u.activity_count > 0).length || 0,
    avgPromptsPerUser: usersQuery.data?.length 
      ? (usersQuery.data.reduce((sum, u) => sum + u.ai_prompts_count, 0) / usersQuery.data.length).toFixed(1)
      : '0',
    totalEstimatedMinutes: usersQuery.data?.reduce((sum, u) => sum + u.estimated_time_minutes, 0) || 0
  };

  return {
    users: usersQuery.data || [],
    aiUsageOverTime: aiUsageQuery.data || [],
    actionBreakdown: actionBreakdownQuery.data || [],
    summaryStats,
    isLoading: usersQuery.isLoading || aiUsageQuery.isLoading || actionBreakdownQuery.isLoading,
    error: usersQuery.error || aiUsageQuery.error || actionBreakdownQuery.error
  };
}
