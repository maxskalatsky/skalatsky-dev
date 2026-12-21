#!/usr/bin/env bash
# Runs everything a Penalty or Archer change must pass. Usage: scripts/check.sh [rounds] [seed]
# Do not edit a check to make it pass. Fix the game or report the blocker.
set -uo pipefail
cd "$(dirname "$0")/.."
bad=0
echo "=== 1 of 3: Penalty autopilot ==="
node scripts/autopilot.js "${1:-1000}" "${2:-7}" || bad=1
echo; echo "=== 2 of 3: Archer autopilot ==="
node scripts/archer-autopilot.js "${1:-1000}" "${2:-7}" || bad=1
echo; echo "=== 3 of 3: invariants in a real browser ==="
node scripts/invariants.js || bad=1
echo
if [ "$bad" -ne 0 ]; then echo "CHECK FAILED"; exit 1; fi
echo "CHECK PASSED"
