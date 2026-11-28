# 2026-11-28 — What happens after you tap "Deposit"

**File:** `reels/2026-11-28-igaming-deposit-journey/2026-11-28-igaming-deposit-journey.mp4` is 1080×1920 at 30 fps and 88.5 s long. Integrated loudness is −15.6 LUFS, and `blackdetect` found no black frames. The contact sheet is `contact-sheet.jpg`.

**Topic source:** the creator's topic sheet, row 1 ("What happens inside an iGaming platform after a player clicks 'deposit'?"). This is a topic-sheet day, not a news day. The sheet wasn't updated, because no Google Sheets connector is connected to this session; see "Needs your attention" below.

## Title ideas
- "You tap Deposit. Five systems answer."
- "What really happens after you hit Deposit"

## Script (as voiced)
1. You tap deposit. Behind that one button, a typical casino platform runs five stops before your balance moves.
2. Stop one: the cashier. It knows who you are, and where. In Britain, age and identity must be verified before anyone can gamble.
3. It also filters payment methods by market. Since April 2020, British operators can't take credit cards, not even loaded through an e-wallet.
4. Stop two: payment orchestration. It routes your money to the best provider for your method, and if one fails, it retries another.
5. Stop three: fraud checks. Device, location, payment pattern. A risky deposit gets blocked, or held for a human to review.
6. Your bank may add strong authentication. Two of three: something you know, something you have, something you are.
7. *(1 s pause)* Approved? Stop four: the wallet. It writes one ledger entry with a unique ID, so a retry never credits you twice.
8. Stop five: the game. With a seamless wallet, the studio never holds your money. It asks the operator to debit each bet, and credit each win.
9. If a round fails halfway, a rollback reverses that bet, using the same transaction ID.
10. *(1 s pause)* So deposit isn't one button. It's a chain of checks, and the wallet is the one source of truth.

The script is 208 words. The voice is Kokoro am_fenrir at 0.95×.

## Suggested post caption
One tap on "Deposit" sets off five systems: cashier → payment orchestration → fraud checks → wallet → game. Here's what each one does, why a retry never pays you twice, and why the game studio never actually holds your money. 🎰⚙️

#igaming #payments #fintech #paymentorchestration #frauddetection #gamblingtech #systemdesign #techexplained

## Sources
- UK Gambling Commission, age/ID verification from 7 May 2019: https://gamblingcommission.gov.uk/news/article/new-age-and-identity-verification-rules-changes-to-the-lccp-from-tuesday-7 · CMS Law: https://cms.law/en/gbr/legal-updates/gambling-commission-announces-new-rules-for-online-gambling
- UKGC, credit-card ban from 14 April 2020: https://www.gamblingcommission.gov.uk/news/article/gambling-on-credit-cards-to-be-banned-from-april-2020 · e-wallet guidance: https://www.gamblingcommission.gov.uk/licensees-and-businesses/guide/preventing-credit-card-use · Pinsent Masons: https://www.pinsentmasons.com/out-law/news/regulator-confirms-credit-card-ban-for-gambling
- Primer, payment orchestration: https://primer.io/blog/payment-orchestration-for-igaming · iGaming Business: https://igamingbusiness.com/tech-innovation/payments/why-payments-should-be-at-the-heart-of-igaming-paysecure/
- EBA Opinion on SCA elements: https://www.eba.europa.eu/sites/default/files/documents/10180/2622242/4bf4e536-69a5-44a5-a685-de42e292ef78/EBA%20Opinion%20on%20SCA%20elements%20under%20PSD2%20.pdf · ECB: https://www.ecb.europa.eu/press/intro/mip-online/2018/html/1803_revisedpsd.en.html
- Sportradar iGaming wallet API docs: https://docs.sportradar.com/nextgen-igaming/ignite/igaming-non-restrictive-integration-toolkit-ecosystem · provider integration guide: https://pragmatic-docs.pages.dev/ · Gasea operator API: https://apidoc-gasea.gitbook.io/operator-api-documentation-v2

`projects/2026-11-28-igaming-deposit-journey/FACTS.md` logs every claim with its exact quoted wording.

## Claims to double-check before posting
- **"Five stops" is our framing** of a typical architecture, not an industry standard. Real platforms merge or split these steps (fraud checks often sit inside orchestration). The screen says "typical flow" and "details vary by operator".
- **The e-wallet part of the credit-card ban** is confirmed on two Gambling Commission pages, but I couldn't open an independent outlet's page to confirm it. GamCare returned 403. Search excerpts from other outlets agree.
- **The age/ID line says "before anyone can gamble".** The Commission's own page says "gamble", and some law-firm summaries say "deposit". The script uses the Commission's wording.
- **"Your bank may add strong authentication"**: SCA is an EU/EEA (PSD2) and UK requirement, enforced by the card issuer. It doesn't apply everywhere, and exemptions exist. The screen notes "applies in the EU and UK".
- **The seamless-wallet, idempotency and rollback descriptions** come from game-provider integration docs (Sportradar's official docs plus two third-party guides). They are standard practice, but field names differ by provider. `pragmatic-docs.pages.dev` may not be an official Pragmatic Play site, so don't name Pragmatic in the post.
- **The 800,000 figure** (UK Finance's estimate for 2018) appears on screen only, not in the voiceover.

## Labelled examples on screen
All money amounts (£20 deposit, balances, £1 bet, £2.50 win), transaction IDs, the "A-1042" account, "Provider A/B/C", and the risk scores (+22/+25/+31 → 78, the gauge bands) are marked "example" or "illustrative". No real brands or logos appear.

## Style choice
I used **Dark Tech Keynote** (`templates/dark-keynote`). This is a how-it-works systems explainer, which suits node diagrams, a router with failover, a ledger table, a risk gauge and a chain on a near-black stage. Caption News is better for a single number. A persistent five-stop rail at the top of every scene shows where the viewer is in the flow. The presenter tile is 330 px, about 17% of the height. Captions sit in the toast beside it, above the bottom 20%.

## Setup / pipeline notes
- `sh setup.sh` completed cleanly. Chromium and Whisper `small.en` both downloaded, so no fixes were needed. Renders ran with `CHROME=/opt/pw-browsers/chromium`. The project's `tools/asr.py` is the Whisper→Parakeet-fallback version from 2026-11-27, but Whisper worked, so the fallback wasn't used.
- Voice check: every line was heard correctly ("Stop 1" etc. transcribed as digits, which is fine). Whisper recovered 205 words from both the voice alone and the final mix.
- Stills review fixes (one pass): moved the hook's "5" and stop row down, away from the phone mock-up. Shortened the e-wallet label that overflowed. Re-routed the "card → e-wallet" arrow that crossed the debit tile. Replaced a dashed "same ID" curve that cut through text. Moved the "source of truth" tag off the Game link.
