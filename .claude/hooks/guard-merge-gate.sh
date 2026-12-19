#!/usr/bin/env bash
# PreToolUse hook for Bash: blocks agent commands that would get around the merge gate on main.
# Only the owner may lift the gate, by hand in GitHub settings. See docs/critical-features.md.
command=$(jq -r '.tool_input.command // ""')

block() {
  echo "Blocked by the merge gate: $1. Only the owner may lift this, in GitHub settings (docs/critical-features.md)." >&2
  exit 2
}

if grep -Eq 'gh[[:space:]]+pr[[:space:]]+merge.*--admin' <<<"$command"; then block "merging with --admin skips required checks"; fi
if grep -Eq 'gh[[:space:]]+api' <<<"$command" && grep -Eq '(branches/[^[:space:]]*/protection|/rulesets)' <<<"$command" \
  && grep -Eiq '(-X|--method)[[:space:]]*(PUT|POST|PATCH|DELETE)|(-f|-F|--field|--raw-field|--input)[[:space:]]' <<<"$command"; then
  block "changing branch protection or rulesets"
fi
if grep -Eq 'git[[:space:]]+push' <<<"$command" && grep -Eq '([[:space:]]|:)(refs/heads/)?main([[:space:]]|$)' <<<"$command"; then
  block "pushing straight to main"
fi
if grep -Eq -- '--no-verify' <<<"$command"; then block "--no-verify skips hooks"; fi
exit 0
