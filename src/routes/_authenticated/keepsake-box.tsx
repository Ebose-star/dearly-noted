import { useQuery, useQueryClient } from "@tanstack/react-query";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useState } from "react";
import { Check, Copy } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { WaxSeal } from "@/components/letter/WaxSeal";
import { Wordmark } from "@/components/letter/Wordmark";
import { supabase } from "@/integrations/supabase/client";
import { claimLetters, listMyLetters } from "@/lib/letters.functions";
import { clearPendingClaims, readPendingClaims } from "@/lib/pending-claims";

export const Route = createFileRoute("/_authenticated/keepsake-box")({
  head: () => ({
    meta: [
      { title: "My Keepsake Box — Dearly Noted" },
      { name: "description", content: "Every letter you've sealed, kept safe to re-read and share." },
      { property: "og:title", content: "My Keepsake Box — Dearly Noted" },
      {
        property: "og:description",
        content: "Every letter you've sealed, kept safe to re-read and share.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: KeepsakeBox,
});

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

function KeepsakeBox() {
  const { user } = Route.useRouteContext();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const listFn = useServerFn(listMyLetters);
  const claimFn = useServerFn(claimLetters);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const { data: letters, isPending, isError, refetch } = useQuery({
    queryKey: ["my-letters", user.id],
    queryFn: async () => {
      // Save any letters this browser sealed as a guest before listing.
      const pending = readPendingClaims();
      if (pending.length > 0) {
        await claimFn({ data: { letters: pending } });
        clearPendingClaims();
      }
      return listFn();
    },
  });

  const copy = async (id: string) => {
    try {
      await navigator.clipboard.writeText(`${window.location.origin}/letter/${id}`);
      setCopiedId(id);
      setTimeout(() => setCopiedId((current) => (current === id ? null : current)), 2200);
    } catch {
      toast("Couldn't copy automatically", { description: "Open the letter and copy its address." });
    }
  };

  const signOut = async () => {
    await queryClient.cancelQueries();
    queryClient.clear();
    await supabase.auth.signOut();
    void navigate({ to: "/", replace: true });
  };

  return (
    <main className="mx-auto flex min-h-screen w-full max-w-xl flex-col gap-8 px-4 py-10 sm:py-14">
      <Wordmark compact />
      <header className="animate-fade-up text-center [animation-delay:120ms]">
        <h1 className="font-display text-4xl font-semibold italic sm:text-5xl">My Keepsake Box</h1>
        <p className="mt-2 font-display text-lg italic text-muted-foreground">
          Every letter you've sealed, kept safe.
        </p>
      </header>

      <section aria-label="Your letters" className="animate-fade-up space-y-4 [animation-delay:240ms]">
        {isPending && (
          <p className="animate-soft-pulse text-center font-display text-lg italic text-muted-foreground">
            Opening your keepsake box…
          </p>
        )}
        {isError && (
          <div className="space-y-4 rounded-2xl border border-border bg-card/60 p-6 text-center">
            <p className="text-muted-foreground">We couldn't open your keepsake box just now.</p>
            <Button variant="paper" size="lg" onClick={() => refetch()}>
              Try again
            </Button>
          </div>
        )}
        {letters && letters.length === 0 && (
          <div className="space-y-4 rounded-2xl border border-dashed border-kraft-deep/50 bg-card/50 p-8 text-center">
            <p className="font-display text-2xl italic">Nothing tucked away yet</p>
            <p className="text-muted-foreground">
              Letters you seal while signed in will be kept here.
            </p>
          </div>
        )}
        {letters?.map((letter) => (
          <article
            key={letter.id}
            className="rounded-2xl border border-border bg-card/70 p-4 shadow-[var(--shadow-paper)]"
          >
            <div className="flex items-start gap-4">
              <div className="h-12 w-12 shrink-0 -rotate-12 drop-shadow-[var(--shadow-seal)]">
                <WaxSeal seal={letter.seal} />
              </div>
              <div className="min-w-0 flex-1">
                <h2 className="break-words font-display text-2xl font-semibold italic leading-tight">
                  To {letter.recipient}
                </h2>
                <p className="font-display text-sm italic text-muted-foreground">
                  Sealed {formatDate(letter.createdAt)} ·{" "}
                  {letter.firstOpenedAt
                    ? `opened ${formatDate(letter.firstOpenedAt)}`
                    : "not opened yet"}
                </p>
                <p className="mt-2 line-clamp-2 break-words text-muted-foreground">
                  {letter.preview}
                </p>
              </div>
            </div>
            <div className="mt-4 flex flex-wrap gap-2">
              <Button variant="paper" size="default" className="flex-1" asChild>
                <Link to="/letter/$letterId" params={{ letterId: letter.id }}>
                  Re-read
                </Link>
              </Button>
              <Button
                variant="seal"
                size="default"
                className="flex-1"
                onClick={() => copy(letter.id)}
              >
                {copiedId === letter.id ? <Check /> : <Copy />}
                {copiedId === letter.id ? "Copied" : "Copy link"}
              </Button>
            </div>
          </article>
        ))}
      </section>

      <div className="animate-fade-up flex flex-col items-center gap-3 pb-4 pt-2 [animation-delay:360ms]">
        <Button variant="seal" size="xl" asChild>
          <Link to="/">Write a new letter</Link>
        </Button>
        <Button variant="quiet" size="lg" onClick={signOut}>
          Sign out
        </Button>
        {user.email && (
          <p className="font-display text-sm italic text-muted-foreground">
            Signed in as {user.email}
          </p>
        )}
      </div>
    </main>
  );
}
