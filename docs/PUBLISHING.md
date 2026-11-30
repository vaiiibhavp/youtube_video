# Posting reels to Instagram and X

The daily job never posts anything. It renders the reel and writes `reels/<name>/posts.json` (the ready-to-post wording). The GitHub Action `.github/workflows/publish-reel.yml` does the posting, using keys stored as GitHub secrets. The daily job never sees those keys.

```
daily job ──► reels/<name>/<name>.mp4 + posts.json ──► main
                                                          │
                     Actions → "Publish reel" (manual, or automatic + optional approval)
                                                          │
                              Instagram Reel  +  X post with sources reply
                                                          │
                              reels/<name>/posted.json (links) committed back
```

`posted.json` records what went out, so a re-run never posts the same reel twice. Pass `force` to override that.

## 1. Instagram (one-time, about 30 min)
You'll need an Instagram **professional** account (Business or Creator) connected to a **Facebook Page**.

1. Go to https://developers.facebook.com → **My Apps → Create app**, and choose type **Business**. Add the **Instagram** product, set up with **Facebook Login for Business**. The uploader uses Meta's resumable upload, which works only with Facebook Login.
2. Go to **Meta Business Suite → Settings → Users → System users** and add a system user with the Admin role. Then:
   - **Assign assets**: your app, your Facebook Page and your Instagram account.
   - **Generate token**: pick your app, set expiry to **Never**, and tick `instagram_basic`, `instagram_content_publish`, `pages_read_engagement` and `pages_show_list`.
   This token is `IG_ACCESS_TOKEN`. A never-expiring system-user token is the robust choice for automation, because ordinary user tokens die after 60 days.
3. Find the Instagram account ID. In **Graph API Explorer**, with that token, run:
   `GET /me/accounts?fields=name,instagram_business_account`
   The `instagram_business_account.id` value is `IG_USER_ID`. It's a long number, not your @handle.
4. While the app stays in **Development** mode and only posts to an account you admin, Meta normally doesn't require App Review. If the API refuses with a permissions error, check the app's permissions page.

Limits: Meta allows up to 100 API-published posts per account per rolling 24 hours, far above one reel a day. Videos must be MP4/H.264 with AAC audio. The reels already are.

## 2. X (one-time, about 15 min)
1. Go to https://developer.x.com, open the developer portal and create a **Project and App**. Check that your plan includes **posting and media upload**. X changes its tiers often; the free tier has had low write limits.
2. Open the app's **User authentication settings** and set **App permissions** to **Read and write**.
3. Under **Keys and tokens**, collect:
   - the **API Key and Secret**, which become `X_API_KEY` and `X_API_SECRET`
   - the **Access Token and Secret**, which become `X_ACCESS_TOKEN` and `X_ACCESS_SECRET`
   Generate the access token *after* switching to Read and write. If it was made earlier, regenerate it, or posting fails with 403.

## 3. GitHub (one-time, about 5 min)
1. Go to the repo's **Settings → Environments → New environment** and name it `social`.
   - Under **Deployment branches**, choose **Selected branches** and add `main`.
   - Optional: **Required reviewers**, add yourself. Each automatic run then waits for your **Approve** click, and GitHub notifies you by email and in the mobile app. On private repos this option depends on your GitHub plan; if you don't see it, use manual mode.
2. In that `social` environment, add these **Environment secrets**: `IG_USER_ID`, `IG_ACCESS_TOKEN`, `X_API_KEY`, `X_API_SECRET`, `X_ACCESS_TOKEN` and `X_ACCESS_SECRET`.
3. Optional **variables** (Settings → Secrets and variables → Actions → Variables):
   - `X_HANDLE`: your X username without @, used for clean links in `posted.json`.
   - `IG_API_VERSION`: defaults to `v23.0`. Bump it when Meta retires that version.
   - `AUTO_PUBLISH`: set to `true` to post automatically when a reel lands on `main`. Leave it unset for manual mode.

## 4. First test
Actions → **Publish reel** → **Run workflow**:
- **reel:** `2026-11-28-igaming-deposit-journey` (or any reel that has a `posts.json`)
- **platforms:** `x` first, then `instagram`

Check the posts, then the new `reels/<name>/posted.json`. To try the wording without posting, run this locally (it calls no API):

```
python3 tools/publish/publish.py reels/<name> --check      # validate lengths, hashtags, video
python3 tools/publish/publish.py reels/<name> --dry-run    # print exactly what would go out
```

## Daily use
- **Manual mode (default):** after the daily run, watch the video in the repo, then **Run workflow** with the reel name. On a phone, the GitHub mobile app can run workflows.
- **Automatic mode** (`AUTO_PUBLISH=true`): the run starts as soon as the daily job pushes. With a required reviewer it waits for your Approve; without one it posts immediately. Use that only once you trust the daily output.

## If something fails
- The run log shows which call failed, with the API's error message. A failed platform doesn't block the other.
- Re-running is safe: platforms already in `posted.json` are skipped.
- **Instagram `ERROR` / `EXPIRED` container:** usually a video-format or permissions problem. A container must be published within 24 h.
- **X `403`:** usually the access token predates Read-and-write permission, or your plan doesn't allow media posts.
- **Deleting a post:** do it by hand in the app. Remove that platform's entry from `posted.json` only if you want to post it again.
