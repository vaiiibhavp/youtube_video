# NOTES: 2026-12-30-one-api-whole-lobby

**Title idea:** "One hub fills your lobby. It also takes a cut." Casino game aggregation versus direct studio integrations: the plumbing (one API to a hub vs one connection per studio), four trade-offs (speed, upkeep, money, control + data), where it breaks (one hub carries the whole lobby) and the fix (use both, behind your own game layer).

**Market: n/a (tech explainer)**

**File:** `reels/2026-12-30-one-api-whole-lobby/2026-12-30-one-api-whole-lobby.mp4`, plus `contact-sheet.jpg`, `cover.png`, `cover-grid-3x4.png` and `POSTS.md`.

**Topic source:** a **topic-sheet day**. The last scheduled reel (27 Dec, Nebraska) was a news day; the 28 and 29 Dec reels were creator-requested and left the rotation unchanged (their notes say the next sheet day is row 12). **Please mark row 12 Done** ("The trade-offs in casino aggregation versus direct integrations"). The next sheet day is row 13 ("How to build a multi-brand, multi-jurisdiction platform"); the next scheduled run is a news day. It's dated 30 Dec because 8–29 Dec are taken (this run fired 18 Dec, 22:31 UTC).

**Style:** `templates/paper-cut` with the creator's Lottie host (`film/host.js`), as `CLAUDE.md` says (the default since 10 Dec). The scheduled-task prompt still says light-window; I followed CLAUDE.md as the source of truth, as the 14–29 Dec runs did. The 29 Dec reel's photoreal portrait host was a one-off creator request, so it isn't used here. The paper kit (strips, seals, stamps, step badges, captions, host lip-sync) is copied from the 26 Dec reel; the story and every scene are new. Following the topic-sheet rules, the reel is one architecture diagram that builds: a lobby grid fed by a HUB box from studios, then YOUR PLATFORM (lobby + wallet) → HUB → STUDIO A–D with launch/bet/win packets, which flips to four separate direct pipes ("API × 4"); four trade-off boxes (SPEED, UPKEEP, MONEY, DATA, step badges 1–4) that light one at a time; ten direct pipes with a version bump, an outage and a patch; stacked revenue-split bars (studio / hub / you vs studio / you); what each route passes on, down to round rows; the hub going DOWN and every lobby tile crossing out; direct pipes to three top studios plus the hub for the long tail; and a YOUR GAME LAYER box with hub and direct adapters where STUDIO B moves across while the lobby stays untouched. **No other characters:** studios, the hub and the platform are boxes; the player never appears.

**Setup:** `sh setup.sh` ran cleanly; nothing to fix.

## Script (~225 words, our own wording)
1. One hub fills your casino lobby. It also takes a cut of your game *revenue.*
2. Hub or direct? Four trade-offs, one place it breaks, and the *fix.*
3. First, the plumbing. An aggregator is one hub. Build its API once, and it routes game launches, bets and wins to many *studios.* Direct means one connection per *studio.*
4. Trade-off one. *Speed.* Through the hub, new studios arrive already connected, often certified for your market. Direct, every studio is its own build, contract and *certification.*
5. Trade-off two. *Upkeep.* Every direct connection keeps changing. New versions, outages, fixes. Ten studios means ten connections to keep *alive.*
6. Trade-off three. *Money.* The studio takes its revenue share either way. The aggregator adds its own margin on top. Going direct cuts out the *middleman.*
7. Trade-off four. Control and *data.* A hub passes on the features and data it chooses to support. Direct, you get the studio's own tools, down to each game *round.*
8. *(1 s pause: the turn)* Here's where it breaks. One hub carries your whole lobby. If it goes down, every game behind it goes down *too.*
9. The fix is both. Use the hub for breadth and the long tail. Go direct for the few studios that earn the *most.*
10. Then put your own game layer in front, so a studio can move from hub to direct without touching the *lobby.*
11. *(1 s pause: the verdict)* So one hub buys you speed. Going direct buys margin, control and *data.*
12. Building a lobby? Save this for your next provider review. Hub or direct, which do you run? Tell me *below.*
13. One hub. Your whole *lobby.*

Voice: **am_michael** at 1.0× (the creator's choice from 18 Dec), `TTS_LEAD=0.0`, `TTS_GAP=0.6` (shortened from 0.8 to keep the reel near 110 s), `TTS_TAIL=1.0`. SAY rule: "API" uses the inline phoneme override `[API](/ˈeɪ pˈiː ˈaɪ/)`.

**Voice check (asr.py "heard"):** the first take opened "One API can fill your casino lobby", which Whisper heard as "Wanna pee, I can fill…" ("One A P I" ran together), and "its A P I" as "it to PI". Fixes: the hook and loop now say "One hub" (also shorter: the first sentence now ends at 2.0 s), and "API" uses the phoneme override, heard correctly as "API". The promise was also cut from "In sixty seconds: aggregator versus direct…" (ended 12.1 s) to "Hub or direct? Four trade-offs, one place it breaks, and the fix." (ends 9.54 s). Final take: every line heard correctly ("trade-off two" comes back as "trade off to", a homophone).

### Hook check
- **Candidates:**
  1. *Hidden machine / counter-intuitive:* "One hub fills your casino lobby. It also takes a cut of your game revenue." ← **chosen**
  2. *Failure moment:* "If your aggregator goes down, how many games go dark?"
  3. *Direct "you":* "Your whole lobby runs through one API. Should it?"
- **Chosen:** #1. The first sentence is 6 words and ends at **2.0 s**; the hook line ends at 4.66 s. It opens a loop (is the speed worth the cut, and the dependency?), which the four trade-offs and the turn answer, and the verdict closes ("one hub buys you speed; direct buys margin, control and data").
- **Lines 1–2:** "One hub fills your casino lobby. It also takes a cut of your game revenue." / "Hub or direct? Four trade-offs, one place it breaks, and the fix." The promise ends at **9.54 s** (≤ 10 s). By then the viewer has seen the lobby fill from the hub, the red "hub" slice cut from the revenue bar with an "A CUT" stamp, then HUB vs DIRECT route cards, the four greyed "?" trade-off boxes popping in with step badges, a red dashed "WHERE IT BREAKS" box and a green "THE FIX" block.
- **Frame 0:** headline "ONE HUB FILLS YOUR LOBBY. / AND TAKES A CUT." over a YOUR LOBBY panel with the first tiles already in, a HUB box with a packet on its arrow and three studio boxes feeding it, and the green "game revenue" bar (labelled example). Tiles fly from the hub into the grid in the first second.

### Ending check
- **Verdict** (line 11, after a 1 s pause, 13 words): "So one hub buys you speed. Going direct buys margin, control and data." It calls back to the hook's "one hub", answers the trade-off the hook opened, and adds no new facts or jargon. On screen a balance scale rocks between a ONE HUB card (SPEED) and a DIRECT card whose "margin / control / data" chips pop in on the words; route packets keep moving.
- **CTA** (line 12, 19 words): the action is "Save this for your next provider review" (for people who build or run platforms, per the topic-sheet rule). The ask is "Hub or direct, which do you run? Tell me below." On screen, a "YOUR NEXT PROVIDER REVIEW" checklist (time to launch a studio, upkeep per connection, all-in revenue share, data + tools you get, what if the hub goes down?), a yellow "SAVE THIS" chip with a bookmark, a "HUB OR DIRECT?" chip and the 18+ line. The host shows "?" on "Hub or direct?", "Building a lobby?" and "Hub or direct, which…?".
- **Loop line** (line 13, 5 words): "One hub. Your whole lobby." It flows back into "One hub fills your casino lobby."
- **End card:** a red "ONE HUB / YOUR WHOLE LOBBY" seal, a row of blinking lobby tiles and "Follow for one of these every day", on terracotta.

## Sources
See `projects/2026-12-30-one-api-whole-lobby/FACTS.md`. It's a mechanism explainer, checked against an aggregator operator API doc (game launch URL + operator wallet API for bets and wins), SOFTSWISS (product page + knowledge base), iGaming Business (Alea aggregator report, slots aggregator roundtable, reporting piece), CasinoBeats (ESA Gaming), Track360 and Gigwise, with exact quotes. Each step has at least two independent references. There are no sourced figures; every value on screen is labelled "example".

## Claims to double-check before posting
- None are factual claims about a company, market or event. "Often certified for your market" is hedged and matches iGB/Alea ("aggregators' infrastructure, including API, compliance and certification") and SOFTSWISS.
- "The aggregator adds its own margin on top" of the studio's revenue share: stated by Track360 and Gigwise; CasinoBeats/ESA Gaming: direct "cuts out the middleman". No fee rate is given (published rates conflict).
- "Your own game layer in front" is engineering design advice, not a sourced claim.
- STUDIO A–D / 1–10 / TOP STUDIO A–C are generic placeholders.

## Review
- **Stills review (one pass, before the full render):** the hook's "A CUT" stamp overlapped the "studios" label, so it moved below the revenue bar; in the plumbing scene the faded hub and its "API × 1" chip cluttered the direct pipes, so they now fade almost fully when "Direct" is spoken; the verdict's balance pans floated under the beam, so they now hang from it on strings.
- **Render:** the first `build.sh` run was stopped at the session's 30-minute background-command limit while rendering frames (no code problem); I re-ran it with a longer limit and it finished cleanly.
- **Checks:** 110.4 s (1080×1920, 30 fps), last word at 109.1 s (tail 1.3 s); loudness −15.4 LUFS integrated; no black frames (`blackdetect d=0.1 pix_th=0.1`); Whisper (small.en) hears 264 words on the final mix and 264 on the voice alone.
- **Contact sheet:** reviewed. Its 36 s tile lands on the 0.3 s entrance of the upkeep scene, so it looks faint; the scene itself is full (checked in stills at 44 s). Panels that wait for their spoken word (the DIRECT side in speed, money and data) sit at half opacity from the scene start, so no stage is empty.
- **Cover:** `cover.png` and `cover-grid-3x4.png` reviewed: the hook "ONE HUB / FILLS YOUR / LOBBY. / TAKES A CUT" sits inside the 3:4 crop and is readable at 120 px wide.
- **Publish dry runs:** the IG/YT secrets aren't set in this build session, so both dry runs stop at the secrets check. The Instagram caption (line 1: 122 characters) and the YouTube title (58 characters) and description (no `<` or `>`) parse with the publish scripts' own rules; the real dry run happens in the Actions workflow before it posts.
