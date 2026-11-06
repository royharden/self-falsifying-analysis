# Agent instructions

This folder is the product repository `self-falsifying-analysis`. Chat exports stay in the outer shell `C:\Users\Roy Harden\OneDrive\PJ-OD\Bolt.New\self-falsifying-analysis`. Do not copy transcripts into this repository.

Read [START.md](START.md) before older construction notes. `BOLT-HANDOFF.md` and `DEFERRED-VALIDATION.md` are historical and stay as written. The activation checks already recorded are `npm ci`, `npm run typecheck`, `npm run lint`, `npm test`, and `npm run build`. This phase carries `npm test -- tests/canonical.test.ts`. Eval, a dev server, Deno, Supabase, and a browser stay outside this slice.

<!-- xexport-auto:begin -->
## Chat autosave

Export at session start, after each completed batch or child handoff, before final
reporting, and at the next available execution step when the last verified export
is older than 10 minutes. On a user status request, refresh if stale.

    xexport current --source <claude|codex|cursor|grok|antigravity> --session-id "<exact own session id>" \
        --format both --mode append --out "C:\Users\Roy Harden\OneDrive\PJ-OD\Bolt.New\self-falsifying-analysis\.chatexports"

Verify the returned session ID on every result. Do not use `--mode replace` to repair identity.
Do not write transcripts into this repository. The destination above is the outer shell.
<!-- xexport-auto:end -->
