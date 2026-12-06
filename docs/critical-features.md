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
2. **Every 10 minutes, from inside Cloudflare.** The gateway Worker's scheduled job (`src/lib/cloudflare/healthCron.ts`) runs `/api/health` through its service binding and reports two commit statuses on the live build. **`production-health`** holds the read checks, posted whenever the result changes and refreshed every 2 hours, because GitHub keeps only 1,000 statuses per commit. **`production-health/write`** holds the sheet write probe, run once on each newly live commit and daily at 01:17 UTC, so a read pass never hides a failed write. It runs inside Cloudflare because Bot Fight Mode challenges GitHub's runners. It needs the gateway secrets `HEALTHCHECK_TOKEN` and `GITHUB_STATUS_TOKEN`, a fine-grained token limited to Commit statuses on this repo.
3. **After every deploy, and hourly.** The Production health workflow reads that status. After a push to main, it waits for the merged commit's result, which also proves the deploy went live. Every hour, it checks that main has a passing read result under 150 minutes old and a passing write result under 26 hours old, so a broken setting, a failed deploy or a stopped check is caught even when no code changed. A failure opens a "Production health failing" issue, and GitHub emails the owner.
4. **Infrastructure changes.** Before and after any change to hosting, secrets, environment variables, DNS or the database, run the health check with `--write` and attach the output to the pull request.

## Reading the result

```bash
node scripts/health-status.mjs --sha <merge commit>
```

It waits for that commit's `production-health` and `production-health/write` results and prints them. With no `--sha`, it checks main. Paste the output into the pull request as evidence. The same result shows as a check on the commit in GitHub.

To run the checks directly from a machine that Bot Fight Mode lets through, such as the owner's Mac, use `HEALTHCHECK_TOKEN=... node scripts/prod-health.mjs --write`. Ask the owner for the token. It is stored as a Worker secret and never printed.
