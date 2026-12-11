import { queryOptions, useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useEffect, useRef, useState } from "react";

import { Button } from "@/components/ui/button";
import { Envelope, type EnvelopeStage } from "@/components/letter/Envelope";
import { PaperSheet } from "@/components/letter/PaperSheet";
import { ScratchReveal } from "@/components/letter/ScratchReveal";
import { WaxSeal } from "@/components/letter/WaxSeal";
import { Wordmark } from "@/components/letter/Wordmark";
import { getLetter, markLetterOpened } from "@/lib/letters.functions";

const letterQueryOptions = (id: string) =>
  queryOptions({
    queryKey: ["letter", id],
    queryFn: () => getLetter({ data: { id } }),
    staleTime: Infinity,
  });

export const Route = createFileRoute("/letter/$letterId")({
  loader: async ({ context, params }) => {
    const letter = await context.queryClient.ensureQueryData(letterQueryOptions(params.letterId));
    if (!letter) throw notFound();
  },
  head: () => ({
    meta: [
      { title: "A letter for you — Dearly Noted" },
      { name: "description", content: "Someone sealed a little letter just for you." },
      { property: "og:title", content: "A letter for you — Dearly Noted" },
      { property: "og:description", content: "Someone sealed a little letter just for you." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: LetterPage,
  notFoundComponent: LostLetter,
});

function LostLetter() {
  return (
    <main className="mx-auto flex min-h-screen w-full max-w-xl flex-col items-center justify-center gap-6 px-4 py-10 text-center">
      <Wordmark compact />
      <h1 className="font-display text-4xl font-semibold italic">Lost in the post</h1>
      <p className="max-w-xs text-muted-foreground">
        We couldn't find a letter at this address. Check the link, or write one of your own.
      </p>
      <Button variant="seal" size="xl" asChild>
        <Link to="/">Write a letter</Link>
      </Button>
    </main>
  );
}

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });
}

function LetterPage() {
  const { letterId } = Route.useParams();
  const { data: letter } = useSuspenseQuery(letterQueryOptions(letterId));
  const [stage, setStage] = useState<EnvelopeStage | "reading">("sealed");
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const markOpened = useServerFn(markLetterOpened);

  useEffect(() => {
    const pending = timers.current;
    return () => pending.forEach(clearTimeout);
  }, []);

  if (!letter) return <LostLetter />;

  const open = () => {
    if (stage !== "sealed") return;
    setStage("breaking");
    // Counted for the creator's stats; never blocks the letter from opening.
    markOpened({ data: { id: letterId } }).catch(() => undefined);
    const steps: [EnvelopeStage | "reading", number][] = [
      ["opening", 650],
      ["rising", 1450],
      ["leaving", 2600],
      ["reading", 3200],
    ];
    for (const [next, delay] of steps) {
      timers.current.push(setTimeout(() => setStage(next), delay));
    }
  };

  if (stage !== "reading") {
    return (
      <main className="mx-auto flex min-h-screen w-full max-w-xl flex-col items-center justify-center gap-10 overflow-hidden px-4 pb-10 pt-32">
        <div className="animate-fade-up">
          <Envelope letter={letter} stage={stage} onOpen={open} />
        </div>
        <p
          className="animate-soft-pulse font-display text-lg italic text-muted-foreground transition-opacity duration-500"
          style={stage === "sealed" ? undefined : { opacity: 0, animation: "none" }}
        >
          Tap the wax seal to open.
        </p>
      </main>
    );
  }

  return (
    <main className="mx-auto flex min-h-screen w-full max-w-xl flex-col gap-8 px-4 py-10 sm:py-14">
      <Wordmark compact />
      <article className="animate-letter-rise">
        <PaperSheet paper={letter.paper} font={letter.font}>
          <p className="ink-soft text-right text-[0.8em]">{formatDate(letter.createdAt)}</p>
          <p className="break-words">
            <span className="ink-soft">To:</span> {letter.recipient}
          </p>
          <div className="h-8" />
          <p className="whitespace-pre-wrap break-words">{letter.message}</p>
          <div className="h-8" />
          <div className="flex items-end justify-between gap-4">
            <p className="min-w-0 break-words">
              <span className="ink-soft">From:</span> {letter.sender}
            </p>
            <div className="h-14 w-14 shrink-0 -rotate-12 drop-shadow-[var(--shadow-seal)]">
              <WaxSeal seal={letter.seal} />
            </div>
          </div>
          {letter.secret && <ScratchReveal message={letter.secret} />}
        </PaperSheet>
      </article>
      <div className="animate-fade-up pb-4 pt-6 text-center [animation-delay:900ms]">
        <Button variant="quiet" size="lg" asChild>
          <Link to="/">Write a letter back</Link>
        </Button>
      </div>
    </main>
  );
}
