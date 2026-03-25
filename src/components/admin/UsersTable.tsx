import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { formatDistanceToNow } from 'date-fns';

interface User {
  id: string;
  display_name: string | null;
  avatar_url: string | null;
  created_at: string;
  activity_count: number;
  ai_prompts_count: number;
  last_active: string | null;
  estimated_time_minutes: number;
}

interface UsersTableProps {
  users: User[];
}

export function UsersTable({ users }: UsersTableProps) {
  const formatTime = (minutes: number) => {
    if (minutes < 60) return `${minutes}m`;
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    return `${hours}h ${mins}m`;
  };

  return (
    <Card className="col-span-3">
      <CardHeader>
        <CardTitle>Users</CardTitle>
        <CardDescription>All registered users and their activity</CardDescription>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>User</TableHead>
              <TableHead className="text-center">Total Actions</TableHead>
              <TableHead className="text-center">AI Prompts</TableHead>
              <TableHead className="text-center">Est. Time</TableHead>
              <TableHead>Last Active</TableHead>
              <TableHead>Joined</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {users.length === 0 ? (
              <TableRow>
                <TableCell colSpan={6} className="text-center text-muted-foreground py-8">
                  No users found
                </TableCell>
              </TableRow>
            ) : (
              users.map((user) => (
                <TableRow key={user.id}>
                  <TableCell>
                    <div className="flex items-center gap-3">
                      <Avatar className="h-8 w-8">
                        <AvatarImage src={user.avatar_url || undefined} />
                        <AvatarFallback>
                          {(user.display_name || 'U').charAt(0).toUpperCase()}
                        </AvatarFallback>
                      </Avatar>
                      <span className="font-medium">
                        {user.display_name || 'Anonymous'}
                      </span>
                    </div>
                  </TableCell>
                  <TableCell className="text-center">
                    <Badge variant="secondary">{user.activity_count}</Badge>
                  </TableCell>
                  <TableCell className="text-center">
                    <Badge variant={user.ai_prompts_count > 0 ? 'default' : 'outline'}>
                      {user.ai_prompts_count}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-center text-muted-foreground">
                    {formatTime(user.estimated_time_minutes)}
                  </TableCell>
                  <TableCell className="text-muted-foreground">
                    {user.last_active 
                      ? formatDistanceToNow(new Date(user.last_active), { addSuffix: true })
                      : 'Never'}
                  </TableCell>
                  <TableCell className="text-muted-foreground">
                    {formatDistanceToNow(new Date(user.created_at), { addSuffix: true })}
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}
