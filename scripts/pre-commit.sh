#!/bin/sh
# Pre-commit: the same gate as deploy (pnpm check), so a violation fails here
# rather than at deploy. Installed by `pnpm install` via simple-git-hooks.
set -e

pnpm -s check

# check regenerates these from skills/. If that changed them,
# the commit would ship stale copies: stage the fresh ones and commit again.
generated="src/generated public/.well-known public/raw public/llms.txt"
# Unstaged or untracked: a new registry item counts as well as a changed one.
stale=$(git status --porcelain -- $generated | grep -E '^(.[^ ]|\?\?)' || true)
if [ -n "$stale" ]; then
  echo "pre-commit: generated files were out of date and have been rebuilt:" >&2
  echo "$stale" >&2
  echo "Stage them (git add) and commit again." >&2
  exit 1
fi
