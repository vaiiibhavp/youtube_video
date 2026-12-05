#!/bin/sh
# One command to publish every reel marked ready, for any scheduler (cron, launchd, Task Scheduler via WSL, a Claude schedule).
#   sh publish.sh            # pull main, post ready reels to Instagram + YouTube, commit + push the PUBLISHED-*.json records
#   sh publish.sh --dry-run  # same checks, posts nothing
# Keys: put them in .env.publish next to this file (copy .env.publish.example; it is git-ignored and never committed),
# or set them as environment variables (GitHub Actions secrets, cloud environment secrets).
# Example crontab line (11:00 every day, local time):
#   0 11 * * * cd /path/to/youtube_video && sh publish.sh >> publish.log 2>&1
set -e
ROOT="$(cd "$(dirname "$0")" && pwd)"; cd "$ROOT"
if [ -f .env.publish ]; then set -a; . ./.env.publish; set +a; fi
command -v node >/dev/null || { echo "publish.sh: node (v22+) is required"; exit 1; }
git pull -q --rebase --autostash origin main
MODE="--publish"; [ "$1" = "--dry-run" ] && MODE=""
# Instagram via the public media repo (needed for Facebook-login "EAA" tokens): set MEDIA_REPO_TOKEN or MEDIA_PUSH=1
if [ -n "$MEDIA_REPO_TOKEN" ] || [ "$MEDIA_PUSH" = 1 ]; then
  if [ -n "$MODE" ]; then export "$(sh tools/push_media.sh | tail -1)"; else export IG_MEDIA_BASE="https://raw.githubusercontent.com/${MEDIA_REPO:-vaiiibhavp/Video}/main/reels"; fi
fi
set +e
sh tools/publish_ready.sh $MODE
STATUS=$?
set -e
git add reels/*/PUBLISHED-*.json 2>/dev/null || true
if ! git diff --cached --quiet; then
  names=$(git diff --cached --name-only | cut -d/ -f2 | sort -u | tr '\n' ' ')
  git commit -q -m "published: ${names% }"
  for i in 1 2 3; do git pull -q --rebase --autostash origin main && git push -q origin HEAD:main && break; sleep 5; done
  echo "publish.sh: recorded ${names% }"
fi
exit $STATUS
