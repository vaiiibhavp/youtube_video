"""Publish a local MP4 as an Instagram Reel through the Instagram Graph API
(Facebook Login for Business, resumable upload). No public video URL is needed.

Flow: create a REELS container (upload_type=resumable), upload the bytes to
rupload.facebook.com, poll the container until FINISHED, then media_publish.

Env:
  IG_USER_ID       Instagram professional account ID (not the @handle)
  IG_ACCESS_TOKEN  Page or System User token with instagram_basic,
                   instagram_content_publish, pages_read_engagement
  IG_API_VERSION   optional, default below
"""
import os
import time

import requests

API_VERSION = os.environ.get("IG_API_VERSION", "v23.0")
GRAPH = "https://graph.facebook.com"
RUPLOAD = "https://rupload.facebook.com/ig-api-upload"


class InstagramError(RuntimeError):
    pass


def _check(r):
    try:
        data = r.json()
    except ValueError:
        data = {"raw": r.text[:500]}
    if r.status_code >= 400 or (isinstance(data, dict) and "error" in data):
        raise InstagramError(f"{r.request.method} {r.url.split('?')[0]} -> {r.status_code}: {data}")
    return data


def publish_reel(video_path, caption, user_id=None, token=None, thumb_offset_ms=None,
                 session=None, poll_every=10, poll_timeout=600, log=print):
    user_id = user_id or os.environ["IG_USER_ID"]
    token = token or os.environ["IG_ACCESS_TOKEN"]
    s = session or requests.Session()
    size = os.path.getsize(video_path)

    params = {"media_type": "REELS", "upload_type": "resumable", "caption": caption, "access_token": token}
    if thumb_offset_ms is not None:
        params["thumb_offset"] = int(thumb_offset_ms)
    c = _check(s.post(f"{GRAPH}/{API_VERSION}/{user_id}/media", data=params, timeout=60))
    cid = c["id"]
    upload_uri = c.get("uri") or f"{RUPLOAD}/{API_VERSION}/{cid}"
    log(f"instagram: container {cid}, uploading {size} bytes")

    with open(video_path, "rb") as f:
        _check(s.post(upload_uri, data=f, timeout=600, headers={
            "Authorization": f"OAuth {token}", "offset": "0", "file_size": str(size)}))

    deadline = time.time() + poll_timeout
    while True:
        st = _check(s.get(f"{GRAPH}/{API_VERSION}/{cid}",
                          params={"fields": "status_code,status", "access_token": token}, timeout=60))
        code = st.get("status_code")
        log(f"instagram: container status {code}")
        if code == "FINISHED":
            break
        if code in ("ERROR", "EXPIRED"):
            raise InstagramError(f"container {cid} {code}: {st.get('status')}")
        if time.time() > deadline:
            raise InstagramError(f"container {cid} still {code} after {poll_timeout}s")
        time.sleep(poll_every)

    pub = _check(s.post(f"{GRAPH}/{API_VERSION}/{user_id}/media_publish",
                        data={"creation_id": cid, "access_token": token}, timeout=60))
    media_id = pub["id"]
    link = None
    try:
        link = _check(s.get(f"{GRAPH}/{API_VERSION}/{media_id}",
                            params={"fields": "permalink", "access_token": token}, timeout=60)).get("permalink")
    except InstagramError as e:  # published already; a missing permalink isn't fatal
        log(f"instagram: published, but permalink lookup failed: {e}")
    return {"id": media_id, "url": link}
