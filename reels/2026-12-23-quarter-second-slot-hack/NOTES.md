# NOTES: 2026-12-23-quarter-second-slot-hack

**Title idea:** "You're the hacker. A quarter second to beat this slot." The 2014 slot-machine cheat that predicted a pseudorandom number generator with a phone: the 2009 ban, the workshop in St. Petersburg, four steps (formula, pattern, film the spins, find its place), the quarter-second buzz, the St. Louis casino that noticed, the arrests, and why there was no easy fix.

**Market: US (Missouri), with Russia and Singapore**

**File:** `reels/2026-12-23-quarter-second-slot-hack/2026-12-23-quarter-second-slot-hack.mp4`, plus `contact-sheet.jpg`, `cover.png`, `cover-grid-3x4.png` and `POSTS.md`.

**Topic source:** **requested by the creator** (15 Dec 2026), who shared a YouTube Short ("How a Russian Hacker Beat Casinos With a Phone", Afterhour Theory) and uploaded its video. It is not a news day or a topic-sheet row, so the rotation is unchanged: the next scheduled run is a **news day**, and the next sheet day is row 11 (observability). It's dated 23 Dec because 8–22 Dec are taken.

**Creator's brief:** a dramatic script on the same story, in second person ("you are the hacker"), in a claymation style with clay characters, people and objects, using the same audio as the other reels. Style reference: https://www.youtube.com/watch?v=-o_hckraxA4.
- **Script: ours.** I transcribed the Short only to see what it explains. Its wording is not reused; the shared part is the second-person angle and the public facts. Our version opens on the quarter second, promises three things by 8 s, and has its own verdict, CTA and loop line.
- **Audio: unchanged.** Kokoro `am_fenrir` at 1.0×, the same `tools/tts.py`, `asr.py` and `mix.py` (music + SFX bed) as the paper-cut reels.
- **Claymation: drawn in code, not AI video.** The reference is photoreal AI-generated claymation. There's no image or video model in this pipeline, so `film/clay.js` draws the clay look in Canvas 2D: every shape is a lit lump (light top-left, dark bottom-right) with a bevel, a thumb-print texture and a soft shadow; figures are built from balls, slabs and tubes; the scene clock runs at 12 fps ("on twos") with a slight boil, like stop-motion. It reads as clay, but it is flatter than the reference. I first tried real 3D (three.js) for a closer match; the session's safety check blocked downloading the library, so I stayed with the existing toolchain.
- **Two CLAUDE.md rules set aside, because the creator asked:** "no other characters" (this reel has clay people: the hacker, players, a manager, a security guard, an agent) and the Lottie host (not used: a flat vector host clashes with clay, and the hacker is the lead). None of the figures depicts a real person, and nobody is named.

**Status: marked ready on 15 Dec 2026 because the creator approved publishing** after seeing the reel and these two caveats:
1. **Sourcing.** WIRED's 2017 article is the original source and I couldn't open it (the fetch tool refuses wired.com; NPR's transcript returned 503). Every claim is checked against two secondary write-ups of it (iTechPost, LCB), which is below CLAUDE.md's bar. Two details rest on one source: "two years later … Singapore" and the 0.25 s figure. See FACTS.md.
2. **New style and characters.** This is the first claymation reel, so the creator should see it before it goes out.
The "claims to double-check" below are still open against WIRED.

## Script (~235 words, our own wording)
1. You're a hacker. You've got a quarter second to beat this *slot.*
2. Here's how you read its *mind,* how you get caught, and why they can't patch it.
3. Two thousand nine. Russia bans almost all *gambling.* Slot machines are reportedly dumped at bargain prices.
4. You get your hands on a few, in a workshop in St. *Petersburg.*
5. You unscrew the back panel, and find the *flaw.*
6. Step one. These machines can't be truly random. They run a *formula,* churning out numbers nonstop.
7. Step two. The numbers follow a *pattern.* Find your place in it, and the next spin stops being a surprise.
8. Step three. You send players into casinos. They sit at older machines, phones held close, *filming* spin after spin.
9. Step four. The footage reaches you. You work out where the machine is in its *pattern.*
10. Then you send the signal. Their phone buzzes a quarter second *early,* just enough time for a thumb to move.
11. Press. Payout. Press. *Payout.*
12. *(1 s pause: the turn)* June twenty fourteen. A casino in St. Louis notices its machines paying out more than they take *in.*
13. Security pulls the footage. There's your player, phone held strangely close to the *screen.*
14. Your crew gets *arrested* in Missouri. Two years later, more are caught in Singapore.
15. But your trick lives inside the *machines.* Reports said there was no easy fix.
16. *(1 s pause: the verdict)* You never beat luck. You beat *math,* with a quarter second to spare.
17. Send this to the friend who thinks slots are pure luck. Would you have spotted the *phone?* Tell me below.
18. All you needed was a quarter *second.*

SAY rules: "St." is read "Saint", and "nonstop" is hyphenated for Kokoro.

**Voice check (asr.py "heard"):** every line was heard correctly. Whisper writes "Payout" as "pay out" and numbers as digits, as expected.

### Hook check
- **Candidates:**
  1. *Direct "you" + ticking clock:* "You're a hacker. You've got a quarter second to beat this slot." ← **chosen** (the creator asked for the "you are the hacker" opening)
  2. *Shock number:* "One phone. Two days. Almost twenty-one thousand dollars."
  3. *Curiosity gap:* "A slot machine isn't random. One crew proved it."
- **Chosen:** #1. "You're a hacker." (3 words) lands inside the first second, and the full hook (12 words) ends at **2.94 s**. That is later than the 2 s rule, because the creator's opening comes before the number. It opens a loop (how can a quarter second beat a slot?) that line 10 answers and the verdict closes.
- **Promise:** line 2, "Here's how you read its mind, how you get caught, and why they can't patch it.", ends at **8.02 s** (≤ 10 s). By 10 s the viewer has seen three clay cards pop in: READ ITS MIND, GET CAUGHT, CAN'T BE PATCHED.
- **Frame 0:** the headline "You're the hacker. / 0.25 s to beat this slot." over a slot machine with its reels already rolling, the hacker holding up a phone, and a "0.25 s" dial whose hand is sweeping. On "quarter" the dial fills to a quarter and the phone buzzes; on "slot" the reels land on 7-7-7 and coins burst out.

### Ending check
- **Verdict** (line 16, after a 1 s pause, 13 words): "You never beat luck. You beat math, with a quarter second to spare." It calls back to the hook's quarter second and says what it means: slots on those machines were math, not luck. No new facts. On screen: a crossed-out dice (LUCK), a ticked blackboard (MATH), the dial ticking to a quarter, and the hacker's phone buzzing.
- **CTA** (line 17, 20 words): the action is "Send this to the friend who thinks slots are pure luck" and the ask is "Would you have spotted the phone? Tell me below." On screen: a phone with a chat bubble and a share tile, a yellow "SEND TO A FRIEND" chip, a "WOULD YOU HAVE SPOTTED THE PHONE?" chip, and "18+ · educational, not gambling advice · dramatised from published reports".
- **Loop line** (line 18, 7 words): "All you needed was a quarter second." It flows back into "You're a hacker. You've got a quarter second…"
- **End card:** the big 0.25 s dial, the hacker waving, a small slot still spinning, and "Follow for one of these every day", on terracotta.

## Sources
See `projects/2026-12-23-quarter-second-slot-hack/FACTS.md`: iTechPost (8 Feb 2017) and LCB (18 Feb 2017), both summarising WIRED (Feb 2017), which could not be opened here.

## Claims to double-check before posting
- **"just enough time for a thumb to move"** is our explanation of the 0.25 s lead. Confirm WIRED gives reaction time as the reason, or cut the clause.
- **"Two years later, more are caught in Singapore"** rests on LCB alone.
- **"Russia bans almost all gambling"**: the two sources say "banned slot machines" and "prohibited gambling". Confirm the wording.
- "Reports said there was no easy fix" is past tense on purpose; it describes 2017.
- The second-person framing makes the viewer the cheat. The reel shows the arrests and carries the 18+ / educational line, and it gives no usable method (no machine model, no algorithm, no app).

## Review
- **Stills review (one pass):** chest labels on mirrored figures read backwards ("SECURITY", "AGENT"), so labels are now drawn unmirrored. The end card's "Follow…" sign was hidden behind the hacker and the slot, so it moved under the headline and the dial moved down. In the footage scene the source strip sat on the guard's feet, so the guard is smaller and further right. Every scene has a character or a hero prop in motion; captions sit at y 1500; every illustrative number is labelled "example"; factual scenes carry the source strip.

## Checks
- **Duration:** 99.7 s (1080×1920, 30 fps). The last word ends at 98.42 s, so the tail is 1.3 s (TTS_TAIL 1.0).
- **Loudness:** −15.7 LUFS integrated (ebur128).
- **Black frames:** none (`blackdetect` d=0.1, pix_th=0.1).
- **Whisper (small.en):** 260 words from the final mix and 261 from the voice alone.
- **Contact sheet:** every scene is live. A few sampled frames land mid-entrance (the promise cards before they pop, the buzz scene before its labels). That's expected.
- **Cover:** the hook "You're the / hacker. / 0.25 seconds" (the last line yellow on a red clay block), the "SLOT HACK" kicker, the slot on 7-7-7 and the clay hacker with a phone, plus the source line. Everything sits inside the 3:4 crop.
- **Publish dry runs:** not run (the reel isn't marked ready, and no keys are set in this session). The Instagram caption and YouTube title/description parse with the scripts' own patterns (caption 808 characters, title 51).
- **Marked ready:** yes, on the creator's approval (15 Dec 2026). See "Status" above.
