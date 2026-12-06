# Critical features

These are the features players rely on most. A change is not done until each one below is proven to work on the live site, with evidence. "The tests pass" and "the page loads" are not evidence.

In December 2026 game feedback and the contact form were broken for about three weeks after the move to Cloudflare. Pages loaded and the leaderboard showed scores, so nobody noticed. The Google key had been copied in a form the code could not read, and the error appeared only in Cloudflare's logs.

## The list

| Feature | What a player does | Production check |
| --- | --- | --- |
| Game feedback | Rates a round and writes a note | `feedback sheet` reads the Game Feedback tab with the service account |
| Contact form | Sends a message from /contact | `contact sheet` reads the contact tab (Sheet1) |
| Saving to the sheet | Either of the above actually lands | `sheet write` appends a probe row to the "Health checks" tab (daily, or with `--write`) |
| Leaderboard scores | Claims a spot after a round | `leaderboard scores` needs the service_role Supabase client and reads `leaderboard_entries` |
| Playing a round | Starts, studies and places pieces | `verify-memory-chess` skill drives a round in a browser |

When you add a feature players depend on, add it here and add a check to `src/lib/server/health.ts`.

## Guardrails

1. **Before merge.** `main` is protected: every change goes through a pull request, and the `checks` job (type check, translations, every Jest test, including the health route tests) must pass. Admins are bound too. Only the owner can lift the protection, in GitHub settings, and agents must never do it.
2. **After every deploy.** The Production health workflow waits until the merged commit is live, then runs `/api/health`. A failure opens a "Production health failing" issue, and GitHub emails the owner.
3. **Every hour.** The same workflow runs on a schedule, so a broken setting or secret is caught even when no code changed. Once a day it also writes a probe row to prove saving works.
4. **Infrastructure changes.** Before and after any change to hosting, secrets, environment variables, DNS or the database, run the health check with `--write` and attach the output to the pull request.

## Running the check yourself

```bash
HEALTHCHECK_TOKEN=... node scripts/prod-health.mjs --write
```

To get the token, ask the owner. It is stored as the Worker secret and the GitHub Actions secret `HEALTHCHECK_TOKEN`, and it is never printed. The output is a pass/fail table per feature. Paste it into the pull request as evidence. You can also run the Production health workflow from the Actions tab (Run workflow, with "write" ticked).
