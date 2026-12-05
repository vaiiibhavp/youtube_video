#!/bin/sh
# Publish every reel the build run marked ready (reels/<name>/READY-TO-PUBLISH) and that isn't posted yet.
#   sh tools/publish_ready.sh            # dry run for each platform
#   sh tools/publish_ready.sh --publish  # dry run, then publish
# Only reels dated within the last 2 days are considered (older ready reels are reported, not posted).
# A platform is skipped when its secrets are missing. Prints one RESULT line per reel/platform.
# Exit code: 0 = all good (or nothing to do), 1 = at least one publish failed.
ROOT="$(cd "$(dirname "$0")/.." && pwd)"; cd "$ROOT"
MODE="$1"; FAIL=0; FOUND=0
CUTOFF="$(date -u -d '2 days ago' +%Y-%m-%d)"
for f in reels/*/READY-TO-PUBLISH; do
  [ -e "$f" ] || continue
  d="$(dirname "$f")"; name="$(basename "$d")"; day="$(echo "$name" | cut -c1-10)"
  if [ "$day" \< "$CUTOFF" ]; then
    [ -e "$d/PUBLISHED-instagram.json" ] && [ -e "$d/PUBLISHED-youtube.json" ] || echo "RESULT $name: older than 2 days, not posted automatically"
    continue
  fi
  FOUND=1
  for p in instagram youtube; do
    if [ -e "$d/PUBLISHED-$p.json" ]; then echo "RESULT $name $p: already published"; continue; fi
    if [ "$p" = instagram ] && { [ -z "$IG_USER_ID" ] || [ -z "$IG_ACCESS_TOKEN" ]; }; then echo "RESULT $name $p: skipped (IG secrets not set)"; continue; fi
    if [ "$p" = youtube ] && { [ -z "$YT_CLIENT_ID" ] || [ -z "$YT_CLIENT_SECRET" ] || [ -z "$YT_REFRESH_TOKEN" ]; }; then echo "RESULT $name $p: skipped (YT secrets not set)"; continue; fi
    if ! node "tools/publish_$p.mjs" "$d"; then echo "RESULT $name $p: FAILED dry run"; FAIL=1; continue; fi
    if [ "$MODE" = "--publish" ]; then
      if node "tools/publish_$p.mjs" "$d" --publish; then echo "RESULT $name $p: published $(grep -o '"\(permalink\|url\)": "[^"]*"' "$d/PUBLISHED-$p.json" | cut -d'"' -f4)"
      else echo "RESULT $name $p: FAILED publish"; FAIL=1; fi
    else echo "RESULT $name $p: dry run OK"; fi
  done
done
[ "$FOUND" = 1 ] || echo "RESULT nothing ready to publish"
exit $FAIL
