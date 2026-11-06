# Phase B handoff

Project: bolt-self-falsifying-analysis. Work: `self-falsifying-phase-b-001`. Worktree: `C:\Worktrees\Bolt.New\self-falsifying-analysis\gdl16-activation-001`, branch `gdl16/activation-001`.

Owner: 0184_Grok_Grok47_SF2_DL_GDL57, builder `paired-grok-20261106-gdl57-16`. Reviewer: GRV17, 0186_Grok_Grok47_SF2_RV_GRV17. Integrator: 0097_Grok_Grok47_SF2_INT_GINT. Parent activation `self-falsifying-activation-001` is accepted at `be6778d7cc62ff756011486af42c44e0cf6eaabc`.

This commit adds canonical startup and exact-session autosave. The carried behavior check is `npm test -- tests/canonical.test.ts`.

Remaining limits: do not push, do not open bolt-handoff-loss-study, and do not run eval, a dev server, Deno, Supabase, or a browser. Six npm audit findings from the activation `npm ci` stay outside this slice. `npm run lint` remains the TypeScript checker. Hands, Seats, PracticeHub, and SeniorSocial stay with Sol.
