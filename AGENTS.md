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

## CEO panel structure

- The modules are declared once in `src/lib/ceo/modules.ts`; the rail, search, tabs and AYRA all read from it, so a module is added in one place.
- Module pages are plain data in `src/lib/ceo/pages/` built with the helpers in `src/lib/ceo/page.ts`, and drawn by `src/components/ceo/blocks.tsx`; add a block type there rather than a hand-written view, so every module keeps the same look.
- A module's 3D icon is the asset `src/assets/icon-<module id>.webp.asset.json`, found by id, so no import list has to be kept in step.
- Saved data goes through `src/lib/ceo/store.ts` (zustand, browser storage), so it can move to a backend in one place. Example records live in `src/lib/ceo/examples.ts` and `pages/` until logic is connected.
- The open page lives in the URL (`v`, `split`); on phones no `v` means AYRA fills the screen.
- Views use container queries (`@3xl:`), not screen breakpoints, because panes are resizable.
