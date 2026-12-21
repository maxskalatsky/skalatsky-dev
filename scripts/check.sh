#!/usr/bin/env bash
# Runs everything a First Person change must pass. Usage: scripts/check.sh [shootouts] [seed]
# Do not edit a check to make it pass. Fix the game or report the blocker.
set -uo pipefail
cd "$(dirname "$0")/.."
bad=0
echo "=== 1 of 2: autopilot ==="
node scripts/autopilot.js "${1:-1000}" "${2:-7}" || bad=1
echo; echo "=== 2 of 2: invariants in a real browser ==="
node scripts/invariants.js || bad=1
echo
if [ "$bad" -ne 0 ]; then echo "CHECK FAILED"; exit 1; fi
echo "CHECK PASSED"
