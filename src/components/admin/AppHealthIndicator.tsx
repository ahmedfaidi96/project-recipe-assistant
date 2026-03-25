import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { TrendingUp, TrendingDown, Minus } from 'lucide-react';

interface AppHealthIndicatorProps {
  totalUsers: number;
  activeUsers: number;
  totalAIPrompts: number;
  avgPromptsPerUser: string;
}

export function AppHealthIndicator({ 
  totalUsers, 
  activeUsers, 
  totalAIPrompts,
  avgPromptsPerUser
}: AppHealthIndicatorProps) {
  // Calculate engagement rate
  const engagementRate = totalUsers > 0 ? (activeUsers / totalUsers) * 100 : 0;
  
  // Calculate health score based on multiple factors
  const aiUsageScore = Math.min(parseFloat(avgPromptsPerUser) * 10, 100);
  const engagementScore = engagementRate;
  const overallHealth = (aiUsageScore + engagementScore) / 2;

  const getHealthStatus = (score: number) => {
    if (score >= 70) return { label: 'Excellent', color: 'text-green-600', icon: TrendingUp };
    if (score >= 40) return { label: 'Good', color: 'text-yellow-600', icon: Minus };
    return { label: 'Needs Attention', color: 'text-red-600', icon: TrendingDown };
  };

  const healthStatus = getHealthStatus(overallHealth);
  const StatusIcon = healthStatus.icon;

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          App Health
          <StatusIcon className={`h-5 w-5 ${healthStatus.color}`} />
        </CardTitle>
        <CardDescription>Overall platform performance</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div>
          <div className="flex justify-between mb-1">
            <span className="text-sm text-muted-foreground">Overall Score</span>
            <span className={`text-sm font-medium ${healthStatus.color}`}>
              {healthStatus.label}
            </span>
          </div>
          <Progress value={overallHealth} className="h-2" />
          <p className="text-xs text-muted-foreground mt-1">{Math.round(overallHealth)}%</p>
        </div>

        <div>
          <div className="flex justify-between mb-1">
            <span className="text-sm text-muted-foreground">User Engagement</span>
            <span className="text-sm font-medium">{activeUsers}/{totalUsers}</span>
          </div>
          <Progress value={engagementRate} className="h-2" />
          <p className="text-xs text-muted-foreground mt-1">{Math.round(engagementRate)}% of users are active</p>
        </div>

        <div>
          <div className="flex justify-between mb-1">
            <span className="text-sm text-muted-foreground">AI Feature Adoption</span>
            <span className="text-sm font-medium">{avgPromptsPerUser} prompts/user</span>
          </div>
          <Progress value={aiUsageScore} className="h-2" />
          <p className="text-xs text-muted-foreground mt-1">{totalAIPrompts} total prompts</p>
        </div>

        <div className="pt-4 border-t">
          <h4 className="text-sm font-medium mb-2">Recommendations</h4>
          <ul className="text-xs text-muted-foreground space-y-1">
            {engagementRate < 50 && (
              <li>• Consider adding onboarding to increase user engagement</li>
            )}
            {parseFloat(avgPromptsPerUser) < 2 && (
              <li>• Promote AI assistant feature to boost adoption</li>
            )}
            {overallHealth >= 70 && (
              <li>• Great job! Your app is performing well</li>
            )}
          </ul>
        </div>
      </CardContent>
    </Card>
  );
}
