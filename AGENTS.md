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
  which are enabled; `add_connector` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

## Application architecture
- Marketing landing lives at `/` and the editor at `/studio` with inline sign-in for saving; public portfolio pages live at `/p/$slug` so visitors get shareable SSR content.
- Validate portfolio writes in authenticated server functions and derive ownership from middleware; RLS remains the final tenant boundary.
- Keep reusable portfolio content schemas and rendering separate from studio controls so preview and public pages render the same content.
- Store theme values as preset identifiers resolved through semantic CSS tokens, never arbitrary tenant CSS.
- Subscribe to auth identity transitions once in UserProvider to avoid competing session listeners.
- Keep uploads private and sign only the verified published owner's asset path for public rendering; workspace policy blocks public buckets.
- Hydrate editor data once per portfolio and reset on identity changes to avoid overwriting unsaved edits or retaining another account's content.
- Plan tiers live on profiles and only admins may change them (enforced by protect_profile_plan trigger); the master email is auto-granted admin in create_profile so the role survives re-signup.
- Per-user theme customization (accent, font, radius) lives in portfolio content.style as preset ids mapped to CSS data-attributes, so no migration is needed and no tenant CSS is stored.
