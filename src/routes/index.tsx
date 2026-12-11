import { createFileRoute, Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { Check, Copy } from "lucide-react";
import { toast } from "sonner";

import { AccountLink } from "@/components/AccountLink";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Switch } from "@/components/ui/switch";
import { PaperSheet } from "@/components/letter/PaperSheet";
import { WaxSeal } from "@/components/letter/WaxSeal";
import { Wordmark } from "@/components/letter/Wordmark";
import { cn } from "@/lib/utils";
import {
  FONTS,
  LIMITS,
  PAPERS,
  SEALS,
  type FontId,
  type PaperId,
  type SealId,
} from "@/lib/letter-options";
import { useAuth } from "@/lib/auth-context";
import { createLetter } from "@/lib/letters.functions";
import { addPendingClaim } from "@/lib/pending-claims";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Dearly Noted — Little letters, sealed with warmth" },
      {
        name: "description",
        content:
          "Write a cozy digital letter, choose your paper and wax seal, and share it with a link. No account needed.",
      },
      { property: "og:title", content: "Dearly Noted — Little letters, sealed with warmth" },
      {
        property: "og:description",
        content:
          "Write a cozy digital letter, choose your paper and wax seal, and share it with a link.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

function OptionRow({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div>
      <p className="mb-2 font-display text-sm italic tracking-wide text-muted-foreground">
        {label}
      </p>
      <div className="flex flex-wrap gap-2">{children}</div>
    </div>
  );
}

function Chip({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className={cn(
        "flex max-w-full items-center gap-2 rounded-full border px-3 py-1.5 text-sm transition-all duration-300",
        active
          ? "border-primary bg-primary text-primary-foreground shadow-[var(--shadow-paper)]"
          : "border-border bg-card/70 text-foreground hover:border-kraft-deep/60 hover:bg-accent/50",
      )}
    >
      {children}
    </button>
  );
}

function Index() {
  const [recipient, setRecipient] = useState("");
  const [message, setMessage] = useState("");
  const [sender, setSender] = useState("");
  const [paper, setPaper] = useState<PaperId>("parchment");
  const [font, setFont] = useState<FontId>("typewriter");
  const [seal, setSeal] = useState<SealId>("crimson");
  const [hasSecret, setHasSecret] = useState(false);
  const [secret, setSecret] = useState("");
  const [sealing, setSealing] = useState(false);
  const [letterId, setLetterId] = useState<string | null>(null);
  const [savedToBox, setSavedToBox] = useState(false);
  const { session } = useAuth();
  const [copied, setCopied] = useState(false);
  const messageRef = useRef<HTMLTextAreaElement>(null);
  const createLetterFn = useServerFn(createLetter);

  useEffect(() => {
    const el = messageRef.current;
    if (!el) return;
    el.style.height = "auto";
    // Snap to the 2rem line grid so ruled paper stays aligned.
    const line = 2 * parseFloat(getComputedStyle(document.documentElement).fontSize);
    el.style.height = `${Math.ceil(el.scrollHeight / line) * line}px`;
  }, [message, font]);

  const link =
    letterId && typeof window !== "undefined" ? `${window.location.origin}/letter/${letterId}` : "";

  const handleSeal = async () => {
    if (!recipient.trim() || !message.trim() || !sender.trim()) {
      toast("Your letter isn't quite finished", {
        description: "Add who it's to, a message, and who it's from.",
      });
      return;
    }
    if (hasSecret && !secret.trim()) {
      toast("Your secret box is empty", {
        description: "Write a secret message, or switch the scratch box off.",
      });
      return;
    }
    setSealing(true);
    try {
      const { id, claimToken } = await createLetterFn({
        data: {
          recipient,
          message,
          sender,
          paper,
          font,
          seal,
          ...(hasSecret ? { secret } : {}),
        },
      });
      if (claimToken) addPendingClaim({ id, token: claimToken });
      setSavedToBox(claimToken === null && session !== null);
      setCopied(false);
      setLetterId(id);
    } catch (error) {
      console.error(error);
      toast("We couldn't seal your letter", { description: "Please try again in a moment." });
    } finally {
      setSealing(false);
    }
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(link);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      toast("Couldn't copy automatically", { description: "Select the link and copy it by hand." });
    }
  };

  return (
    <main className="mx-auto flex min-h-screen w-full max-w-xl flex-col gap-8 px-4 pb-10 pt-4 sm:pb-14">
      <div className="-mb-4">
        <AccountLink />
      </div>
      <Wordmark />

      <section
        aria-label="Letter style"
        className="animate-fade-up space-y-4 rounded-2xl border border-border bg-card/60 p-4 backdrop-blur-sm [animation-delay:120ms]"
      >
        <OptionRow label="Paper">
          {PAPERS.map((p) => (
            <Chip key={p.id} active={paper === p.id} onClick={() => setPaper(p.id)}>
              <span className={cn("h-5 w-5 rounded-sm border border-border", p.className)} />
              {p.label}
            </Chip>
          ))}
        </OptionRow>
        <OptionRow label="Handwriting">
          {FONTS.map((f) => (
            <Chip key={f.id} active={font === f.id} onClick={() => setFont(f.id)}>
              <span className={cn(f.className, "text-base leading-none")}>Aa</span>
              {f.label}
            </Chip>
          ))}
        </OptionRow>
        <OptionRow label="Wax seal">
          {SEALS.map((s) => (
            <Chip key={s.id} active={seal === s.id} onClick={() => setSeal(s.id)}>
              <span className={cn("seal-dot h-5 w-5 rounded-full", s.className)} />
              {s.label}
            </Chip>
          ))}
        </OptionRow>
      </section>

      <section aria-label="Your letter" className="animate-fade-up [animation-delay:240ms]">
        <PaperSheet paper={paper} font={font}>
          <label className="flex items-baseline gap-2">
            <span className="ink-soft shrink-0">To:</span>
            <input
              className="ink-field"
              value={recipient}
              onChange={(e) => setRecipient(e.target.value)}
              maxLength={LIMITS.name}
              placeholder="someone dear"
              autoComplete="off"
            />
          </label>
          <div className="h-8" />
          <label>
            <span className="sr-only">Message</span>
            <textarea
              ref={messageRef}
              className="ink-field"
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              maxLength={LIMITS.message}
              placeholder="Write your letter here…"
            />
          </label>
          <div className="h-8" />
          <div className="flex items-end justify-between gap-4">
            <label className="flex min-w-0 flex-1 items-baseline gap-2">
              <span className="ink-soft shrink-0">From:</span>
              <input
                className="ink-field"
                value={sender}
                onChange={(e) => setSender(e.target.value)}
                maxLength={LIMITS.name}
                placeholder="your name"
                autoComplete="off"
              />
            </label>
            <div className="h-14 w-14 shrink-0 -rotate-12 drop-shadow-[var(--shadow-seal)] transition-transform duration-500">
              <WaxSeal seal={seal} />
            </div>
          </div>

          {hasSecret && (
            <div className="mt-8 animate-fade-up">
              <label>
                <span className="ink-soft block text-center font-display text-base italic leading-8">
                  Secret message — hidden until scratched
                </span>
                <span className="secret-box block px-4 py-2">
                  <input
                    className="ink-field text-center"
                    value={secret}
                    onChange={(e) => setSecret(e.target.value)}
                    maxLength={LIMITS.secret}
                    placeholder="psst… something just for them"
                    autoComplete="off"
                  />
                </span>
              </label>
            </div>
          )}
        </PaperSheet>
      </section>

      <section className="animate-fade-up space-y-6 [animation-delay:360ms]">
        <label className="flex cursor-pointer items-center justify-between gap-4 rounded-2xl border border-border bg-card/60 px-4 py-3">
          <span className="text-base leading-snug">
            Add a subtle ‘Scratch to Reveal’ box at the bottom for a secret message.
          </span>
          <Switch checked={hasSecret} onCheckedChange={setHasSecret} />
        </label>

        <Button
          variant="seal"
          size="xl"
          className="w-full"
          onClick={handleSeal}
          disabled={sealing}
        >
          {sealing ? "Sealing your letter…" : "Seal & Create Link"}
        </Button>
        <p className="text-center font-display text-sm italic text-muted-foreground">
          No account needed. Anyone with the link can open your letter.
        </p>
      </section>

      <Dialog open={letterId !== null} onOpenChange={(open) => !open && setLetterId(null)}>
        <DialogContent className="max-w-[calc(100vw-2rem)] rounded-2xl sm:max-w-md">
          <DialogHeader className="items-center text-center">
            <div className="mb-2 h-16 w-16 drop-shadow-[var(--shadow-seal)]">
              <WaxSeal seal={seal} />
            </div>
            <DialogTitle className="font-display text-3xl font-semibold italic">
              Sealed with warmth
            </DialogTitle>
            <DialogDescription className="text-base">
              Your letter is ready. Share this link with {recipient.trim() || "them"}.
            </DialogDescription>
          </DialogHeader>
          <div className="flex items-center gap-2 rounded-full border border-border bg-muted/60 p-1.5 pl-4">
            <input
              readOnly
              value={link}
              aria-label="Shareable link"
              onFocus={(e) => e.currentTarget.select()}
              className="min-w-0 flex-1 bg-transparent font-typewriter text-sm outline-none"
            />
            <Button
              variant="seal"
              size="sm"
              className="h-9 px-4 text-base"
              onClick={handleCopy}
              aria-label="Copy link"
            >
              {copied ? <Check /> : <Copy />}
              {copied ? "Copied" : "Copy"}
            </Button>
          </div>
          {letterId && (
            <Button variant="paper" size="xl" asChild>
              <Link to="/letter/$letterId" params={{ letterId }}>
                Preview Card
              </Link>
            </Button>
          )}
          {savedToBox ? (
            <p className="text-center font-display text-base italic text-muted-foreground">
              Saved to your{" "}
              <Link to="/keepsake-box" className="underline underline-offset-4 hover:text-foreground">
                keepsake box
              </Link>
              .
            </p>
          ) : (
            <p className="text-center font-display text-base italic text-muted-foreground">
              <Link to="/auth" className="underline underline-offset-4 hover:text-foreground">
                Sign in
              </Link>{" "}
              to save this letter to your keepsake box.
            </p>
          )}
        </DialogContent>
      </Dialog>
    </main>
  );
}
