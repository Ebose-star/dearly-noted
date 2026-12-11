import { Link } from "@tanstack/react-router";

import { useAuth } from "@/lib/auth-context";

const className =
  "rounded-full border border-border bg-card/60 px-3.5 py-1 font-display text-base italic text-muted-foreground transition-colors duration-300 hover:border-kraft-deep/60 hover:text-foreground";

export function AccountLink() {
  const { session, ready } = useAuth();
  return (
    <div className="flex h-8 justify-end">
      {ready &&
        (session ? (
          <Link to="/keepsake-box" className={className}>
            My Letters
          </Link>
        ) : (
          <Link to="/auth" className={className}>
            Sign In
          </Link>
        ))}
    </div>
  );
}
