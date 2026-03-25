import { useState } from "react";
import { Search, X, Lock } from "lucide-react";
import { Input } from "@/components/ui/input";
import { useAuth } from "@/contexts/AuthContext";
import { LoginRequiredModal } from "@/components/LoginRequiredModal";

interface SearchBarProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
}

export function SearchBar({
  value,
  onChange,
  placeholder = "Search recipes...",
}: SearchBarProps) {
  const { user } = useAuth();
  const [showLoginModal, setShowLoginModal] = useState(false);

  const handleFocus = () => {
    if (!user) {
      setShowLoginModal(true);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!user) {
      setShowLoginModal(true);
      return;
    }
    onChange(e.target.value);
  };

  return (
    <>
      <div className="relative max-w-md w-full">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
        <Input
          type="text"
          value={value}
          onChange={handleChange}
          onFocus={handleFocus}
          placeholder={user ? placeholder : "Login to search recipes..."}
          className="pl-10 pr-10 h-11 bg-card border-border rounded-full"
          readOnly={!user}
        />
        {!user && (
          <Lock className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
        )}
        {user && value && (
          <button
            onClick={() => onChange("")}
            className="absolute right-3 top-1/2 -translate-y-1/2 p-1 rounded-full hover:bg-muted transition-colors"
            aria-label="Clear search"
          >
            <X className="w-4 h-4 text-muted-foreground" />
          </button>
        )}
      </div>
      <LoginRequiredModal
        open={showLoginModal}
        onOpenChange={setShowLoginModal}
        featureName="search recipes"
      />
    </>
  );
}
