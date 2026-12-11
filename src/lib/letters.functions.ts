import { createServerFn } from "@tanstack/react-start";
import { getRequest } from "@tanstack/react-start/server";
import { createClient } from "@supabase/supabase-js";
import { z } from "zod";

import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import type { Database } from "@/integrations/supabase/types";
import { asFont, asPaper, asSeal, letterInputSchema, type Letter } from "@/lib/letter-options";

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

// Call only from inside a handler: reads server env at request time.
function publicClient(userToken?: string) {
  const url = process.env["SUPABASE_URL"];
  const key = process.env["SUPABASE_PUBLISHABLE_KEY"];
  if (!url || !key) throw new Error("Backend is not configured");
  return createClient<Database>(url, key, {
    auth: { persistSession: false },
    global: {
      ...(userToken ? { headers: { Authorization: `Bearer ${userToken}` } } : {}),
      fetch: (input, init) => {
        const h = new Headers(init?.headers);
        if (key.startsWith("sb_") && h.get("Authorization") === `Bearer ${key}`) {
          h.delete("Authorization");
        }
        h.set("apikey", key);
        return fetch(input, { ...init, headers: h });
      },
    },
  });
}

// Signing in is optional: act as the signed-in person when the request carries a
// valid session, otherwise as a guest.
async function callerClient() {
  const header = getRequest()?.headers.get("authorization") ?? "";
  const token = header.startsWith("Bearer ") ? header.slice(7) : "";
  if (token.split(".").length === 3) {
    const { data } = await publicClient().auth.getClaims(token);
    if (data?.claims?.sub) return publicClient(token);
  }
  return publicClient();
}

export const createLetter = createServerFn({ method: "POST" })
  .inputValidator((input: unknown) => letterInputSchema.parse(input))
  .handler(async ({ data }) => {
    const client = await callerClient();
    const { data: rows, error } = await client.rpc("seal_letter", {
      _recipient: data.recipient,
      _message: data.message,
      _sender: data.sender,
      _paper: data.paper,
      _font: data.font,
      _seal: data.seal,
      _secret_message: data.secret ?? "",
    });
    const row = rows?.[0];
    if (error || !row) {
      console.error("seal_letter failed", error);
      throw new Error("We couldn't seal your letter. Please try again.");
    }
    // claimToken is only set for guests; it lets them save the letter after signing in.
    return { id: row.id, claimToken: row.claim_token ?? null };
  });

export const markLetterOpened = createServerFn({ method: "POST" })
  .inputValidator((input: unknown) => z.object({ id: z.string().regex(UUID_RE) }).parse(input))
  .handler(async ({ data }) => {
    const client = await callerClient();
    const { error } = await client.rpc("mark_letter_opened", { _id: data.id });
    if (error) console.error("mark_letter_opened failed", error);
    return { ok: !error };
  });

export const claimLetters = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) =>
    z
      .object({
        letters: z
          .array(z.object({ id: z.string().regex(UUID_RE), token: z.string().regex(UUID_RE) }))
          .max(20),
      })
      .parse(input),
  )
  .handler(async ({ data, context }) => {
    const results = await Promise.all(
      data.letters.map((l) =>
        context.supabase.rpc("claim_letter", { _id: l.id, _claim_token: l.token }),
      ),
    );
    return { claimed: results.filter((r) => r.data === true).length };
  });

export type MyLetter = {
  id: string;
  recipient: string;
  preview: string;
  seal: Letter["seal"];
  createdAt: string;
  firstOpenedAt: string | null;
};

export const listMyLetters = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }): Promise<MyLetter[]> => {
    const { data: rows, error } = await context.supabase.rpc("get_my_letters");
    if (error) {
      console.error("get_my_letters failed", error);
      throw new Error("We couldn't open your keepsake box.");
    }
    return (rows ?? []).map((row) => ({
      id: row.id,
      recipient: row.recipient,
      preview: row.preview,
      seal: asSeal(row.seal),
      createdAt: row.created_at,
      firstOpenedAt: row.first_opened_at ?? null,
    }));
  });

export const getLetter = createServerFn({ method: "GET" })
  .inputValidator((input: unknown) => z.object({ id: z.string().max(64) }).parse(input))
  .handler(async ({ data }): Promise<Letter | null> => {
    if (!UUID_RE.test(data.id)) return null;
    const { data: rows, error } = await publicClient().rpc("get_letter", { _id: data.id });
    if (error) {
      console.error("get_letter failed", error);
      throw new Error("We couldn't fetch this letter.");
    }
    const row = rows?.[0];
    if (!row) return null;
    return {
      id: row.id,
      recipient: row.recipient,
      message: row.message,
      sender: row.sender,
      paper: asPaper(row.paper),
      font: asFont(row.font),
      seal: asSeal(row.seal),
      secret: row.secret_message ?? null,
      createdAt: row.created_at,
    };
  });
