import { useState, useCallback } from "react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "@/hooks/use-toast";

interface RecipeContext {
  title: string;
  ingredients: string[];
  instructions: string;
}

interface UseRecipeAssistantReturn {
  response: string | null;
  isLoading: boolean;
  error: string | null;
  askQuestion: (question: string) => Promise<void>;
  clearResponse: () => void;
}

export function useRecipeAssistant(recipe: RecipeContext): UseRecipeAssistantReturn {
  const [response, setResponse] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const askQuestion = useCallback(
    async (question: string) => {
      if (!question.trim()) return;

      setIsLoading(true);
      setError(null);
      setResponse(null);

      try {
        const { data, error: functionError } = await supabase.functions.invoke(
          "recipe-assistant",
          {
            body: { recipe, question },
          }
        );

        if (functionError) {
          throw new Error(functionError.message);
        }

        if (data?.error) {
          throw new Error(data.error);
        }

        if (data?.response) {
          setResponse(data.response);
        } else {
          throw new Error("No response received");
        }
      } catch (err) {
        const message = err instanceof Error ? err.message : "Failed to get AI response";
        setError(message);
        toast({
          variant: "destructive",
          title: "AI Assistant Error",
          description: message,
        });
      } finally {
        setIsLoading(false);
      }
    },
    [recipe]
  );

  const clearResponse = useCallback(() => {
    setResponse(null);
    setError(null);
  }, []);

  return {
    response,
    isLoading,
    error,
    askQuestion,
    clearResponse,
  };
}
