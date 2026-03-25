import { useState } from "react";
import { Heart, Lock } from "lucide-react";
import { cn } from "@/lib/utils";
import type { RecipeSummary } from "@/types/recipe";
import { useFavorites } from "@/hooks/useFavorites";
import { useAuth } from "@/contexts/AuthContext";
import { LoginRequiredModal } from "@/components/LoginRequiredModal";

interface RecipeCardProps {
  recipe: RecipeSummary;
  onClick: () => void;
}

export function RecipeCard({ recipe, onClick }: RecipeCardProps) {
  const { user } = useAuth();
  const { isFavorite, toggleFavorite } = useFavorites();
  const [showLoginModal, setShowLoginModal] = useState(false);
  const favorite = isFavorite(recipe.idMeal);

  const handleFavoriteClick = async (e: React.MouseEvent) => {
    e.stopPropagation();
    
    const result = await toggleFavorite({
      recipeId: recipe.idMeal,
      recipeName: recipe.strMeal,
      recipeImage: recipe.strMealThumb,
    });
    
    if (result.requiresAuth) {
      setShowLoginModal(true);
    }
  };

  return (
    <>
      <article
        onClick={onClick}
        className="group cursor-pointer recipe-card-hover rounded-lg overflow-hidden bg-card border border-border"
      >
        <div className="relative aspect-[4/3] overflow-hidden">
          <img
            src={recipe.strMealThumb}
            alt={recipe.strMeal}
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
            loading="lazy"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent" />
          <button
            onClick={handleFavoriteClick}
            className={cn(
              "absolute top-3 right-3 p-2 rounded-full transition-all duration-200",
              "bg-white/90 backdrop-blur-sm hover:bg-white shadow-sm",
              favorite && "text-red-500"
            )}
            aria-label={favorite ? "Remove from favorites" : "Add to favorites"}
          >
            {!user && <Lock className="w-4 h-4" />}
            {user && (
              <Heart
                className={cn("w-4 h-4", favorite && "fill-current")}
              />
            )}
          </button>
        </div>
        <div className="p-4">
          <h3 className="font-serif text-lg font-medium text-foreground line-clamp-2 group-hover:text-primary transition-colors">
            {recipe.strMeal}
          </h3>
        </div>
      </article>
      <LoginRequiredModal
        open={showLoginModal}
        onOpenChange={setShowLoginModal}
        featureName="save recipes to favorites"
      />
    </>
  );
}
