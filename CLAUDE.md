# Memory Chess: rules for agents

## Critical features need live evidence

Game feedback, the contact form, saving to the sheet, leaderboard scores and playing a round must keep working. See `docs/critical-features.md`.

- A change is not done until its merge commit has a passing `production-health` status. The gateway posts it from inside Cloudflare every 10 minutes. Report the output of `node scripts/health-status.mjs --sha <merge commit>` as evidence. Never write "should work".
- For any change to hosting, secrets, environment variables, DNS or the database, run `node scripts/prod-health.mjs --write` before and after it, and put both outputs in the pull request.
- A user-facing change also needs the `verify-memory-chess` skill's browser evidence.
- When a check fails, stop and tell the owner. Do not work around it.

## No bypassing the gate

`main` is protected, and admins are bound too. Never merge with `--admin`, push straight to `main`, skip hooks, or change branch protection, rulesets or required checks. Only the owner may lift the gate, in GitHub settings. A hook in `.claude/settings.json` enforces this.

For any design work, use the design-reference skill first.
