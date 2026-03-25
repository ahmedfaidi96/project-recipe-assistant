import { useState, useEffect, useCallback } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { useActivityTracker } from "@/hooks/useActivityTracker";
import { toast } from "sonner";

interface FavoriteData {
  recipeId: string;
  recipeName?: string;
  recipeImage?: string;
}

interface FavoriteResult {
  requiresAuth: boolean;
}

export function useFavorites() {
  const { user } = useAuth();
  const { trackActivity } = useActivityTracker();
  const [favorites, setFavorites] = useState<string[]>([]);

  // Load favorites from database for authenticated users
  useEffect(() => {
    if (user) {
      loadFavoritesFromDB();
    } else {
      setFavorites([]);
    }
  }, [user]);

  const loadFavoritesFromDB = async () => {
    if (!user) return;
    
    const { data, error } = await supabase
      .from("user_favorites")
      .select("recipe_id")
      .eq("user_id", user.id);

    if (!error && data) {
      setFavorites(data.map((f) => f.recipe_id));
    }
  };

  const addFavorite = useCallback(async (data: FavoriteData): Promise<FavoriteResult> => {
    if (!user) {
      return { requiresAuth: true };
    }

    const { recipeId, recipeName, recipeImage } = data;
    
    if (favorites.includes(recipeId)) {
      return { requiresAuth: false };
    }

    const { error } = await supabase.from("user_favorites").insert([{
      user_id: user.id,
      recipe_id: recipeId,
      recipe_name: recipeName,
      recipe_image: recipeImage,
    }]);
    
    if (!error) {
      setFavorites((prev) => (prev.includes(recipeId) ? prev : [...prev, recipeId]));
      trackActivity('add_favorite', recipeId, recipeName);
      toast.success(`Added "${recipeName}" to favorites`);
    } else {
      toast.error("Failed to save to favorites");
    }
    
    return { requiresAuth: false };
  }, [user, favorites, trackActivity]);

  const removeFavorite = useCallback(async (recipeId: string, recipeName?: string): Promise<FavoriteResult> => {
    if (!user) {
      return { requiresAuth: true };
    }

    const { error } = await supabase
      .from("user_favorites")
      .delete()
      .eq("user_id", user.id)
      .eq("recipe_id", recipeId);
    
    if (!error) {
      setFavorites((prev) => prev.filter((fav) => fav !== recipeId));
      trackActivity('remove_favorite', recipeId, recipeName);
      toast.success(`Removed "${recipeName}" from favorites`);
    } else {
      toast.error("Failed to remove from favorites");
    }
    
    return { requiresAuth: false };
  }, [user, trackActivity]);

  const toggleFavorite = useCallback(async (data: FavoriteData): Promise<FavoriteResult> => {
    if (!user) {
      return { requiresAuth: true };
    }

    const { recipeId, recipeName, recipeImage } = data;
    
    if (favorites.includes(recipeId)) {
      return removeFavorite(recipeId, recipeName);
    } else {
      return addFavorite({ recipeId, recipeName, recipeImage });
    }
  }, [user, favorites, addFavorite, removeFavorite]);

  const isFavorite = useCallback(
    (id: string) => favorites.includes(id),
    [favorites]
  );

  return {
    favorites,
    addFavorite,
    removeFavorite,
    toggleFavorite,
    isFavorite,
  };
}
