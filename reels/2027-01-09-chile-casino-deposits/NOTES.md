# NOTES: 2027-01-09-chile-casino-deposits

**Title idea:** "Chile cut off casino deposits." How a bank spots a bet, where the block can fail, and what the law leaves out.

**Market: Latin America (Chile)**. A news day (the last scheduled reel was topic-sheet row 16). The previous news reels were Nigeria and the US.

**File:** `reels/2027-01-09-chile-casino-deposits/2027-01-09-chile-casino-deposits.mp4`, plus `contact-sheet.jpg`, `cover.png`, `cover-grid-3x4.png` and `POSTS.md`.

**Why this story:** Law 21.866 was published on 24 Dec 2026; the official text is online and it's covered by Cooperativa, BioBioChile, T13 and Diario Financiero. Follow-up coverage ran on 25 and 26 Dec. Also considered: the Nexi card-data breach (Italy) and the Supré checkout skimmer (Australia).

**Next run:** a topic-sheet day, row 17 ("How to evaluate a third-party iGaming integration"), if row 16 has been marked Done. It's dated 9 Jan 2027 because the dates up to 8 Jan are taken (this run fired 27 Dec, 22:31 UTC = 28 Dec in the schedule's time zone).

**Style:** `templates/paper-cut` v2, no character. The scheduled prompt still says light-window; CLAUDE.md is the source of truth, as on earlier runs. New props: `site`, `bank`, `pay`, `pipe`, `scissors`, `tag`, `shirt`, `addr`, `gazette`.

**Setup:** `sh setup.sh` ran cleanly. Frames were rendered in 4 frame-aligned parts at once with `CPU_RASTER=1`, then joined with the same colour and loudness settings as `build.sh`.

**Music:** synthesised score in `tools/mix.py`, D minor at 88 BPM, bed −30.0 dBFS RMS after ducking (~8 dB under the voice). Curious walk through the law, low and tense on the label and the border, F-major lift on the verdict and CTA, one resolving chord on the end card. 0.5 s fade-in; 0.7 s silence before the turn and the verdict.

## Script (our own wording, 299 words)
1. Chile cut off casino *deposits.* Not just the website. The *money.*
2. Here's how a bank spots a *bet,* how one slips *through,* and what happens to your *balance.*
3. First, the old way. In September, Chile told internet providers to block 42 gambling *sites.* Three weeks later, 37 *more.*
4. Because a blocked site can come back under a new *name.* So the new law also goes after the *payment.*
5. It was published on December 24, and the payment ban started that *day.* Banks, card issuers and payment companies can't move money to fund *bets* on sites Chile hasn't *authorised.*
6. A foreign licence isn't *enough.* What Chilean law already allows, like its two big *lotteries,* can *stay.*
7. So how can a bank spot a *bet?* A card payment carries a four-digit code for the *shop.* 7995 means *gambling.* The bank reads it, and says *no.*
8. *(1 s pause: the turn)* But a code is only a *label.* If the site is filed under a different *one,* the bank just sees a normal *shop.*
9. And the law only reaches payment firms working in *Chile.* The head of Chilean football, where clubs wear betting *logos,* warned that people could use international *cards.*
10. Still, it moved *fast.* Betano, one of the biggest sites there, stopped the same *day.* A payment company called ProntoPaga said it would cut off betting sites *too.*
11. Now the *gap.* What about money already in your *account?* The law doesn't *say.* Betano says its open bets were settled, voided or *refunded.* Money still inside? Ask the site *now.*
12. *(1 s pause: the verdict)* So cutting the money hits harder than blocking a *website.* But only if the label is *honest.*
13. Got money on a betting site in *Chile?* Save your balance and *receipts,* then ask for a *withdrawal.* Send this to a friend *there.*
14. First the website. Now the *money.*

Voice: **am_michael** at 1.0×, gap 0.6 s, tail 1.0 s. SAY rules: 7995 as single digits; Chile (line 1), Betano, ProntoPaga and one "betting" spelled in phonemes.

**Voice check (asr.py "heard"):** all lines correct. Fixed: "betting sites" heard as "bedding" and "batting" (now "gambling sites"). On the final mix Whisper writes Betano as "Bitano", which is only its spelling.

### Hook check
- **Candidates:**
  1. *Direct stake / shock:* "Chile cut off casino deposits. Not just the website. The money." ← **chosen**
  2. *Curiosity gap:* "Four digits can tell your bank you're placing a bet."
  3. *Myth vs fact:* "You think blocking a casino site works? Chile blocked 79."
- **Chosen:** #1. First sentence 5 words, ends at **2.1 s**, just past the 2 s target; the whole hook is 11 words and ends at **4.4 s**.
- **Lines 1–2:** "Chile cut off casino deposits. Not just the website. The money." / "Here's how a bank spots a bet, how one slips through, and what happens to your balance." The promise ends at **9.85 s**.
- **Frame 0:** headline "CHILE CUT OFF / CASINO DEPOSITS", a phone with a deposit, coins running through a pipe to a casino site, and open scissors. The pipe is cut at 0.3 s.

### Ending check
- **Verdict** (17 words, one over the guide): "So cutting the money hits harder than blocking a website. But only if the label is honest." Our own conclusion, no new facts.
- **CTA** (24 words): save your balance and receipts, ask for a withdrawal, plus "Send this to a friend there." On screen: a three-step checklist and a SEND TO A FRIEND chip.
- **Loop line** (6 words): "First the website. Now the money." Flows back into the hook.
- **End card:** a "NOW THE MONEY" seal and "Follow for one of these every day".

## Sources
See `projects/2027-01-09-chile-casino-deposits/FACTS.md`. Diario Oficial (Law 21.866), Subtel, Cooperativa, BioBioChile, T13, El Mostrador, Diario Financiero, Univ. of Bristol, UK Financial Ombudsman.

## Claims to double-check
- **How Chilean banks will do it:** the law names no method. The 7995 code is how card gambling blocks generally work (UK sources), so the script says "can".
- **"Deposits":** the law says operations "meant to fund bets". On screen and in the captions it's limited to unlicensed sites.
- **"The payment ban stops at the border":** our short form of "payment providers operating in Chile". The ban on running the sites applies wherever the operator is based.
- **Moving story:** the government may file a bill before March with a 12-month transition. Check for news before posting.
- **Not used:** Betano's help page says balances can be withdrawn, but no outlet repeats it.

## Review
- **Stills, two passes** (21 + 21 frames, then 28), plus 18 frames from the finished video. Pass 1 fixes: empty lower halves at the start of eight scenes, blobby crosses, DECLINED covering the code. Pass 2 fixes: falling coins over a label, coins over a source strip.
- **Render:** **118.7 s** (1.3 s after the last word); **−15.4 LUFS**; **no black frames**; no still stretch over 1 s; 3,559 frames. Whisper recovers **299 words** on the final mix and 300 on the voice alone. The script is over the ~260-word guide, but the length is inside 60–120 s.
- **Contact sheet and cover:** reviewed. The hook is inside the 3:4 crop and reads at 120 px wide.
- **Publish dry runs:** the Instagram and YouTube secrets aren't set in this session, so both scripts stop before checking anything. The real dry run happens in the 11:07 IST workflow.
