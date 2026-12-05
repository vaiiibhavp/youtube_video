#!/bin/sh
# Copy ready reels that aren't on Instagram yet (video + cover) to the PUBLIC media repo, so Instagram can fetch
# them by URL (tools/publish_instagram.mjs with IG_MEDIA_BASE). Also removes media older than 14 days there.
#   sh tools/push_media.sh
# Env: MEDIA_REPO (default vaiiibhavp/Video), MEDIA_REPO_TOKEN (fine-grained token with Contents read/write on that
# repo; optional where git already has push access). Prints the IG_MEDIA_BASE to use on its last line.
set -e
ROOT="$(cd "$(dirname "$0")/.." && pwd)"; cd "$ROOT"
REPO="${MEDIA_REPO:-vaiiibhavp/Video}"
if [ -n "$MEDIA_REPO_TOKEN" ]; then URL="https://x-access-token:${MEDIA_REPO_TOKEN}@github.com/${REPO}.git"; else URL="https://github.com/${REPO}.git"; fi
TMP="$(mktemp -d)"; trap 'rm -rf "$TMP"' EXIT
git clone -q --depth 1 "$URL" "$TMP/media"
CUTOFF="$(date -u -d '2 days ago' +%Y-%m-%d)"; PRUNE="$(date -u -d '14 days ago' +%Y-%m-%d)"
added=""
for f in reels/*/READY-TO-PUBLISH; do
  [ -e "$f" ] || continue
  d="$(dirname "$f")"; name="$(basename "$d")"; day="$(echo "$name" | cut -c1-10)"
  [ "$day" \< "$CUTOFF" ] && continue
  [ -e "$d/PUBLISHED-instagram.json" ] && continue
  mkdir -p "$TMP/media/reels/$name"
  for x in "$name.mp4" cover.png; do
    [ -e "$d/$x" ] || continue
    cmp -s "$d/$x" "$TMP/media/reels/$name/$x" || { cp "$d/$x" "$TMP/media/reels/$name/$x"; added="$added $name"; }
  done
done
cd "$TMP/media"
for m in reels/*/; do
  [ -d "$m" ] || continue
  day="$(basename "$m" | cut -c1-10)"
  [ "$day" \< "$PRUNE" ] && git rm -rq "$m"
done
git add -A
if ! git diff --cached --quiet; then
  git -c user.name="reel-publisher" -c user.email="41898282+github-actions[bot]@users.noreply.github.com" commit -qm "media:$(echo "$added" | tr ' ' '\n' | sort -u | tr '\n' ' ')"
  for i in 1 2 3; do git pull -q --rebase origin main && git push -q origin HEAD:main && break; sleep 5; done
  echo "push_media: pushed$added"
else
  echo "push_media: nothing new"
fi
echo "IG_MEDIA_BASE=https://raw.githubusercontent.com/${REPO}/main/reels"
