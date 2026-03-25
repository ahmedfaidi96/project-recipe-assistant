import { useState, useRef, useEffect } from "react";
import { Sparkles, Send, Loader2, Lightbulb, Lock } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { useRecipeAssistant } from "@/hooks/useRecipeAssistant";
import { useActivityTracker } from "@/hooks/useActivityTracker";
import { useAuth } from "@/contexts/AuthContext";
import { LoginRequiredModal } from "@/components/LoginRequiredModal";
import { cn } from "@/lib/utils";

interface AIAssistantModalProps {
  recipeId: string;
  recipeTitle: string;
  ingredients: string[];
  instructions: string;
}

const SUGGESTED_QUESTIONS = [
  "Can I substitute any ingredients for dietary restrictions?",
  "What can I serve as a side dish with this?",
  "How can I make this recipe healthier?",
  "What's the best way to store leftovers?",
];

export function AIAssistantModal({
  recipeId,
  recipeTitle,
  ingredients,
  instructions,
}: AIAssistantModalProps) {
  const [open, setOpen] = useState(false);
  const [showLoginModal, setShowLoginModal] = useState(false);
  const [question, setQuestion] = useState("");
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const { trackActivity } = useActivityTracker();
  const { user } = useAuth();

  const { response, isLoading, error, askQuestion, clearResponse } =
    useRecipeAssistant({
      title: recipeTitle,
      ingredients,
      instructions,
    });

  useEffect(() => {
    if (open && textareaRef.current) {
      textareaRef.current.focus();
    }
  }, [open]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (question.trim() && !isLoading) {
      trackActivity('ask_ai_question', recipeId, recipeTitle, { question: question.trim() });
      await askQuestion(question.trim());
    }
  };

  const handleSuggestedQuestion = async (q: string) => {
    setQuestion(q);
    trackActivity('ask_ai_question', recipeId, recipeTitle, { question: q });
    await askQuestion(q);
  };

  const handleOpenChange = (isOpen: boolean) => {
    setOpen(isOpen);
    if (!isOpen) {
      setQuestion("");
      clearResponse();
    }
  };

  const handleTriggerClick = () => {
    if (!user) {
      setShowLoginModal(true);
    }
  };

  return (
    <>
      <Dialog open={open} onOpenChange={handleOpenChange}>
        <DialogTrigger asChild>
          <Button
            variant="outline"
            className="ai-button-glow gap-2 border-ai-border bg-ai-bg hover:bg-ai-bg/80 text-accent"
            onClick={user ? undefined : handleTriggerClick}
          >
            {!user && <Lock className="w-4 h-4" />}
            <Sparkles className="w-4 h-4" />
            Ask AI about this recipe
          </Button>
        </DialogTrigger>
        {user && (
          <DialogContent className="sm:max-w-lg max-h-[85vh] flex flex-col">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2 font-serif text-xl">
                <Sparkles className="w-5 h-5 text-accent" />
                Recipe AI Assistant
              </DialogTitle>
            </DialogHeader>

            <p className="text-sm text-muted-foreground">
              Ask me anything about <span className="font-medium text-foreground">{recipeTitle}</span> — substitutions, techniques, or tips!
            </p>

            <div className="flex-1 overflow-y-auto scrollbar-thin mt-4 space-y-4">
              {!response && !isLoading && !error && (
                <div className="space-y-3">
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <Lightbulb className="w-4 h-4" />
                    <span>Try asking:</span>
                  </div>
                  <div className="grid gap-2">
                    {SUGGESTED_QUESTIONS.map((q, i) => (
                      <button
                        key={i}
                        onClick={() => handleSuggestedQuestion(q)}
                        disabled={isLoading}
                        className="text-left p-3 rounded-lg bg-muted/50 hover:bg-muted text-sm transition-colors disabled:opacity-50"
                      >
                        {q}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {isLoading && (
                <div className="flex items-center gap-3 p-4 rounded-lg bg-ai-bg border border-ai-border animate-fade-in">
                  <Loader2 className="w-5 h-5 text-accent animate-spin" />
                  <span className="text-sm text-muted-foreground">
                    Thinking about your recipe question...
                  </span>
                </div>
              )}

              {error && (
                <div className="p-4 rounded-lg bg-destructive/10 border border-destructive/20 animate-fade-in">
                  <p className="text-sm text-destructive">{error}</p>
                  <button
                    onClick={clearResponse}
                    className="mt-2 text-sm text-destructive/80 hover:text-destructive underline"
                  >
                    Try again
                  </button>
                </div>
              )}

              {response && (
                <div className="animate-slide-up">
                  <div className="p-4 rounded-lg bg-ai-bg border border-ai-border">
                    <div className="flex items-start gap-3">
                      <div className="p-1.5 rounded-full bg-accent/10 text-accent flex-shrink-0">
                        <Sparkles className="w-4 h-4" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm text-foreground whitespace-pre-wrap leading-relaxed">
                          {response}
                        </p>
                      </div>
                    </div>
                  </div>
                  <button
                    onClick={clearResponse}
                    className="mt-3 text-sm text-muted-foreground hover:text-foreground transition-colors"
                  >
                    Ask another question
                  </button>
                </div>
              )}
            </div>

            <form onSubmit={handleSubmit} className="mt-4 space-y-3">
              <Textarea
                ref={textareaRef}
                value={question}
                onChange={(e) => setQuestion(e.target.value)}
                placeholder="Ask about ingredients, substitutions, techniques..."
                className="min-h-[80px] resize-none"
                disabled={isLoading}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !e.shiftKey) {
                    e.preventDefault();
                    handleSubmit(e);
                  }
                }}
              />
              <div className="flex justify-end gap-2">
                <Button
                  type="button"
                  variant="ghost"
                  onClick={() => handleOpenChange(false)}
                >
                  Close
                </Button>
                <Button
                  type="submit"
                  disabled={!question.trim() || isLoading}
                  className="gap-2 bg-accent hover:bg-accent/90"
                >
                  {isLoading ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <Send className="w-4 h-4" />
                  )}
                  Ask AI
                </Button>
              </div>
            </form>
          </DialogContent>
        )}
      </Dialog>
      <LoginRequiredModal
        open={showLoginModal}
        onOpenChange={setShowLoginModal}
        featureName="use the AI assistant"
      />
    </>
  );
}
