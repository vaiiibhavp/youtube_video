# NOTES — 2026-12-05-cftc-sports-contracts

**Title idea:** "Injury bets? Likely no." The US CFTC's new rule on sports prediction markets, in 90 seconds.

**File:** `reels/2026-12-05-cftc-sports-contracts/2026-12-05-cftc-sports-contracts.mp4`. It is 1080×1920 at 30 fps and 88.0 s long. The last word ends at 86.8 s, so the tail is 1.2 s. Integrated loudness is −15.5 LUFS, and `blackdetect` found no black frames. Whisper (small.en) recovered 207 words from the final mix; on the voice alone it matched 195 of the script's words. The contact sheet is `contact-sheet.jpg`, and the cover is `cover.png` + `cover-grid-3x4.png`. The post copy is in `POSTS.md`.

**Topic source:** a **news day**. 4 Dec was a topic-sheet day (row 4), so 5 Dec is news. The story is the US Commodity Futures Trading Commission's final rule on event contracts involving "enumerated activities", approved on **Friday 4 December 2026** (CFTC release 9334-26). It's within 24 hours, it's iGaming-adjacent (sports prediction markets vs state gambling law), it's confirmed by the CFTC release and rule text plus Reuters, CNBC and Decrypt, and it isn't covered in `reels/`. A candidate I considered and dropped: DoorDash's breach disclosure (3 Dec), which was a weaker fit for the channel and had no confirmed affected-user count. The sheet wasn't touched; see "Needs your attention".

## Script (about 205 words, our own wording)
1. Five kinds of sports bet are now on a US regulator's *likely no* list. Betting on a player's injury is one.
2. On December 4, the US CFTC approved a final rule on *event contracts:* yes-or-no trades on prediction markets like Kalshi.
3. Congress flagged five *activities:* terrorism, assassination, war, gaming, and anything unlawful.
4. The rule counts sports as *gaming.* So a sports contract can be reviewed, and blocked if it's against the public interest.
5. *(1 s pause: the turn)* But most won't be. Final scores, wins and season stats are *unlikely* to be blocked, if the platform polices manipulation.
6. The likely no list: player *injuries,* referee calls, single moments in a game, fights, and youth sports.
7. Why? Money on an injury could reward *harm.* One-off moments are easier to rig. And youth sports involve *minors.*
8. Kalshi's lawyer called the rule a *game changer* in its fight with states. California sued Kalshi two days earlier.
9. The casino industry's trade group *objected.* The rule takes effect 60 days after it's published.
10. *(1 s pause: the verdict)* So five sports bets face a likely *no.* Who regulates the rest is still in court.
11. Using a prediction app? Read exactly what a contract *settles on,* and check your state's rules.
12. Five kinds of bet. *One likely no.*

The voice is Kokoro am_fenrir at 0.95×. The SAY rules cover CFTC ("C.F.T.C."), US ("U.S."), Kalshi ("Kahl-shee", so it's said KAL-shee), "December fourth", "sixty", "yes or no" and "One off".

**Voice check:** Whisper matched 195 script words on the voice alone. It writes the brand as "Khalshi" or "call Xi" because it doesn't know the name, but the sound is KAL-shee. "Kalshee" was tried and was heard as "Kaoshi", so I reverted to it. The first verdict draft, "Five bet types…", was heard as "5 -bit types", so I reworded it to "So five sports bets…" and it was then heard cleanly.

### Ending check
- **Verdict:** "So five sports bets face a likely no. Who regulates the rest is still in court." It has 16 words, calls back to the hook's "five… likely no" list, and says what's still open for the viewer (whether the CFTC or states rule the rest). It's hedged ("likely") as in the rule. ✓
- **Action:** "Using a prediction app? Read exactly what a contract settles on, and check your state's rules." It's one concrete step for everyday users, not engineers. ✓
- **Loop line:** "Five kinds of bet. One likely no." It has 7 words and echoes the hook, so the replay flows into "Five kinds of sports bet…". ✓
- **No new facts or numbers** in the ending, no unexplained jargon ("settles on" is shown on screen as "Settles on: official final score · example"), no unhedged claims about named companies, no "thanks for watching", and no voiced follow. ✓
- **Picture:** the verdict card stays live (rocking scales, the five red pips pop in), and the end card shows the takeaway plus "Follow for one of these every day" on screen only. `TTS_TAIL=1.0` (as on 4 Dec) keeps the tail under 1.5 s. ✓

## Sources (details and quotes in `projects/2026-12-05-cftc-sports-contracts/FACTS.md`)
- CFTC press release 9334-26 (4 Dec 2026): https://www.cftc.gov/PressRoom/PressReleases/9334-26
- Final rule text (510-page PDF): https://www.cftc.gov/media/15111/FinalRule_PredictionMarketsPublicIntDeterm120326/download
- Reuters via Investing.com (4 Dec 2026)
- CNBC (4 Dec 2026), which discloses a commercial relationship with Kalshi
- Decrypt (4 Dec 2026)
- The Block (2 Dec 2026), on California's lawsuit

## Claims to double-check
- **"Five kinds"**: the rule text names player injury, officiating outcome, discrete actions and physical altercation contracts, plus pre-collegiate sports, as likely contrary to the public interest. Decrypt counts the same five. The rule frames these as "likely", not banned, and the script and post copy say "likely" throughout.
- **"Sports count as gaming"**: this is the rule's definition, which captures professional sports as games. Legal commentators may frame it differently.
- **Effective date**: 60 days after Federal Register publication, which hadn't happened when this was checked (5 Dec), so no calendar date is given.
- **Dropped**: the 90-day review timeline and the 10/15/30-day steps (rule text and trade press only), plus California's penalty figures.

## Style
I used **Light Window** (`templates/light-window`), the default look with no presenter. A rules story works well as UI cards: a "likely no" list, a yes/no contract ticket (labelled example), a five-tile grid of enumerated activities, a review-gate flow diagram, a green "unlikely to be blocked" list, stamped red rows, reason cards, a Kalshi-vs-states tug of war, a 60-day timeline, live scales for the verdict and a contract-rules card for the action. The film code reuses the 4 Dec project's drawing kit (panels, stamps, chips, SRCX) with all new scenes. The channel badge reads "Inside iGaming Tech", and no brand logos are drawn.

- **Setup:** `sh setup.sh` completed cleanly with no fixes needed.
- **Stills review (one pass):** I removed duplicate person icons behind the Sports/Gaming nodes, changed "bans insider trading" to "enforces trading bans" to match the rule's "trading prohibitions", moved the SUED stamp off its date line, moved "days" off the 60-day timeline, faded the magnifier off the "Official final score" answer, renamed the verdict headline "Five bets: likely no.", enlarged the end-card chips to 26 px, and brought content in earlier on scenes 3, 4 and 7, which had opened on near-empty cards.
- **Contact-sheet fix (after the first full render):** scene 2 sat on an empty grid for about 2 s before "terrorism", and the lower halves of scenes 7 and 8 were empty for about 1.5 s. The five activity tiles now enter dimmed at the scene start and light up as each is spoken, and the tug-of-war and the 60-day timeline enter at the scene start. The reel was then rebuilt with `build.sh`.

## Needs your attention
- **Topic sheet:** not touched (news day). This session can't write to Google Sheets. Rows 1–4 still need **Done** plus video links. The next sheet day (6 Dec) should take row 5 ("Building responsible gambling controls into the platform").
- **CNBC disclosure:** CNBC has a commercial relationship with Kalshi. Every CNBC claim used here is also in Reuters or the CFTC's own text.
- **Publish dry runs:** both stopped before checking anything because the secrets aren't set in this build environment. Instagram said "IG_USER_ID and IG_ACCESS_TOKEN must be set" and YouTube said "YT_CLIENT_ID, YT_CLIENT_SECRET and YT_REFRESH_TOKEN must be set". The captions and tokens weren't validated here. The 11:00 publish task runs its own dry run before posting.

## Published
- YouTube: https://www.youtube.com/shorts/AdAMwaktkVE (uploaded 5 Dec 2026, 17:21 UTC; thumbnail set). It stays private until the Google Cloud project passes YouTube's API audit.
- Instagram: https://www.instagram.com/reel/Dgk16wioU0T/ (posted 5 Dec 2026, 17:43 UTC, with cover). The resumable upload was rejected for the Facebook-login token, so the video was fetched from the public media repo: https://raw.githubusercontent.com/vaiiibhavp/Video/main/reels/2026-12-05-cftc-sports-contracts/2026-12-05-cftc-sports-contracts.mp4
