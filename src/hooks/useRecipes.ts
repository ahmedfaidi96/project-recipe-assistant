import { useQuery } from "@tanstack/react-query";
import type { Recipe, RecipeSummary, Category } from "@/types/recipe";

const BASE_URL = "https://www.themealdb.com/api/json/v1/1";

export function useCategories() {
  return useQuery({
    queryKey: ["categories"],
    queryFn: async (): Promise<Category[]> => {
      const response = await fetch(`${BASE_URL}/categories.php`);
      const data = await response.json();
      return data.categories || [];
    },
    staleTime: 1000 * 60 * 30, // 30 minutes
  });
}

export function useRecipesByCategory(category: string) {
  return useQuery({
    queryKey: ["recipes", "category", category],
    queryFn: async (): Promise<RecipeSummary[]> => {
      const response = await fetch(`${BASE_URL}/filter.php?c=${category}`);
      const data = await response.json();
      return data.meals || [];
    },
    enabled: !!category,
    staleTime: 1000 * 60 * 10, // 10 minutes
  });
}

export function useSearchRecipes(query: string) {
  return useQuery({
    queryKey: ["recipes", "search", query],
    queryFn: async (): Promise<RecipeSummary[]> => {
      const response = await fetch(`${BASE_URL}/search.php?s=${query}`);
      const data = await response.json();
      return data.meals || [];
    },
    enabled: query.length >= 2,
    staleTime: 1000 * 60 * 5, // 5 minutes
  });
}

export function useRecipeDetails(id: string) {
  return useQuery({
    queryKey: ["recipe", id],
    queryFn: async (): Promise<Recipe | null> => {
      const response = await fetch(`${BASE_URL}/lookup.php?i=${id}`);
      const data = await response.json();
      return data.meals?.[0] || null;
    },
    enabled: !!id,
    staleTime: 1000 * 60 * 30, // 30 minutes
  });
}

export function useRandomRecipes(count: number = 6) {
  return useQuery({
    queryKey: ["recipes", "random", count],
    queryFn: async (): Promise<Recipe[]> => {
      // MealDB only returns one random recipe at a time
      const promises = Array.from({ length: count }, () =>
        fetch(`${BASE_URL}/random.php`).then((r) => r.json())
      );
      const results = await Promise.all(promises);
      return results.map((r) => r.meals?.[0]).filter(Boolean);
    },
    staleTime: 1000 * 60 * 5, // 5 minutes
  });
}
