# NOTES — 2026-12-11-spain-fines-kalshi

**Title idea:** "€5 million. Was it a bet?" Spain's gambling regulator fines the prediction market Kalshi €5m and bars it for four years, in about 83 seconds.

**File:** `reels/2026-12-11-spain-fines-kalshi/2026-12-11-spain-fines-kalshi.mp4`. It is 1080×1920 at 30 fps and 82.7 s long. The last word ends at 81.4 s, so the tail is 1.3 s. Integrated loudness is −15.6 LUFS, and `blackdetect` found no black frames. Whisper (small.en) recovered 183 words from the final mix and 178 from the voice alone. The contact sheet is `contact-sheet.jpg`, and the cover is `cover.png` + `cover-grid-3x4.png`. The post copy is in `POSTS.md`.

**Topic source:** a **news day**. The last scheduled reel (dated 10 Dec, built 6 Dec) was a topic-sheet day (row 6), so today is news. The story: the DGOJ published 17 final sanctions on 4 Dec 2026, reported 4–7 Dec (iGB, CasinoBeats, Sector del Juego, Gaming.net, Jamma). It hasn't been covered in `reels/` before. The 5 Dec CFTC reel was about US sports contracts, a different angle. **No topic-sheet row to mark Done today.** The next sheet day should take **row 7** ("How to integrate a new game provider without creating operational debt"). The reel is dated 11 Dec because 6–10 Dec are taken. The publish workflow still picks it up tomorrow (8 Dec), because the date is inside its window.

**Style note:** the scheduled prompt says `templates/light-window`, but CLAUDE.md (the source of truth it points to) makes `templates/night-glow` the creator's default from 6 Dec, and the recent reels use it. I used night-glow. The kit (drawing helpers) is reused from the 10 Dec reel; the scenes, cues and sound events are new.

**Setup:** `sh setup.sh` ran clean, with no fixes needed. One aside: `faster_whisper` can't open .mp4/.wav paths directly in this venv (a PyAV `metadata_errors` argument mismatch), so for the final-mix Whisper check I decoded the audio with ffmpeg and passed it in as an array. `asr.py` in the build is unaffected.

## Script (186 words, our own wording)
1. *€5 million.* A four-year ban. Spain just hit Kalshi with both.
2. On December 4, Spain's gambling regulator published 17 final sanctions worth over *€47 million.*
3. Kalshi is a prediction market. You buy yes-or-no *contracts* on real events, like who wins a game.
4. So Spain asked one question. Is that *gambling?*
5. Inspectors gathered evidence in March. The case opened in April. Kalshi filed no *response.*
6. *(1 s pause: the turn)* Spain's answer: yes. Gambling without a Spanish *licence.*
7. Ten of the 17 cases were unlicensed gambling. Those alone came to *€45.75 million.*
8. Licensed brands were fined too, about €1.56 million, for advertising and player-protection *failures.*
9. Kalshi must stop in Spain immediately, and can't get a licence for four *years.*
10. It can still appeal. And rival Polymarket isn't on this final *list.*
11. *(1 s pause: the verdict)* So in Spain, a prediction contract counts as a *bet.* No licence cost Kalshi €5 million.
12. Betting on an app? Check it's licensed where you live, and *send* this to a friend who trades predictions.
13. €5 million. Was it a *bet?*

The voice is Kokoro am_fenrir at 0.95×. SAY rules: euro amounts in words, "December fourth", "seventeen", "Kahl-shee" for Kalshi, "Polly-market".

**Voice check (asr.py "heard" lines):** two regenerations.
- "Kal-shee" was heard as "Kaoshi", which loses the L. I tested four spellings, and "Kahl-shee" was heard as "call she", which is the right KAL-shee sound. Whisper now writes it as "Call She", "Kalshe" or "Kalshi".
- The hook's first sentence ("€5 million and a four-year ban.") ended at 2.7 s, so I split it into "€5 million. A four-year ban."
- Every number is heard correctly (5 million, 4th, 17, 47 million, 45.75 million, 1.56 million).

### Hook check
- **Candidates:**
  1. *Shock number:* "€5 million. A four-year ban. Spain just hit Kalshi with both." ← **chosen**
  2. *Sharp question:* "Is a yes-or-no bet on a game a trade? Spain says no."
  3. *Direct "you" stake:* "Your prediction app might be illegal gambling in Spain."
- **Chosen:** #1. The first spoken sentence is "€5 million." (2 words, spoken as "five million euros"). It starts at 0.6 s and ends by about 1.9 s, and the full hook line ends at about 4.8 s. It opens the loop "why?", which the turn answers ("Gambling without a Spanish licence"). The verdict closes it ("a prediction contract counts as a bet").
- **Frame 0:** the headline "€5 million. / Four-year ban." is fully visible, with a sanction card for "Kalshi Inc." already showing "Fine €5,000,000", a huge amber "€5m" hero, four "YEAR 1–4" blocks (they lock red on "ban"), a moving scan line and the SOURCE tag.

### Ending check
- **Verdict** (line 11, after a 1 s pause, 16 words): "So in Spain, a prediction contract counts as a bet. No licence cost Kalshi €5 million." It answers the hook, calls back to the €5 million, and adds no new facts. On screen, a "YES / NO" contract card flips into "BET · needs a Spanish licence" while a live price line keeps moving and "€5 million" pulses.
- **CTA** (line 12, 19 words): the action is "Check it's licensed where you live", for players. The engagement ask is "send this to a friend who trades predictions". The card shows a "Licensed where you live?" toggle switching on, with the chip "↗ SEND TO A FRIEND WHO TRADES PREDICTIONS" and the 18+ line.
- **Loop line** (line 13, 5 words): "€5 million. Was it a bet?" It flows straight back into "€5 million. A four-year ban."
- End card: the takeaway "€5 million. / Was it a bet?" plus "Follow for one of these every day". TTS_TAIL = 1.0 s (the real tail is 1.3 s).

## Sources
See `projects/2026-12-11-spain-fines-kalshi/FACTS.md` (6 claims, each with ≥ 2 sources):
- DGOJ (primary), 4 Dec 2026: https://www.ordenacionjuego.es/novedades/consumo-publica-sanciones-firmes-ultimo-semestre-materia-juego-online
- CasinoBeats, 5 Dec 2026: https://casinobeats.com/2026/12/05/spain-fines-kalshi-e5m-and-bans-it-for-four-years-in-e47-3m-dgoj-enforcement-round/
- iGaming Business, 4 Dec 2026; Sector del Juego, 7 Dec 2026 (two articles); Gaming.net.

## Claims to double-check before posting
- The DGOJ's summary page lists Kalshi Inc. among the €5m unlicensed-gambling cases, but the €5m amount and the four-year bar for Kalshi specifically come from the trade press reading of the full resolution (iGB, CasinoBeats, Sector del Juego all agree). Wording differs slightly: iGB says "barred from gambling activities … for four years", while CasinoBeats and Sector del Juego say it can't apply for or obtain a Spanish licence for four years. The script says "can't get a licence for four years".
- "Licensed brands … €1.56 million for advertising and player-protection failures": the categories are from Gaming.net, CasinoBeats and SBC Noticias. No licensed brand is named in the video.
- "Kalshi filed no response": the sources say it "made no submissions" / "no presentó alegaciones" within 15 working days.
- Kalshi can still appeal: one month (reconsideration) or two months (courts).
- The prediction-market card ("Who wins the game?", 62¢/38¢, "pays €1 if YES") is labelled example.

## Style
`templates/night-glow` (the default). New scenes: a sanction card with a BANNED stamp and four locking year blocks, a 17-file grid with a €47,312,000 counter, a yes/no prediction-market card (example), a trading-vs-gambling balance scale, a March → April case timeline with "NO REPLY", a "YES" + licence-check card with an "UNLICENSED GAMBLING" stamp, ten case tiles (nine €5m, one €750k, Kalshi highlighted), an unlicensed-vs-licensed bar chart with three breach cards, a stop toggle and a four-year ring, appeal routes plus a final-list search for Polymarket ("NOT LISTED"), the flipping-contract verdict, the licence-check CTA, and the end card.

## Review
- **Stills review (one pass):** I replaced the scrambling fine figure at frame 0 (it briefly showed a random non-fact amount) with the exact €5,000,000, moved the BANNED stamp off the card label (and shortened the label), moved the "NO REPLY" stamp off the row text, fixed a missing icon on the "Case opened" card, shortened the appeal-route text that overflowed its card, and made the hook's hero number and year blocks clearer at frame 0.
- **Contact sheet and cover:** every sampled frame has a live scene with captions in place and no clipped text. The €47,312,000 counter shows passing values while it counts up and lands on the exact figure. The cover uses "€5m fine. / 4-year ban." with the €5m stat (DGOJ, 4 Dec 2026), and the headline and stat sit inside the 3:4 grid crop.
- **Publish dry runs:** not run here, because the IG/YT secrets aren't set in this build environment. The Actions workflow dry-runs before posting.
