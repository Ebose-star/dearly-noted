import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

import { passcodeMatches } from "@/lib/passcode";

const statsSchema = z.object({
  total_letters: z.number(),
  envelopes_opened: z.number(),
  total_opens: z.number(),
  total_users: z.number(),
  per_day: z.array(z.object({ day: z.string(), count: z.number() })),
});

export type AdminStats = {
  totalLetters: number;
  envelopesOpened: number;
  totalOpens: number;
  totalUsers: number;
  perDay: { day: string; count: number }[];
};

export type AdminStatsResult = { ok: true; stats: AdminStats } | { ok: false };

export const getAdminStats = createServerFn({ method: "POST" })
  .inputValidator((input: unknown) => z.object({ passcode: z.string().max(200) }).parse(input))
  .handler(async ({ data }): Promise<AdminStatsResult> => {
    if (!passcodeMatches(data.passcode, process.env["ADMIN_STATS_PASSCODE"])) {
      // Slow down guessing.
      await new Promise((resolve) => setTimeout(resolve, 600));
      return { ok: false };
    }
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: raw, error } = await supabaseAdmin.rpc("get_admin_stats");
    if (error) {
      console.error("get_admin_stats failed", error);
      throw new Error("We couldn't load the stats.");
    }
    const s = statsSchema.parse(raw);
    return {
      ok: true,
      stats: {
        totalLetters: s.total_letters,
        envelopesOpened: s.envelopes_opened,
        totalOpens: s.total_opens,
        totalUsers: s.total_users,
        perDay: s.per_day,
      },
    };
  });
