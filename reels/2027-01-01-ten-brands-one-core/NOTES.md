# NOTES: 2027-01-01-ten-brands-one-core

**Title idea:** "One platform, ten casino brands. Share the wrong part, and it breaks the rules." How a multi-brand, multi-jurisdiction iGaming platform is layered: a shared core (accounts, wallet, payments, game hub), a brand layer that is pure config, and a market layer of per-licence rules in a table; the wallet as one engine with a ledger per licence; where it breaks (a self-exclusion stuck inside one brand) and the fix (protection and limits in the shared core, tied to the person).

**Market: n/a (tech explainer)**. Proof points from Great Britain (slot stake caps) and Germany (€1 default, changed July 2026).

**File:** `reels/2027-01-01-ten-brands-one-core/2027-01-01-ten-brands-one-core.mp4`, plus `contact-sheet.jpg`, `cover.png`, `cover-grid-3x4.png` and `POSTS.md`.

**Topic source:** a **topic-sheet day**. The last scheduled reel (31 Dec, secret raid bet) was a news day, and its notes say the next sheet day is row 13. **Please mark row 13 Done** ("How to build a multi-brand, multi-jurisdiction platform"). The next sheet day is row 14 ("Cybersecurity across the iGaming supplier chain"); the next scheduled run is a news day. It's dated 1 Jan 2027 because 8–31 Dec are taken (this run fired 20 Dec, 22:31 UTC). `tools/publish_ready.sh` treats a future-dated name as recent, so the 11:07 IST workflow picks it up.

**Style:** `templates/paper-cut` with the creator's Lottie host (`film/host.js`), as `CLAUDE.md` says (the default since 10 Dec). The scheduled-task prompt still says light-window; I followed CLAUDE.md as the source of truth, as the 14–31 Dec runs did. The paper kit (strips, seals, stamps, step badges, captions, host lip-sync) is copied from the 30 Dec reel; the story and every scene are new. Per the topic-sheet rules, the reel is one architecture that builds: ten brand sites wired into ONE PLATFORM → three layer slabs (SHARED CORE / BRAND / MARKET, step badges 1–3, greyed "?" until named) → the core's four service boxes (ACCOUNTS, WALLET, PAYMENTS, GAME HUB) with brands plugging in → three brand phones changing logo, colour, domain and offer, plus a `brand-b.json` config card ("CONFIG, NOT CODE") → a rules table with GB 25+ £5 / GB 18–24 £2 and a 23-year-old's spin checked against £2 → the DE €1 row, a "since 1 Jul 2026" chip, RULES TABLE ✓ vs GAME CODE ✗ → one wallet engine feeding three ledgers (£ / € / $) that each send a report → the turn (EXCLUDED on brand A, the flag stuck in A, the player's account card moving to sister brand B, "STILL PLAYING") → the fix (exclusion in the shared core, every brand checks it, national register box) → a deposit limit set on brand A appearing on B and C → the whole machine with a green shield hopping across brands. **No other characters:** players are account cards with a grey placeholder circle; brands, the register and the wallet are boxes.

**Setup:** `sh setup.sh` ran cleanly; nothing to fix.

## Script (~205 words, our own wording)
1. One platform, ten casino brands. Share the wrong part, and it breaks the *rules.*
2. Three layers to share or split, and the one flag that *breaks.*
3. Layer one, the shared *core.* Player accounts, the wallet that holds balances, payments, and the game hub. Build them once. Every brand plugs *in.*
4. Layer two, the *brand.* Logo, colours, domain, welcome offer. That's config, not code. A new brand is a new theme on the same *core.*
5. Layer three, the *market.* Each licence sets its own rules. In Britain, an online slot spin is capped at five pounds, or two for under twenty-fives.
6. In Germany the default is one euro, and the caps changed this July. So limits live in a rules table per market, never in game *code.*
7. The wallet spans both. Share the *engine.* Keep a separate ledger, the money record, for each licence, so every market reports its own *players.*
8. *(1 s pause: the turn)* Here's where it breaks. A player self-excludes on brand A. If that flag lives inside brand A, sister brand B still lets them *play.*
9. The fix: protection lives in the shared core, tied to the person, not the brand. Every brand checks it, along with the market's national *register.*
10. Same for limits. A deposit limit set on one brand follows the player to every *other.*
11. *(1 s pause: the verdict)* So ten brands, one machine. Rules per market. Protection follows the *player.*
12. Running more than one brand? Save this for your next platform review. Which layer hurts most on yours? Tell me *below.*
13. Ten brands. One *machine.*

Voice: **am_michael** at 1.0×, `TTS_LEAD=0.0`, `TTS_GAP=0.6`, `TTS_TAIL=1.0`. SAY rule: "under twenty-fives" → "under twenty fives" (avoids the hyphen being read oddly). Terms explained on first use: "the wallet that holds balances", "the ledger, the money record", "the game hub".

**Voice check (asr.py "heard"):** every line heard correctly on the first take (Whisper writes numbers as digits: "10 casino brands", "1 euro", "under 25s"; "self -excludes" is Whisper's hyphen spacing). Two rewrites were for timing, not pronunciation: the hook was "One platform can run ten casino brands." (first sentence ended 2.7 s) → "One platform, ten casino brands." (ends **2.2 s**); the promise was "Three layers in sixty seconds. What you share, what each brand changes, and what each market decides." (ended 12.7 s) → "Three layers to share or split, and the one flag that breaks." (ends **9.56 s**).

### Hook check
- **Candidates:**
  1. *Hidden machine:* "One platform, ten casino brands. Share the wrong part, and it breaks the rules." ← **chosen**
  2. *Failure moment:* "Self-excluded on one brand. Still playing on its sister site."
  3. *Counter-intuitive truth:* "Your ten casino brands should share everything except the rules."
- **Chosen:** #1. The first sentence is 5 words and ends at **2.2 s**. It opens a loop (which part is "wrong" to share?) that the turn answers (a self-exclusion flag kept inside one brand) and the verdict closes ("rules per market, protection follows the player"). "Ten" is an example count (labelled "example" on screen).
- **Lines 1–2:** "One platform, ten casino brands. Share the wrong part, and it breaks the rules." / "Three layers to share or split, and the one flag that breaks." The promise ends at **9.56 s** (≤ 10 s). By then the viewer has seen ten brand sites pop in and wire into ONE PLATFORM with packets, one link turn red with a dashed box and the "BREAKS THE RULES" stamp, then three greyed layer slabs light up one by one (core, brand, market) with SHARE / SPLIT chips and a red dashed "THE FLAG THAT BREAKS" box.
- **Frame 0:** headline "ONE PLATFORM. / TEN CASINO BRANDS." over four brand sites already wired with moving packets into a black ONE PLATFORM slab and an "example" tag; the other six sites pop in within the first second.

### Ending check
- **Verdict** (line 11, after a 1 s pause, 12 words): "So ten brands, one machine. Rules per market. Protection follows the player." It calls back to the hook's "ten brands" and answers "what's the wrong part to share" (rules are per market; protection is shared and follows the person). No new facts or jargon. On screen the whole machine stays live: market rule blocks, five brand sites, the ONE MACHINE slab with packets moving up, and a green shield hopping from brand to brand.
- **CTA** (line 12, 20 words): action "Save this for your next platform review" (for people who build or run platforms, per the topic-sheet rule); ask "Which layer hurts most on yours? Tell me below." On screen a "YOUR NEXT PLATFORM REVIEW" checklist (what's in the shared core? / is a new brand just config? / rules table per market? / one ledger per licence? / do bans follow the person?), a yellow "SAVE THIS" chip with a bookmark, a "💬 WHICH LAYER HURTS?" chip and the 18+ line. The host shows "?" on both question sentences.
- **Loop line** (line 13, 4 words): "Ten brands. One machine." It flows back into "One platform, ten casino brands."
- **End card:** a red "10 BRANDS / ONE MACHINE" seal, a row of blinking brand sites and "Follow for one of these every day", on terracotta. The video ends 1.0 s after the last word.

## Sources
See `projects/2027-01-01-ten-brands-one-core/FACTS.md`. Figures: UK Gambling Commission online-slots stake-limit guidance + GOV.UK (DCMS) for £5 / £2; GlüStV 2021 §22a Abs. 7 (gesetze-bayern.de) + iGaming Business for Germany's €1 default; iGaming Business + Sachsen Fernsehen (+ gaming.net) for the 1 July 2026 change. Mechanism references: Gigwise (compliance by configuration), Bede Gaming platform page (brand-wide player view, limits and exclusions "applied brand-wide at the player level", market-specific audit history), Malta Gaming Authority FAQ (problem-gambling self-exclusion must cover all brands a licensee operates), UKGC LCCP 3.5.3 / 3.5.4.

## Claims to double-check before posting
- "In Britain, an online slot spin is capped at five pounds, or two for under twenty-fives": UKGC says "per game cycle"; the script says "spin", as GOV.UK does ("£2 per spin").
- "In Germany the default is one euro, and the caps changed this July": the €1 default (GlüStV §22a) still applies unless an approved operator offers the higher tiers (€3 for 21+, €5 for 21+ after 90 days without warning signs) from 1 July 2026. The reel only says "higher tiers for some 21+". The GGL's own FAQ couldn't be fetched; the trade and regional press agree.
- The turn (a flag stored in one brand doesn't stop a sister brand) is a design failure mode, not a claim about any operator. The script does not say UK rules require cross-brand exclusion (not confirmed in LCCP wording); the MGA FAQ is the regulator reference.
- "Ten brands", offers, `brand-b.json`, ledger amounts, "market C", "age 23" and "£100 / week" are labelled examples.

## Review
- **Stills review (one pass, before the full render):** 14 stills, one per scene plus the hook's end. One fix: in the wallet scene the three "report" cards slid down onto the "one ledger per licence" strip, so the ledgers moved up 35 px and the reports now stop at y ~950. Headlines all fit in two lines; nothing in the right 110 px of the lower half.
- **Cover:** the first draft used four hook lines ("One platform / 10 brands. / Share wrong, / break rules", 8 words); cut to three ("10 brands. / Share wrong, / break rules", 6 words), which makes each line bigger. The hook sits inside the 3:4 crop and reads at 120 px wide.
- **Render (`build.sh`):** finished cleanly. Duration **104.8 s** (last word at 103.8 s, 1.0 s tail); loudness **−15.3 LUFS** integrated; **no black frames** (`blackdetect d=0.1 pix_th=0.1`); Whisper (small.en) recovers **253 words** on the final mix and 253 on the voice alone.
- **Contact sheet:** reviewed. Some tiles land on a scene's first moments, where panels wait for their spoken word at reduced opacity (layer 1 services, the layer 3 table rows, the wallet ledgers), so they look faint; the scenes themselves are full (checked in stills).
- **Publish dry runs:** the IG/YT secrets aren't set in this build session, so both scripts stop before posting anything ("must be set"). I checked the copy against their parsers instead: the Instagram caption block (1,016 chars, 5 hashtags) and the YouTube title (57 chars) and description (no `<` or `>`) are found. The real dry run runs in the 11:07 IST Actions workflow.
