import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Skeleton } from '@/components/ui/skeleton';
import { toast } from 'sonner';
import { ArrowLeft, Heart, Clock, Search, Filter, MessageSquare, Eye, Loader2 } from 'lucide-react';

interface Activity {
  id: string;
  action_type: string;
  recipe_id: string | null;
  recipe_name: string | null;
  metadata: unknown;
  created_at: string;
}

interface Favorite {
  id: string;
  recipe_id: string;
  recipe_name: string | null;
  recipe_image: string | null;
  created_at: string;
}

interface Profile {
  id: string;
  display_name: string | null;
  avatar_url: string | null;
}

const activityIcons: Record<string, React.ReactNode> = {
  view_recipe: <Eye className="h-4 w-4" />,
  add_favorite: <Heart className="h-4 w-4 text-red-500" />,
  remove_favorite: <Heart className="h-4 w-4" />,
  search_recipes: <Search className="h-4 w-4" />,
  filter_category: <Filter className="h-4 w-4" />,
  ask_ai_question: <MessageSquare className="h-4 w-4" />,
};

const activityLabels: Record<string, string> = {
  view_recipe: 'Viewed recipe',
  add_favorite: 'Added to favorites',
  remove_favorite: 'Removed from favorites',
  search_recipes: 'Searched for',
  filter_category: 'Filtered by category',
  ask_ai_question: 'Asked AI about',
};

export default function Profile() {
  const { user, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const defaultTab = searchParams.get('tab') || 'profile';

  const [profile, setProfile] = useState<Profile | null>(null);
  const [activities, setActivities] = useState<Activity[]>([]);
  const [favorites, setFavorites] = useState<Favorite[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [displayName, setDisplayName] = useState('');

  useEffect(() => {
    if (!authLoading && !user) {
      navigate('/login');
      return;
    }

    if (user) {
      fetchData();
    }
  }, [user, authLoading, navigate]);

  const fetchData = async () => {
    if (!user) return;

    setLoading(true);
    try {
      const [profileRes, activitiesRes, favoritesRes] = await Promise.all([
        supabase.from('profiles').select('*').eq('id', user.id).single(),
        supabase
          .from('user_activity')
          .select('*')
          .eq('user_id', user.id)
          .order('created_at', { ascending: false })
          .limit(50),
        supabase
          .from('user_favorites')
          .select('*')
          .eq('user_id', user.id)
          .order('created_at', { ascending: false }),
      ]);

      if (profileRes.data) {
        setProfile(profileRes.data);
        setDisplayName(profileRes.data.display_name || '');
      }
      if (activitiesRes.data) {
        setActivities(activitiesRes.data);
      }
      if (favoritesRes.data) {
        setFavorites(favoritesRes.data);
      }
    } catch (error) {
      console.error('Error fetching profile data:', error);
      toast.error('Failed to load profile data');
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateProfile = async () => {
    if (!user) return;

    setSaving(true);
    try {
      const { error } = await supabase
        .from('profiles')
        .update({ display_name: displayName })
        .eq('id', user.id);

      if (error) throw error;
      toast.success('Profile updated successfully');
    } catch (error) {
      console.error('Error updating profile:', error);
      toast.error('Failed to update profile');
    } finally {
      setSaving(false);
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return new Intl.DateTimeFormat('en-US', {
      month: 'short',
      day: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
    }).format(date);
  };

  if (authLoading || loading) {
    return (
      <div className="min-h-screen p-4 bg-gradient-to-br from-background to-secondary/30">
        <div className="max-w-4xl mx-auto space-y-6">
          <Skeleton className="h-10 w-32" />
          <Skeleton className="h-48 w-full" />
          <Skeleton className="h-64 w-full" />
        </div>
      </div>
    );
  }

  if (!user) return null;

  const initials = (profile?.display_name || user.email?.split('@')[0] || 'U').slice(0, 2).toUpperCase();

  return (
    <div className="min-h-screen p-4 bg-gradient-to-br from-background to-secondary/30">
      <div className="max-w-4xl mx-auto space-y-6">
        <Button variant="ghost" onClick={() => navigate('/')} className="gap-2">
          <ArrowLeft className="h-4 w-4" />
          Back to Recipes
        </Button>

        <Card>
          <CardHeader className="flex flex-row items-center gap-4">
            <Avatar className="h-20 w-20">
              <AvatarFallback className="bg-primary text-primary-foreground text-2xl">
                {initials}
              </AvatarFallback>
            </Avatar>
            <div>
              <CardTitle className="text-2xl">{profile?.display_name || 'User'}</CardTitle>
              <CardDescription>{user.email}</CardDescription>
            </div>
          </CardHeader>
        </Card>

        <Tabs defaultValue={defaultTab} className="space-y-4">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="profile">Profile</TabsTrigger>
            <TabsTrigger value="favorites">Favorites ({favorites.length})</TabsTrigger>
            <TabsTrigger value="activity">Activity</TabsTrigger>
          </TabsList>

          <TabsContent value="profile">
            <Card>
              <CardHeader>
                <CardTitle>Edit Profile</CardTitle>
                <CardDescription>Update your display name</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="displayName">Display Name</Label>
                  <Input
                    id="displayName"
                    value={displayName}
                    onChange={(e) => setDisplayName(e.target.value)}
                    placeholder="Your display name"
                  />
                </div>
                <Button onClick={handleUpdateProfile} disabled={saving}>
                  {saving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                  Save Changes
                </Button>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="favorites">
            <Card>
              <CardHeader>
                <CardTitle>Favorite Recipes</CardTitle>
                <CardDescription>Your saved recipes</CardDescription>
              </CardHeader>
              <CardContent>
                {favorites.length === 0 ? (
                  <p className="text-muted-foreground text-center py-8">
                    No favorites yet. Start exploring recipes!
                  </p>
                ) : (
                  <div className="grid gap-4 md:grid-cols-2">
                    {favorites.map((fav) => (
                      <div
                        key={fav.id}
                        className="flex items-center gap-3 p-3 rounded-lg border bg-card hover:bg-accent/50 transition-colors cursor-pointer"
                        onClick={() => navigate(`/?recipe=${fav.recipe_id}`)}
                      >
                        {fav.recipe_image && (
                          <img
                            src={fav.recipe_image}
                            alt={fav.recipe_name || 'Recipe'}
                            className="w-16 h-16 rounded-md object-cover"
                          />
                        )}
                        <div>
                          <p className="font-medium">{fav.recipe_name || 'Unknown Recipe'}</p>
                          <p className="text-sm text-muted-foreground flex items-center gap-1">
                            <Clock className="h-3 w-3" />
                            {formatDate(fav.created_at)}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="activity">
            <Card>
              <CardHeader>
                <CardTitle>Recent Activity</CardTitle>
                <CardDescription>Your actions on RecipeBook</CardDescription>
              </CardHeader>
              <CardContent>
                {activities.length === 0 ? (
                  <p className="text-muted-foreground text-center py-8">
                    No activity yet. Start exploring recipes!
                  </p>
                ) : (
                  <div className="space-y-3">
                    {activities.map((activity) => (
                      <div
                        key={activity.id}
                        className="flex items-center gap-3 p-3 rounded-lg border bg-card"
                      >
                        <div className="h-8 w-8 rounded-full bg-secondary flex items-center justify-center">
                          {activityIcons[activity.action_type] || <Eye className="h-4 w-4" />}
                        </div>
                        <div className="flex-1">
                          <p className="text-sm">
                            <span className="font-medium">
                              {activityLabels[activity.action_type] || activity.action_type}
                            </span>
                            {activity.recipe_name && (
                              <span className="text-muted-foreground"> "{activity.recipe_name}"</span>
                            )}
                            {activity.action_type === 'search_recipes' && typeof activity.metadata === 'object' && activity.metadata && 'query' in activity.metadata && (
                              <span className="text-muted-foreground"> "{String((activity.metadata as Record<string, unknown>).query)}"</span>
                            )}
                            {activity.action_type === 'filter_category' && typeof activity.metadata === 'object' && activity.metadata && 'category' in activity.metadata && (
                              <span className="text-muted-foreground"> "{String((activity.metadata as Record<string, unknown>).category)}"</span>
                            )}
                          </p>
                          <p className="text-xs text-muted-foreground flex items-center gap-1">
                            <Clock className="h-3 w-3" />
                            {formatDate(activity.created_at)}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
