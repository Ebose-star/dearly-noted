import { createFileRoute } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useState, type FormEvent } from "react";

import { Button } from "@/components/ui/button";
import { Wordmark } from "@/components/letter/Wordmark";
import { getAdminStats, type AdminStats } from "@/lib/stats.functions";

export const Route = createFileRoute("/admin-stats")({
  head: () => ({
    meta: [
      { title: "Creator stats — Dearly Noted" },
      { name: "description", content: "Private creator stats for Dearly Noted." },
      { property: "og:title", content: "Creator stats — Dearly Noted" },
      { property: "og:description", content: "Private creator stats for Dearly Noted." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),
  component: AdminStatsPage,
});

function StatCard({ label, value, note }: { label: string; value: number; note?: string }) {
  return (
    <div className="rounded-2xl border border-border bg-card/70 p-4 text-center shadow-[var(--shadow-paper)]">
      <p className="font-display text-sm italic tracking-wide text-muted-foreground">{label}</p>
      <p className="mt-1 font-display text-5xl font-semibold tabular-nums">
        {value.toLocaleString("en-GB")}
      </p>
      {note && <p className="mt-1 text-sm text-muted-foreground">{note}</p>}
    </div>
  );
}

function shortDay(day: string) {
  return new Date(`${day}T00:00:00Z`).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    timeZone: "UTC",
  });
}

function DailyChart({ days }: { days: AdminStats["perDay"] }) {
  const max = Math.max(1, ...days.map((d) => d.count));
  const first = days[0];
  const last = days.at(-1);
  return (
    <div className="rounded-2xl border border-border bg-card/70 p-4 shadow-[var(--shadow-paper)]">
      <div className="flex items-baseline justify-between gap-4">
        <h2 className="font-display text-2xl font-semibold italic">Letters per day</h2>
        <p className="font-display text-sm italic text-muted-foreground">last 30 days</p>
      </div>
      <div
        role="img"
        aria-label={`Letters created per day over the last 30 days, busiest day ${max}`}
        className="mt-4 flex h-40 items-end gap-[3px] border-b border-kraft-deep/50"
      >
        {days.map((d) => (
          <div
            key={d.day}
            title={`${shortDay(d.day)}: ${d.count}`}
            className="flex h-full min-w-0 flex-1 items-end"
          >
            <div
              className="w-full rounded-t-sm bg-kraft-deep transition-all duration-700"
              style={{ height: d.count === 0 ? "2px" : `${Math.max(4, (d.count / max) * 100)}%` }}
            />
          </div>
        ))}
      </div>
      <div className="mt-2 flex justify-between font-typewriter text-xs text-muted-foreground">
        <span>{first ? shortDay(first.day) : ""}</span>
        <span>busiest day: {max === 1 && days.every((d) => d.count === 0) ? 0 : max}</span>
        <span>{last ? shortDay(last.day) : ""}</span>
      </div>
    </div>
  );
}

function AdminStatsPage() {
  const getStats = useServerFn(getAdminStats);
  const [passcode, setPasscode] = useState("");
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  const load = async (event?: FormEvent) => {
    event?.preventDefault();
    if (!passcode || loading) return;
    setLoading(true);
    setMessage(null);
    try {
      const result = await getStats({ data: { passcode } });
      if (result.ok) {
        setStats(result.stats);
      } else {
        setStats(null);
        setMessage("That passcode isn't right.");
      }
    } catch (error) {
      console.error(error);
      setMessage("We couldn't load the stats. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="mx-auto flex min-h-screen w-full max-w-xl flex-col gap-8 px-4 py-10 sm:py-14">
      <Wordmark compact />
      <header className="animate-fade-up text-center [animation-delay:120ms]">
        <h1 className="font-display text-4xl font-semibold italic sm:text-5xl">Creator stats</h1>
        <p className="mt-2 font-display text-lg italic text-muted-foreground">
          A private peek at the post room.
        </p>
      </header>

      {!stats ? (
        <form
          onSubmit={load}
          className="animate-fade-up mx-auto w-full max-w-sm space-y-4 rounded-2xl border border-border bg-card/70 p-6 shadow-[var(--shadow-paper)] [animation-delay:240ms]"
        >
          <label className="block space-y-2">
            <span className="font-display text-base italic text-muted-foreground">
              Creator passcode
            </span>
            <input
              type="password"
              value={passcode}
              onChange={(e) => setPasscode(e.target.value)}
              maxLength={200}
              autoComplete="off"
              autoFocus
              className="w-full rounded-full border border-input bg-background px-4 py-2 font-typewriter outline-none transition-colors focus:border-kraft-deep"
            />
          </label>
          {message && (
            <p role="alert" className="text-center text-destructive">
              {message}
            </p>
          )}
          <Button
            type="submit"
            variant="seal"
            size="xl"
            className="w-full"
            disabled={loading || !passcode}
          >
            {loading ? "Unlocking…" : "Unlock"}
          </Button>
        </form>
      ) : (
        <section className="animate-fade-up space-y-4">
          <div className="grid gap-4 sm:grid-cols-3">
            <StatCard label="Letters created" value={stats.totalLetters} />
            <StatCard
              label="Envelopes opened"
              value={stats.envelopesOpened}
              note={`${stats.totalOpens.toLocaleString("en-GB")} openings in all`}
            />
            <StatCard label="Registered users" value={stats.totalUsers} />
          </div>
          <DailyChart days={stats.perDay} />
          <div className="flex justify-center gap-3 pt-2">
            <Button variant="paper" size="lg" onClick={() => load()} disabled={loading}>
              {loading ? "Refreshing…" : "Refresh"}
            </Button>
            <Button
              variant="quiet"
              size="lg"
              onClick={() => {
                setStats(null);
                setPasscode("");
              }}
            >
              Lock
            </Button>
          </div>
          {message && (
            <p role="alert" className="text-center text-destructive">
              {message}
            </p>
          )}
        </section>
      )}
    </main>
  );
}
