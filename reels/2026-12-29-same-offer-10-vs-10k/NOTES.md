# NOTES: 2026-12-29-same-offer-10-vs-10k

**Title idea:** "$10 or $10,000? Same offer." Why one bonus for every depositor leaks budget, the four systems that pick the right offer (event stream, player profile, segments, offer engine), the check teams skip (responsible-gambling and source-of-funds gates before any VIP offer), and how to prove an offer works (a control group).

**Market: n/a (tech explainer)**

**File:** `reels/2026-12-29-same-offer-10-vs-10k/2026-12-29-same-offer-10-vs-10k.mp4`, plus `contact-sheet.jpg`, `cover.png`, `cover-grid-3x4.png` and `POSTS.md`. Dated 29 Dec because 8–28 Dec are taken.

**Topic source:** **requested by the creator** (18 Dec 2026), with a new host. Not a sheet row; the sheet rotation is unchanged (next sheet day: row 12). **Not marked READY-TO-PUBLISH**: creator-requested reels wait for the creator's approval.

**New host (creator request):** the creator supplied `lipsync_kit_1.zip`, a photoreal talking-portrait Lottie rig (image layers: body, neck, head, hair, eyes, irises, brows and seven mouth shapes) plus a lip-sync script. In this project:
- `film/portrait.js`: the rig flattened to layer transforms + image data (the studio background and the hidden `shirt_photo` layer are dropped, so he sits on the paper backdrop). Shirt keeps the rig's default colour.
- `tools/lipsync_kit.py`: the kit's `lipsync.py`, unchanged. `tools/mouth.py` now also runs the kit's own analysis on the voiceover and writes `window.PORTRAIT_MOTION` (per-frame mouth shape, blinks, gaze, brows, head sway, breathing) into `film/mouth.js`.
- `film/film.js`: a small compositor replaces the old Lottie host (`host.js`/`lottie-mini.js` removed from this project). It applies the same per-layer motion as the kit's `bake()`, with the iris clipped to the eye shape and the shirt colour through its matte.
- **Size:** drawn at 0.75 of the rig, so the figure is ~460 px tall versus ~575 px for the old host (**80%**). Bottom centre as before. Captions moved down from y 1215 to y 1330 so they stay just above his head.
- The cover (`cover/index.html`) draws the same portrait at rest.
- The kit's README is kept in `projects/<name>/host-kit/` with `rig_geometry.json`.
- The template (`templates/paper-cut`) and CLAUDE.md are **unchanged**: the daily reels still use the Lottie host until the creator says to switch.
- CLAUDE.md's "no other characters" rule: the portrait is the only character; nothing else drawn is a person.

**Voice:** `am_michael` (the creator's choice from 18 Dec), SPEED 1.05 (up from 1.0) and TTS_GAP 0.5, so the promise ends before 10 s.

**Setup:** toolchain already installed this session.

## Script (~215 words, our own wording)
1. Ten dollars or ten thousand. Same offer? Your bonus budget *leaks.*
2. In sixty seconds: four systems, and the one check teams *skip.*
3. Step one. The event stream. Every deposit, bet and login lands as an *event,* linked to the player.
4. Step two. The player profile, one record per player. Deposit size, how often they play, which games, and how much bonus they *use.*
5. Step three. Segments. Rules or a model sort players into groups: new, casual, high value, bonus *hunter.*
6. Step four. The offer engine. It picks an offer per segment, with a cost cap and wagering rules *attached.*
7. So the ten-dollar player gets a small, low-cost reload. The high-value player might get a personal host instead of a *bonus.*
8. *(1 s pause: the turn)* Here's where it breaks. A big deposit doesn't always mean a happy *customer.* It can mean someone chasing losses, or money from an unknown *source.*
9. So the offer engine needs gates: a responsible gambling check and a source-of-funds check, before any VIP *offer.*
10. Skip them, and you get cases like Entain, ordered to *pay* A$185 million in Australia.
11. Then prove it works. Hold back a small control group, and compare what each offer really *earns.*
12. *(1 s pause: the verdict)* Ten dollars or ten thousand, the right offer fits the player, not one *template.*
13. Running CRM or bonuses? Save this for your next offer review. Which segment costs you most? Tell me *below.*
14. Ten dollars or ten thousand. Same *offer?*

SAY rules: VIP → "V I P", CRM → "C R M", A$185 million spelled out, Entain with the phoneme override, hyphens dropped in compound adjectives.

**Voice check (asr.py "heard"):** all lines correct. Whisper writes "$10 / $10,000", "Tain" for Entain (it doesn't know the brand) and "team skip" for "teams skip" (the s runs into "skip"). Fixes: "Entain got" was heard as "in Tain, God", so line 10 was rewritten; "tagged to" → "linked to"; lines 1–2 shortened so the promise ends by 10 s.

### Hook check
- **Candidates:**
  1. *Myth / sharp question:* "Ten dollars or ten thousand. Same offer? Your bonus budget leaks." ← **chosen** (the creator's own question, tightened)
  2. *Direct "you":* "Why does your ten-dollar player get the same bonus as your whale?"
  3. *Hidden machine:* "Four systems decide which bonus each player sees."
- **Chosen:** #1. First sentence 5 words, ends at about **1.2 s**; the hook line ends at 4.56 s. It opens the loop "so how should offers differ?", which steps 1–4 answer and the turn (big deposits aren't always safe) complicates.
- **Lines 1–2** end at **9.11 s** (promise). By then the viewer has seen two player cards ($10 and $10,000, example) getting the same "100% bonus" coupon with a SAME OFFER stamp, a leaking bonus-budget box, then four greyed "?" system boxes and a dashed "THE CHECK most teams skip" box.
- **Frame 0:** headline "$10 OR $10,000. / SAME OFFER?", both player cards and both coupons on screen, coins dripping from the budget box.

### Ending check
- **Verdict** (after 1 s pause, 14 words): "Ten dollars or ten thousand, the right offer fits the player, not one template." Calls back to the hook; two tailored coupons, a spark and a stamp move while it's spoken.
- **CTA** (19 words): "Running CRM or bonuses? Save this for your next offer review. Which segment costs you most? Tell me below." Audience: people who run platforms/CRM. On screen: an offer-review checklist, a SAVE THIS chip and a "WHICH SEGMENT COSTS MOST?" bubble.
- **Loop line** (6 words): "Ten dollars or ten thousand. Same offer?" — the hook's opening.
- No new facts in the ending.

## Sources
`projects/2026-12-29-same-offer-10-vs-10k/FACTS.md`: one sourced figure (Entain A$185M, three sources) plus mechanism references (UK Gambling Commission high-value-customer guidance, iGB).

## Claims to double-check
- Line 10 links skipped checks to the Entain penalty. The penalty was for AML failures that included not properly monitoring high-risk customers and not confirming one customer's source of funds; it wasn't specifically about VIP bonus offers. "Cases like" keeps it as an example.

## Stills review
One pass; nothing needed fixing beyond the caption move for the new host. Mouth shapes checked at 0.13 s steps: they change with the voice.

## Render checks
- Duration 101.0 s (last word ≈ 99.7 s). Loudness −15.7 LUFS integrated. blackdetect: none.
- Whisper on the final mix: 238 words; voice alone: 237.
- Contact sheet reviewed: the 76 s tile lands on the 0.3 s entrance of scene 10 (only the headline is in yet); the scene itself is full. Cover and 3:4 grid crop reviewed, readable at thumbnail size.
- **Not marked READY-TO-PUBLISH**, pending the creator's approval (creator-requested topic and a new host).
