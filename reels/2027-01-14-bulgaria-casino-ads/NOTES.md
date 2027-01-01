# NOTES: 2027-01-14-bulgaria-casino-ads

**Title idea:** "Bulgaria banned most casino ads. But it can't reach Facebook." What's gone, what still gets through, and why the feed is the hard part.

**Market: Europe (Bulgaria)**. The previous news reels were US (Coinbase), Global (online poker) and Chile. Not UK-anchored.

**File:** `reels/2027-01-14-bulgaria-casino-ads/2027-01-14-bulgaria-casino-ads.mp4`, plus `contact-sheet.jpg`, `cover.png`, `cover-grid-3x4.png` and `POSTS.md`.

**Topic source:** this was due to be a topic-sheet day, but **all 18 sheet topics have been used**, so it's a news story. **The sheet needs new topics**; until then every run will be news. No new row to mark Done today, but all 18 rows still say "Not done" in the sheet and can be marked Done. The ban took effect on 1 Jan 2027, and the Meta story was reported on 29-30 Dec. This reel is dated 14 Jan 2027 because the dates up to 13 Jan are taken (this run fired 1 Jan, 22:31 UTC = 2 Jan in the schedule's time zone).

**Passed over:** Google's Gemini code theft (29 Dec, older than 48 hours, and US again), China's cross-border gambling rules (in force 1 Jan, details mostly from trade sites), Buenos Aires province's law (already covered on 18 Dec).

**Style:** `templates/paper-cut` v2, no character. The scheduled prompt still says light-window; CLAUDE.md is the source of truth, as on earlier runs. New props: made-up casino ad, billboard, bus, scrolling feed phone, team shirt, letters, agency building.

**Setup:** `sh setup.sh` ran cleanly. The v2 kit was carried over from the 13 Jan project. The camera push-in is now anchored higher, so panels no longer slide under the headline. Frames were rendered in 4 frame-aligned parts with `CPU_RASTER=1`, then joined with the same colour and loudness settings as `build.sh`.

**Music:** synthesised score in `tools/mix.py`, D minor at 90 BPM, bed -30.1 dBFS RMS after ducking (~8 dB under the voice). Brisk checklist walk through the ban, lighter F-major steps on the three exceptions, low and patient on the unanswered letters, a lift on Google and the proposal, one resolving chord on the end card. 0.5 s fade-in; 0.7 s silence before the turn and the verdict.

## Script (our own wording)
1. Bulgaria banned most casino *ads.* But it can't reach *Facebook.*
2. Here's what's *gone,* what still gets *through,* and why your feed is the hard *part.*
3. The new law started on January *first.* It lists fourteen *channels.* TV. *Websites.* Billboards. Even *buses.* And social *media.*
4. Bonus offers by *text* are out. Influencer *posts* are out. A casino that breaks the rule faces 75 to 150 thousand *euros.* *Double,* if it does it again.
5. Casinos have until the end of *February* to clean *up.*
6. But there are *exceptions.* First, team *shirts.* Clubs can still wear a casino *sponsor.* Just not on kids' *kit.*
7. Second, licensed *affiliates.* Those are sites paid to send *players.* They can name a *casino,* but they can't push a *bonus.*
8. Third, the casino's own *building.* Signs can cover a fifth of the *front.* No *screens.* No moving *pictures.*
9. *(1 s pause: the turn)* Now, the hard *part.* The tax agency polices this *law.* Bulgaria's finance minister says it has written to Meta, again and *again,* about illegal gambling *ads.* Meta owns Facebook and *Instagram.* Still no *contact.*
10. Google is *different.* It was sent 432 orders and decisions against illegal gambling *sites.* So that line *works.*
11. So Bulgaria wants Europe to change the *rules.* Platforms would check which country your phone is *in.* If casino ads are banned *there,* the ad never *shows.* For now, it's only a *request.*
12. *(1 s pause: the verdict)* So the billboards come *down.* Your feed depends on who picks *up.*
13. Still see a casino ad in your *feed?* *Report* it in the app. Which would you ban *next,* shirts, or *affiliates?* Tell me *below.*
14. Ads banned. Letters sent. Still no *answer.*

Voice: **am_michael** at 1.05x, gap 0.5 s, tail 1.0 s. SAY rules: "75 to 150 thousand", "432" and "TV" spelled out. Line 4 was rewritten because "Banned too. So are…" was heard as "Ban 2. So our…". The hook was shortened from "just banned nearly every casino ad" so it ends inside 2 s.

**Voice check (asr.py "heard"):** every line heard correctly (Whisper spells Meta "Mehta"; the sound is right).

### Hook check
- **Candidates:**
  1. *Curiosity gap:* "Bulgaria banned most casino ads. But it can't reach Facebook." <- **chosen**
  2. *Shock number:* "One casino ad can now cost 150,000 euros."
  3. *Sharp question:* "Casino ads are banned here. So why are they still in your feed?"
- **Chosen:** #1. First sentence 5 words, ends at **1.96 s**; the whole hook is 10 words and ends at **3.5 s**.
- **Lines 1-2:** "Bulgaria banned most casino ads. But it can't reach Facebook." / "Here's what's gone, what still gets through, and why your feed is the hard part." The promise ends at **8.5 s**.
- **Frame 0:** headline "CASINO ADS: BANNED. / FACEBOOK: NO ANSWER.", a casino billboard stamped BANNED, and letters already flying from Bulgaria to a Facebook feed that still shows casino ads.

### Ending check
- **Verdict** (12 words): "So the billboards come down. Your feed depends on who picks up." Answers the hook, no new facts.
- **CTA** (22 words): report the ad in the app, plus "Which would you ban next, shirts, or affiliates? Tell me below." On screen: a REPORT IT chip and SHIRTS / AFFILIATES chips.
- **Loop line** (7 words): "Ads banned. Letters sent. Still no answer."
- **End card:** a "NO ANSWER / FROM FACEBOOK" seal and "Follow for one of these every day".

## Sources
See `projects/2027-01-14-bulgaria-casino-ads/FACTS.md`. State Gazette 115/2026 (the law itself), 24 Chasa, Investor.bg, NewsPoint.bg, BG VOICE, MKTG.bg, Fakti.bg, AGIB.bg, iGaming Times, Gambling Industry News.

## Claims to double-check
- **"Can't reach Facebook" / "no contact"** is the finance minister's account, in a reply to parliament. No reply from Meta was found. An MP suggests the agency never registered with Meta; the minister disputes that such a registration exists. If Meta has answered since 30 Dec, the hook is out of date.
- **"Banned most casino ads":** a 2024 law had already banned some channels. The new one is much wider and names social media and influencers.
- **The letters to Meta are about illegal (unlicensed) gambling ads,** not every casino ad.
- **432** = 212 court orders + 220 agency decisions. The reel doesn't say Google acted on all of them.
- **Three of six exceptions** are shown. Buses are our example of "vehicles".

## Review
- **Stills, two passes** (40 frames, then 24 and 4 spot checks). Fixes: a BANNED stamp hiding the ad, an "inbox" number that looked like a real count, crossed-out sites that implied Google had acted, panels sliding under the headline, an idle penalty card, commission coins going to the players instead of the affiliate, and a near-empty letters board.
- **Render:** rendered twice; the second time because the first sentence of the hook ran to 2.7 s. Final: **112.7 s** (about 1.2 s after the last word); **-15.4 LUFS**; **no black frames**; no still stretch over 1 s; 3,380 frames. Whisper recovers **266 words** on the final mix and 266 on the voice alone.
- **Contact sheet and cover:** reviewed. The hook is inside the 3:4 crop and reads at 120 px wide.
- **Publish dry runs:** the Instagram and YouTube secrets aren't set in this session, so nothing could be checked against the accounts. **The publish workflow's secrets were also empty in its 1 Jan runs, so the 11:07 IST run will skip this reel unless they are added** (Settings -> Secrets and variables -> Actions).
