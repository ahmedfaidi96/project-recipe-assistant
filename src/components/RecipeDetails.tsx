import { useState } from "react";
import { ArrowLeft, Heart, ExternalLink, Lock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { AIAssistantModal } from "@/components/AIAssistantModal";
import { useFavorites } from "@/hooks/useFavorites";
import { useRecipeDetails } from "@/hooks/useRecipes";
import { useAuth } from "@/contexts/AuthContext";
import { LoginRequiredModal } from "@/components/LoginRequiredModal";
import { extractIngredients } from "@/types/recipe";
import { cn } from "@/lib/utils";

interface RecipeDetailsProps {
  recipeId: string;
  onBack: () => void;
}

export function RecipeDetails({ recipeId, onBack }: RecipeDetailsProps) {
  const { data: recipe, isLoading, error } = useRecipeDetails(recipeId);
  const { user } = useAuth();
  const { isFavorite, toggleFavorite } = useFavorites();
  const [showLoginModal, setShowLoginModal] = useState(false);

  if (isLoading) {
    return <RecipeDetailsSkeleton onBack={onBack} />;
  }

  if (error || !recipe) {
    return (
      <div className="min-h-screen bg-background p-6">
        <Button variant="ghost" onClick={onBack} className="mb-6">
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back to recipes
        </Button>
        <div className="text-center py-12">
          <p className="text-destructive">Failed to load recipe details.</p>
          <Button onClick={onBack} className="mt-4">
            Go back
          </Button>
        </div>
      </div>
    );
  }

  const favorite = isFavorite(recipe.idMeal);
  const ingredients = extractIngredients(recipe);

  const handleToggleFavorite = async () => {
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
    <div className="min-h-screen bg-background">
      {/* Hero Image */}
      <div className="relative h-64 sm:h-80 lg:h-96">
        <img
          src={recipe.strMealThumb}
          alt={recipe.strMeal}
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />
        
        <div className="absolute top-4 left-4 right-4 flex justify-between">
          <Button
            variant="secondary"
            size="sm"
            onClick={onBack}
            className="backdrop-blur-sm bg-white/90 hover:bg-white"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back
          </Button>
          <Button
            variant="secondary"
            size="sm"
            onClick={handleToggleFavorite}
            className={cn(
              "backdrop-blur-sm bg-white/90 hover:bg-white",
              favorite && "text-red-500"
            )}
          >
            {!user && <Lock className="w-4 h-4 mr-2" />}
            {user && <Heart className={cn("w-4 h-4 mr-2", favorite && "fill-current")} />}
            {favorite ? "Saved" : "Save"}
          </Button>
        </div>

        <div className="absolute bottom-0 left-0 right-0 p-6">
          <h1 className="font-serif text-2xl sm:text-3xl lg:text-4xl font-bold text-white mb-2">
            {recipe.strMeal}
          </h1>
          <div className="flex flex-wrap gap-3 text-white/90 text-sm">
            {recipe.strCategory && (
              <span className="px-3 py-1 rounded-full bg-white/20 backdrop-blur-sm">
                {recipe.strCategory}
              </span>
            )}
            {recipe.strArea && (
              <span className="px-3 py-1 rounded-full bg-white/20 backdrop-blur-sm">
                {recipe.strArea}
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8">
        {/* AI Assistant Button */}
        <div className="mb-8">
          <AIAssistantModal
            recipeId={recipe.idMeal}
            recipeTitle={recipe.strMeal}
            ingredients={ingredients}
            instructions={recipe.strInstructions}
          />
        </div>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Ingredients */}
          <div className="lg:col-span-1">
            <div className="sticky top-6 p-6 rounded-xl bg-card border border-border">
              <h2 className="font-serif text-xl font-semibold mb-4 flex items-center gap-2">
                <span className="w-8 h-8 rounded-full bg-primary/10 text-primary flex items-center justify-center text-sm font-bold">
                  {ingredients.length}
                </span>
                Ingredients
              </h2>
              <ul className="space-y-3">
                {ingredients.map((ingredient, index) => (
                  <li
                    key={index}
                    className="flex items-start gap-3 text-sm text-foreground"
                  >
                    <span className="w-1.5 h-1.5 rounded-full bg-primary mt-2 flex-shrink-0" />
                    {ingredient}
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Instructions */}
          <div className="lg:col-span-2">
            <h2 className="font-serif text-xl font-semibold mb-4">
              Instructions
            </h2>
            <div className="prose prose-sm max-w-none">
              {recipe.strInstructions.split("\n").map((paragraph, index) => {
                if (!paragraph.trim()) return null;
                return (
                  <p
                    key={index}
                    className="text-foreground leading-relaxed mb-4"
                  >
                    {paragraph}
                  </p>
                );
              })}
            </div>

            {/* Tags */}
            {recipe.strTags && (
              <div className="mt-8 pt-6 border-t border-border">
                <h3 className="text-sm font-medium text-muted-foreground mb-3">
                  Tags
                </h3>
                <div className="flex flex-wrap gap-2">
                  {recipe.strTags.split(",").map((tag, index) => (
                    <span
                      key={index}
                      className="px-3 py-1 rounded-full bg-muted text-sm text-muted-foreground"
                    >
                      {tag.trim()}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* YouTube Link */}
            {recipe.strYoutube && (
              <div className="mt-6">
                <a
                  href={recipe.strYoutube}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 text-sm text-primary hover:underline"
                >
                  <ExternalLink className="w-4 h-4" />
                  Watch video tutorial
                </a>
              </div>
            )}
          </div>
        </div>
      </div>

      <LoginRequiredModal
        open={showLoginModal}
        onOpenChange={setShowLoginModal}
        featureName="save recipes to favorites"
      />
    </div>
  );
}

function RecipeDetailsSkeleton({ onBack }: { onBack: () => void }) {
  return (
    <div className="min-h-screen bg-background">
      <div className="relative h-64 sm:h-80 lg:h-96">
        <Skeleton className="w-full h-full" />
        <div className="absolute top-4 left-4">
          <Button variant="secondary" size="sm" onClick={onBack}>
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back
          </Button>
        </div>
      </div>
      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8">
        <Skeleton className="h-10 w-64 mb-8" />
        <div className="grid lg:grid-cols-3 gap-8">
          <div>
            <Skeleton className="h-64 w-full rounded-xl" />
          </div>
          <div className="lg:col-span-2 space-y-4">
            <Skeleton className="h-6 w-32" />
            <Skeleton className="h-20 w-full" />
            <Skeleton className="h-20 w-full" />
            <Skeleton className="h-20 w-3/4" />
          </div>
        </div>
      </div>
    </div>
  );
}
