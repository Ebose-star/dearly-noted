import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Wordmark } from "@/components/letter/Wordmark";
import { lovable } from "@/integrations/lovable";
import { useAuth } from "@/lib/auth-context";

export const Route = createFileRoute("/auth")({
  head: () => ({
    meta: [
      { title: "Sign in — Dearly Noted" },
      {
        name: "description",
        content: "Sign in to keep every letter you send in your own keepsake box.",
      },
      { property: "og:title", content: "Sign in — Dearly Noted" },
      {
        property: "og:description",
        content: "Sign in to keep every letter you send in your own keepsake box.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: AuthPage,
});

type Provider = "google" | "lovable";

function AuthPage() {
  const { session, ready } = useAuth();
  const navigate = useNavigate();
  const [busy, setBusy] = useState<Provider | null>(null);

  useEffect(() => {
    if (ready && session) void navigate({ to: "/keepsake-box", replace: true });
  }, [ready, session, navigate]);

  const signIn = async (provider: Provider) => {
    setBusy(provider);
    try {
      const result = await lovable.auth.signInWithOAuth(provider, {
        redirect_uri: `${window.location.origin}/auth`,
      });
      if ("error" in result && result.error) {
        console.error(result.error);
        toast("We couldn't sign you in", { description: "Please try again in a moment." });
      }
    } catch (error) {
      console.error(error);
      toast("We couldn't sign you in", { description: "Please try again in a moment." });
    } finally {
      setBusy(null);
    }
  };

  return (
    <main className="mx-auto flex min-h-screen w-full max-w-md flex-col items-center justify-center gap-8 px-4 py-10">
      <Wordmark compact />
      <section className="animate-fade-up w-full space-y-6 rounded-2xl border border-border bg-card/70 p-6 text-center shadow-[var(--shadow-paper)] [animation-delay:120ms]">
        <div className="space-y-2">
          <h1 className="font-display text-4xl font-semibold italic">My Keepsake Box</h1>
          <p className="text-muted-foreground">
            Sign in to keep every letter you send in one place, ready to re-read or share again.
          </p>
        </div>
        <div className="space-y-3">
          <Button
            variant="seal"
            size="xl"
            className="w-full"
            disabled={busy !== null}
            onClick={() => signIn("google")}
          >
            {busy === "google" ? "Opening Google…" : "Continue with Google"}
          </Button>
          {/* <Button
            variant="paper"
            size="xl"
            className="w-full"
            disabled={busy !== null}
            onClick={() => signIn("lovable")}
          >
            {busy === "lovable" ? "Opening Lovable…" : "Continue with Lovable"}
          </Button> */}
        </div>
        <p className="font-display text-sm italic text-muted-foreground">
          Signing in is optional — you can always write a letter as a guest.
        </p>
      </section>
      <Button variant="quiet" size="lg" asChild>
        <Link to="/">Back to writing</Link>
      </Button>
    </main>
  );
}
