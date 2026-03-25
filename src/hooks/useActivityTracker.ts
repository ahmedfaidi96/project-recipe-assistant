import { useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import type { Json } from '@/integrations/supabase/types';

export type ActivityType = 
  | 'view_recipe' 
  | 'add_favorite' 
  | 'remove_favorite' 
  | 'search_recipes' 
  | 'filter_category' 
  | 'ask_ai_question';

export function useActivityTracker() {
  const { user } = useAuth();

  const trackActivity = useCallback(async (
    actionType: ActivityType,
    recipeId?: string,
    recipeName?: string,
    metadata?: Record<string, string | number | boolean>
  ) => {
    if (!user) return; // Only track for logged-in users

    try {
      await supabase.from('user_activity').insert([{
        user_id: user.id,
        action_type: actionType,
        recipe_id: recipeId || null,
        recipe_name: recipeName || null,
        metadata: (metadata || {}) as Json,
      }]);
    } catch (error) {
      // Fire-and-forget, don't block on errors
      console.error('Failed to track activity:', error);
    }
  }, [user]);

  return { trackActivity };
}
