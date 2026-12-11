<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `get_connector_setup_url` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

## Project rules

- Letters are reached only through security-definer database functions (`seal_letter`, `get_letter`, `get_my_letters`, `claim_letter`, `mark_letter_opened`) called from server functions in `src/lib/letters.functions.ts`; the `letters` table has no access policies. Why: a letter must be readable only by someone holding its link or by its signed-in sender, never listable by others.
- Sign-in is optional everywhere: letter server functions accept guests and use the caller's session only when a valid bearer is present; only routes under `src/routes/_authenticated/` require it. Why: the homepage must stay fully usable without an account.
- `src/lib/auth-context.tsx` holds the app's single `onAuthStateChange` listener; read the session with `useAuth()` instead of subscribing again. Why: competing listeners thrash the router and query cache.
- Guest letters are attached to an account only via the letter's claim token, stored in the browser by `src/lib/pending-claims.ts` and redeemed on the keepsake box page. Why: holding a letter's link must not be enough to take ownership of it.
- Creator stats come from `get_admin_stats` (service role only) behind a passcode checked on the server against the `ADMIN_STATS_PASSCODE` secret; never compare it in browser code. Why: the passcode and totals must not ship to the client.
- Paper, font and seal choices live in `src/lib/letter-options.ts` and map to CSS classes defined in `src/styles.css`; add a new option in both places (and the table's check constraint). Why: one source of truth shared by editor, envelope and reader.
