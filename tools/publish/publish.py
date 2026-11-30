"""Publish one finished reel to Instagram and/or X from reels/<name>/posts.json.

  python tools/publish/publish.py reels/<name> --check            # validate only, no network
  python tools/publish/publish.py reels/<name> --dry-run          # print what would be posted
  python tools/publish/publish.py reels/<name> --platforms instagram,x

Safe to re-run: results go to reels/<name>/posted.json, and a platform that's
already there is skipped (unless --force), so nothing is posted twice.

posts.json (written by the daily job, step 10 in CLAUDE.md):
{
  "instagram": {"caption": "...full caption incl. hashtags...", "thumb_offset_ms": 2500},
  "x": {"text": "main post, <= 280 weighted chars", "replies": ["Sources: https://...", "..."]}
}
"""
import argparse
import datetime as dt
import json
import os
import re
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)


def load(reel_dir):
    name = os.path.basename(os.path.normpath(reel_dir))
    video = os.path.join(reel_dir, f"{name}.mp4")
    with open(os.path.join(reel_dir, "posts.json"), encoding="utf-8") as f:
        posts = json.load(f)
    return name, video, posts


def validate(video, posts, platforms):
    from x_post import weighted_len
    errs, warns = [], []
    if not os.path.isfile(video):
        errs.append(f"video not found: {video}")
    elif os.path.getsize(video) > 300 * 1024 * 1024:
        errs.append("video over 300 MB")
    if "instagram" in platforms:
        ig = posts.get("instagram") or {}
        cap = ig.get("caption", "")
        if not cap.strip():
            errs.append("instagram.caption is empty")
        if len(cap) > 2200:
            errs.append(f"instagram.caption is {len(cap)} chars (max 2200)")
        tags = re.findall(r"(?<!\w)#\w+", cap)
        if len(tags) > 30:
            errs.append(f"instagram.caption has {len(tags)} hashtags (max 30)")
        elif len(tags) > 5:
            warns.append(f"instagram.caption has {len(tags)} hashtags; the brief says 3-5")
    if "x" in platforms:
        xp = posts.get("x") or {}
        for i, t in enumerate([xp.get("text", "")] + list(xp.get("replies", []))):
            label = "x.text" if i == 0 else f"x.replies[{i - 1}]"
            if not t.strip():
                errs.append(f"{label} is empty")
            elif weighted_len(t) > 280:
                errs.append(f"{label} is {weighted_len(t)} weighted chars (max 280)")
        if re.search(r"https?://", xp.get("text", "")):
            warns.append("x.text contains a link; links in the main post reduce reach (put sources in a reply)")
    return errs, warns


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("reel_dir")
    ap.add_argument("--platforms", default="instagram,x")
    ap.add_argument("--check", action="store_true", help="validate posts.json and the video, then stop")
    ap.add_argument("--dry-run", action="store_true", help="print what would be posted, call no API")
    ap.add_argument("--force", action="store_true", help="post again even if posted.json says it's done")
    a = ap.parse_args()

    platforms = [p.strip() for p in a.platforms.split(",") if p.strip()]
    unknown = set(platforms) - {"instagram", "x"}
    if unknown:
        sys.exit(f"unknown platform(s): {', '.join(sorted(unknown))}")
    name, video, posts = load(a.reel_dir)
    errs, warns = validate(video, posts, platforms)
    for w in warns:
        print("warning:", w)
    if errs:
        for e in errs:
            print("error:", e)
        sys.exit(1)
    print(f"{name}: posts.json OK for {', '.join(platforms)}")
    if a.check:
        return

    state_path = os.path.join(a.reel_dir, "posted.json")
    state = json.load(open(state_path, encoding="utf-8")) if os.path.exists(state_path) else {}
    todo = [p for p in platforms if a.force or p not in state]
    for p in platforms:
        if p not in todo:
            print(f"{p}: already posted ({state[p].get('url') or state[p].get('id')}), skipping")

    if a.dry_run:
        for p in todo:
            print(f"\n--- would post to {p} ---")
            if p == "instagram":
                print(posts["instagram"]["caption"])
            else:
                print(posts["x"]["text"])
                for r in posts["x"].get("replies", []):
                    print("  reply:", r)
        return

    failed = False
    for p in todo:
        try:
            if p == "instagram":
                from instagram import publish_reel
                ig = posts["instagram"]
                res = publish_reel(video, ig["caption"], thumb_offset_ms=ig.get("thumb_offset_ms"))
            else:
                from x_post import publish_thread
                xp = posts["x"]
                res = publish_thread(video, xp["text"], xp.get("replies", []), handle=os.environ.get("X_HANDLE"))
        except Exception as e:  # keep going so one platform's outage doesn't block the other
            print(f"{p}: FAILED: {e}")
            failed = True
            continue
        res["posted_at"] = dt.datetime.now(dt.timezone.utc).isoformat(timespec="seconds")
        state[p] = res
        with open(state_path, "w", encoding="utf-8") as f:
            json.dump(state, f, indent=2)
        print(f"{p}: posted {res.get('url') or res.get('id')}")
    if failed:
        sys.exit(1)


if __name__ == "__main__":
    main()
