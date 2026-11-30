"""Post a video (plus optional replies) to X with the v2 API.

Upload: chunked v2 media upload (initialize -> append -> finalize -> status).
Post:   POST /2/tweets with media.media_ids; replies use reply.in_reply_to_tweet_id.

Auth (OAuth 1.0a user context; the keys don't expire, which suits CI):
  X_API_KEY, X_API_SECRET              app consumer key/secret
  X_ACCESS_TOKEN, X_ACCESS_SECRET      access token/secret of the posting account
                                       (generate with Read and Write permission)
"""
import os
import re
import time


API = "https://api.x.com/2"
CHUNK = 4 * 1024 * 1024  # docs: keep segments <= 5 MB


class XError(RuntimeError):
    pass


def weighted_len(text):
    """Approximate X's weighted length: URLs count 23, most CJK/emoji count 2."""
    text = re.sub(r"https?://\S+", "x" * 23, text)
    n = 0
    for ch in text:
        o = ord(ch)
        light = o <= 0x10FF or 0x2000 <= o <= 0x200D or 0x2010 <= o <= 0x201F or 0x2032 <= o <= 0x2037
        n += 1 if light else 2
    return n


def _requests():
    import requests
    return requests


def _auth():
    from requests_oauthlib import OAuth1
    return OAuth1(os.environ["X_API_KEY"], os.environ["X_API_SECRET"],
                  os.environ["X_ACCESS_TOKEN"], os.environ["X_ACCESS_SECRET"])


def _check(r):
    try:
        data = r.json() if r.content else {}
    except ValueError:
        data = {"raw": r.text[:500]}
    if r.status_code >= 400 or (isinstance(data, dict) and data.get("errors") and not data.get("data")):
        raise XError(f"{r.request.method} {r.url.split('?')[0]} -> {r.status_code}: {data}")
    return data


def upload_video(path, session=None, auth=None, log=print, poll_timeout=600):
    s, auth = session or _requests().Session(), auth or _auth()
    size = os.path.getsize(path)
    init = _check(s.post(f"{API}/media/upload/initialize", auth=auth, timeout=60, json={
        "media_type": "video/mp4", "total_bytes": size, "media_category": "tweet_video"}))
    mid = init["data"]["id"]
    log(f"x: media {mid}, uploading {size} bytes")
    with open(path, "rb") as f:
        i = 0
        while True:
            chunk = f.read(CHUNK)
            if not chunk:
                break
            _check(s.post(f"{API}/media/upload/{mid}/append", auth=auth, timeout=300,
                          data={"segment_index": str(i)},
                          files={"media": ("chunk.mp4", chunk, "application/octet-stream")}))
            i += 1
    fin = _check(s.post(f"{API}/media/upload/{mid}/finalize", auth=auth, timeout=60))
    info = (fin.get("data") or {}).get("processing_info")
    deadline = time.time() + poll_timeout
    while info and info.get("state") not in ("succeeded",):
        if info.get("state") == "failed":
            raise XError(f"media {mid} processing failed: {info}")
        if time.time() > deadline:
            raise XError(f"media {mid} still {info.get('state')} after {poll_timeout}s")
        time.sleep(max(1, int(info.get("check_after_secs", 5))))
        st = _check(s.get(f"{API}/media/upload", auth=auth, timeout=60,
                          params={"command": "STATUS", "media_id": mid}))
        info = (st.get("data") or {}).get("processing_info")
        log(f"x: processing {info and info.get('state')}")
    return mid


def post(text, media_id=None, reply_to=None, session=None, auth=None):
    s, auth = session or _requests().Session(), auth or _auth()
    body = {"text": text}
    if media_id:
        body["media"] = {"media_ids": [str(media_id)]}
    if reply_to:
        body["reply"] = {"in_reply_to_tweet_id": str(reply_to)}
    return _check(s.post(f"{API}/tweets", auth=auth, json=body, timeout=60))["data"]["id"]


def publish_thread(video_path, text, replies=(), session=None, auth=None, log=print, handle=None):
    s, auth = session or _requests().Session(), auth or _auth()
    mid = upload_video(video_path, session=s, auth=auth, log=log)
    first = post(text, media_id=mid, session=s, auth=auth)
    log(f"x: posted {first}")
    ids, prev = [first], first
    for r in replies:
        prev = post(r, reply_to=prev, session=s, auth=auth)
        ids.append(prev)
    url = f"https://x.com/{handle or 'i'}/status/{first}" if handle else f"https://x.com/i/status/{first}"
    return {"id": first, "reply_ids": ids[1:], "url": url}
