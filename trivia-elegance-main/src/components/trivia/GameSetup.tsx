import { useState } from "react";
import { 
  Play, Brain, FlaskConical, Scroll, Globe, BookOpen, 
  Clapperboard, Music, Trophy, Laptop, Palette, Zap,
  UtensilsCrossed, PawPrint, Rocket, Star
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { Category } from "@/types/trivia";
import { categories } from "@/data/categories";
import { cn } from "@/lib/utils";

const iconMap: Record<string, React.ComponentType<{ className?: string }>> = {
  Brain,
  FlaskConical,
  Scroll,
  Globe,
  BookOpen,
  Clapperboard,
  Music,
  Trophy,
  Laptop,
  Palette,
  Zap,
  UtensilsCrossed,
  PawPrint,
  Rocket,
  Star,
};

interface GameSetupProps {
  onStart: (category: Category, questionCount: number) => void;
}

export function GameSetup({ onStart }: GameSetupProps) {
  const [selectedCategory, setSelectedCategory] = useState<Category | null>(null);
  const [questionCount, setQuestionCount] = useState(5);

  const handleStart = () => {
    if (selectedCategory) {
      onStart(selectedCategory, questionCount);
    }
  };

  return (
    <div className="animate-fade-in space-y-8">
      {/* Header */}
      <div className="text-center">
        <h1 className="font-serif text-4xl md:text-5xl text-foreground mb-3">
          Pick Your Challenge! 🎯
        </h1>
        <p className="text-muted-foreground text-lg">
          Choose a category and let's see what you've got
        </p>
      </div>

      {/* Category Selection */}
      <div className="space-y-4">
        <label className="text-sm font-medium text-muted-foreground uppercase tracking-wider">
          Categories
        </label>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
          {categories.map((category, index) => {
            const IconComponent = iconMap[category.icon];
            const isSelected = selectedCategory?.id === category.id;
            
            return (
              <button
                key={category.id}
                onClick={() => setSelectedCategory(category)}
                className={cn(
                  "glass-card-hover p-4 text-left transition-all duration-300 opacity-0 animate-slide-up group",
                  isSelected && "border-primary bg-primary/10 shadow-glow",
                  !isSelected && "hover:border-primary/50 hover:bg-primary/5"
                )}
                style={{ animationDelay: `${index * 0.03}s`, animationFillMode: "forwards" }}
              >
                <div className="flex items-start gap-3">
                  <div className={cn(
                    "flex h-10 w-10 shrink-0 items-center justify-center rounded-xl transition-all duration-300",
                    isSelected 
                      ? "bg-primary text-primary-foreground scale-110" 
                      : "bg-secondary text-secondary-foreground group-hover:scale-105"
                  )}>
                    {IconComponent && <IconComponent className="h-5 w-5" />}
                  </div>
                  <div className="min-w-0">
                    <p className={cn(
                      "font-semibold truncate transition-colors duration-300 text-sm",
                      isSelected ? "text-primary" : "text-foreground"
                    )}>
                      {category.name}
                    </p>
                    <p className="text-xs text-muted-foreground line-clamp-2 mt-0.5">
                      {category.description}
                    </p>
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Question Count */}
      <div className="glass-card p-6 space-y-4">
        <div className="flex items-center justify-between">
          <label className="text-sm font-medium text-muted-foreground uppercase tracking-wider">
            How Many Questions?
          </label>
          <span className="text-3xl font-serif text-primary font-bold">{questionCount}</span>
        </div>
        <Slider
          value={[questionCount]}
          onValueChange={(value) => setQuestionCount(value[0])}
          min={1}
          max={5}
          step={1}
          className="w-full"
        />
        <div className="flex justify-between text-xs text-muted-foreground">
          <span>Quick Quiz</span>
          <span>Full Challenge</span>
        </div>
      </div>

      {/* Start Button */}
      <Button
        variant="golden"
        size="xl"
        className="w-full group"
        onClick={handleStart}
        disabled={!selectedCategory}
      >
        <Play className="h-5 w-5 transition-transform group-hover:scale-110" />
        Let's Go!
      </Button>
    </div>
  );
}
