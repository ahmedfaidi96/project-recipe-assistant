import { useState, useMemo, useEffect, useRef } from "react";
import { ChefHat } from "lucide-react";
import { RecipeCard } from "@/components/RecipeCard";
import { RecipeDetails } from "@/components/RecipeDetails";
import { CategoryPills } from "@/components/CategoryPills";
import { SearchBar } from "@/components/SearchBar";
import { RecipeGridSkeleton } from "@/components/RecipeCardSkeleton";
import { UserMenu } from "@/components/UserMenu";
import { useActivityTracker } from "@/hooks/useActivityTracker";
import {
  useCategories,
  useRecipesByCategory,
  useSearchRecipes,
  useRandomRecipes,
} from "@/hooks/useRecipes";

export default function Index() {
  const [selectedRecipeId, setSelectedRecipeId] = useState<string | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const { trackActivity } = useActivityTracker();
  const searchTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  const { data: categories = [], isLoading: categoriesLoading } = useCategories();
  const { data: categoryRecipes = [], isLoading: categoryLoading } = useRecipesByCategory(
    selectedCategory || ""
  );
  const { data: searchResults = [], isLoading: searchLoading } = useSearchRecipes(searchQuery);
  const { data: randomRecipes = [], isLoading: randomLoading } = useRandomRecipes(9);

  const displayRecipes = useMemo(() => {
    if (searchQuery.length >= 2) return searchResults;
    if (selectedCategory) return categoryRecipes;
    return randomRecipes;
  }, [searchQuery, searchResults, selectedCategory, categoryRecipes, randomRecipes]);

  const isLoading = searchQuery.length >= 2 
    ? searchLoading 
    : selectedCategory 
      ? categoryLoading 
      : randomLoading;

  // Track search with debounce
  const handleSearchChange = (value: string) => {
    setSearchQuery(value);
    
    if (searchTimeoutRef.current) {
      clearTimeout(searchTimeoutRef.current);
    }
    
    if (value.length >= 2) {
      searchTimeoutRef.current = setTimeout(() => {
        trackActivity('search_recipes', undefined, undefined, { query: value });
      }, 1000);
    }
  };

  // Track category selection
  const handleCategorySelect = (category: string | null) => {
    setSelectedCategory(category);
    if (category) {
      trackActivity('filter_category', undefined, undefined, { category });
    }
  };

  // Track recipe view
  const handleRecipeClick = (recipeId: string, recipeName: string) => {
    setSelectedRecipeId(recipeId);
    trackActivity('view_recipe', recipeId, recipeName);
  };

  // Cleanup timeout on unmount
  useEffect(() => {
    return () => {
      if (searchTimeoutRef.current) {
        clearTimeout(searchTimeoutRef.current);
      }
    };
  }, []);

  if (selectedRecipeId) {
    return (
      <RecipeDetails
        recipeId={selectedRecipeId}
        onBack={() => setSelectedRecipeId(null)}
      />
    );
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border bg-card/50 backdrop-blur-sm sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-4 flex flex-col sm:flex-row sm:items-center gap-4">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-primary text-primary-foreground">
              <ChefHat className="w-6 h-6" />
            </div>
            <h1 className="font-serif text-2xl font-bold text-foreground">
              Recipe<span className="text-primary">Book</span>
            </h1>
          </div>
          <div className="flex-1 flex items-center justify-end gap-4">
            <SearchBar value={searchQuery} onChange={handleSearchChange} />
            <UserMenu />
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
        {/* Categories */}
        {!searchQuery && (
          <section className="mb-8">
            <h2 className="font-serif text-lg font-semibold mb-4 text-foreground">
              Browse by Category
            </h2>
            {categoriesLoading ? (
              <div className="flex gap-2 flex-wrap">
                {Array.from({ length: 8 }).map((_, i) => (
                  <div key={i} className="h-10 w-24 rounded-full bg-muted animate-pulse" />
                ))}
              </div>
            ) : (
              <CategoryPills
                categories={categories}
                selectedCategory={selectedCategory}
                onSelect={handleCategorySelect}
              />
            )}
          </section>
        )}

        {/* Results Header */}
        <section>
          <div className="flex items-center justify-between mb-6">
            <h2 className="font-serif text-xl font-semibold text-foreground">
              {searchQuery
                ? `Results for "${searchQuery}"`
                : selectedCategory
                  ? selectedCategory
                  : "Discover Recipes"}
            </h2>
            {!isLoading && (
              <span className="text-sm text-muted-foreground">
                {displayRecipes.length} recipes
              </span>
            )}
          </div>

          {/* Recipe Grid */}
          {isLoading ? (
            <RecipeGridSkeleton count={6} />
          ) : displayRecipes.length === 0 ? (
            <div className="text-center py-16">
              <p className="text-muted-foreground">No recipes found.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {displayRecipes.map((recipe) => (
                <RecipeCard
                  key={recipe.idMeal}
                  recipe={recipe}
                  onClick={() => handleRecipeClick(recipe.idMeal, recipe.strMeal)}
                />
              ))}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
