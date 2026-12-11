import { Link } from "@tanstack/react-router";

export function Wordmark({ compact = false }: { compact?: boolean }) {
  return (
    <header className="animate-fade-up text-center">
      <Link to="/" className="inline-block">
        <span
          className={
            compact
              ? "font-display text-2xl font-semibold italic tracking-tight"
              : "font-display text-5xl font-semibold italic tracking-tight sm:text-6xl"
          }
        >
          Dearly Noted
        </span>
      </Link>
      {!compact && (
        <p className="mt-2 font-display text-lg italic text-muted-foreground">
          Little letters, sealed with warmth
        </p>
      )}
    </header>
  );
}
