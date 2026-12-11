import { createServerFn } from "@tanstack/react-start";
import { createClient } from "@supabase/supabase-js";
import { z } from "zod";

import type { Database } from "@/integrations/supabase/types";
import { asFont, asPaper, asSeal, letterInputSchema, type Letter } from "@/lib/letter-options";

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

// Call only from inside a handler: reads server env at request time.
function publicClient() {
  const url = process.env["SUPABASE_URL"];
  const key = process.env["SUPABASE_PUBLISHABLE_KEY"];
  if (!url || !key) throw new Error("Backend is not configured");
  return createClient<Database>(url, key, {
    auth: { persistSession: false },
    global: {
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

export const createLetter = createServerFn({ method: "POST" })
  .inputValidator((input: unknown) => letterInputSchema.parse(input))
  .handler(async ({ data }) => {
    const { data: id, error } = await publicClient().rpc("create_letter", {
      _recipient: data.recipient,
      _message: data.message,
      _sender: data.sender,
      _paper: data.paper,
      _font: data.font,
      _seal: data.seal,
      _secret_message: data.secret ?? "",
    });
    if (error || !id) {
      console.error("create_letter failed", error);
      throw new Error("We couldn't seal your letter. Please try again.");
    }
    return { id };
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
