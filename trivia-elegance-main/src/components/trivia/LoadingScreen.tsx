import { Loader2 } from "lucide-react";

interface LoadingScreenProps {
  category: string;
  questionCount: number;
}

export function LoadingScreen({ category, questionCount }: LoadingScreenProps) {
  return (
    <div className="animate-fade-in flex flex-col items-center justify-center py-20 text-center">
      {/* Animated Loader */}
      <div className="relative mb-8">
        <div className="h-20 w-20 rounded-full border-2 border-primary/20" />
        <div className="absolute inset-0 h-20 w-20 animate-spin rounded-full border-2 border-transparent border-t-primary" />
        <Loader2 className="absolute inset-0 m-auto h-8 w-8 animate-pulse text-primary" />
      </div>

      {/* Loading Text */}
      <h2 className="font-serif text-2xl text-foreground mb-3">
        Preparing Your Challenge
      </h2>
      <p className="text-muted-foreground max-w-md">
        Generating {questionCount} {category} questions crafted just for you...
      </p>

      {/* Progress Dots */}
      <div className="mt-8 flex gap-2">
        {[0, 1, 2].map((i) => (
          <div
            key={i}
            className="h-2 w-2 rounded-full bg-primary animate-pulse-soft"
            style={{ animationDelay: `${i * 0.2}s` }}
          />
        ))}
      </div>
    </div>
  );
}
