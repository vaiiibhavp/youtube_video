# 2026-12-02 — One casino, three checkouts (payment orchestration across markets)

**File:** `reels/2026-12-02-payment-orchestration-markets/2026-12-02-payment-orchestration-markets.mp4` is 1080×1920 at 30 fps and 93.2 s long. Integrated loudness is −15.5 LUFS, and `blackdetect` found no black frames. The last word ends at 91.8 s, so the tail is 1.4 s. Whisper recovered 205 words from the final mix, the same as from the voice alone (205). The contact sheet is `contact-sheet.jpg`, and the cover is `cover.png` + `cover-grid-3x4.png`. The post copy is in `POSTS.md`.

**Topic source:** the creator's topic sheet, row 3 ("How to design payment orchestration for multiple markets"). This is a **topic-sheet day**: 30 Nov was the sheet (row 2) and 1 Dec was news, so 2 Dec takes the sheet. **The sheet's Status column wasn't updated, and no video link was added.** This session has no Google Sheets connector, and the sheet is only readable through its public CSV export. See "Needs your attention".

## Title ideas
- "One casino, three checkouts"
- "Why your payment options change abroad"

## Script (as voiced)
1. One casino. Three countries. Three different checkouts. In the Netherlands, 71% of online purchases are paid with iDEAL. Credit cards? Just 8%.
2. The law splits the map too. Britain banned credit cards for gambling in April 2020. Australia followed for online wagering in June 2024, crypto included.
3. Germany sets a monthly deposit limit, normally up to 1,000 euros, shared across every licensed site.
4. So the platform needs one orchestration layer: a single brain, talking to many payment providers.
5. First, rules. It reads the player's market, hides what's banned there, and puts the local favourite first.
6. Then, routing. Each payment goes to the provider most likely to approve it, by method, country and cost.
7. *(1 s pause)* But providers go down. When one fails, new payments shift to a backup that supports the same methods and rules.
8. Last, reconciliation. Every day, match three records: your ledger, the provider's report, and the bank deposit.
9. One bank line can bundle many deposits, minus fees and refunds. If the totals don't match, someone investigates.
10. *(1 s pause)* So three countries really means three checkouts. Local law decides what you can pay with.
11. Travelling, and a payment option vanished? Check that country's rules before you blame the app.
12. One checkout never fits every market.

The script is about 200 words, in our own wording. The voice is Kokoro am_fenrir at 0.95×. SAY rules cover 71%, 8%, iDEAL ("eye deal"), the years and "1,000 euros".

## Ending check
- **Verdict:** "So three countries really means three checkouts. Local law decides what you can pay with." It has 15 words, comes after the 1 s pause, calls back to the hook ("three countries … three checkouts"), and says what it means for the viewer. ✓
- **Action:** "Travelling, and a payment option vanished? Check that country's rules before you blame the app." It's a concrete check for everyday users (the story is B2B, so the line speaks to the end user). ✓
- **Loop line:** "One checkout never fits every market." It has 6 words and echoes the hook, so the replay flows into "One casino. Three countries…". ✓
- **No new facts or numbers** in the ending, no unexplained jargon, no claims about named companies, no "thanks for watching", and no voiced follow. ✓
- **Picture:** the verdict and action cards sit over the three checkout phones, whose highlight keeps scanning (live). The end card shows the takeaway, cycling chips and "Follow for one of these every day" (on screen only). TTS_TAIL=1.2 gives a 1.4 s tail after the last word. ✓

## Sources
- Dutch Payments Association (Betaalvereniging), iDEAL 71% / credit card 8% in 2025: https://www.betaalvereniging.nl/en/news/more-online-product-purchases-less-spending-on-travel-and-events-in-2025/ · NielsenIQ: https://nielseniq.com/global/nl/news-center/2026/meer-online-productaankopen-minder-uitgaven-aan-reizen-en-evenementen-in-2025/
- UK Gambling Commission, credit-card ban from 14 April 2020: https://www.gamblingcommission.gov.uk/news/article/gambling-on-credit-cards-to-be-banned-from-april-2020 · Pinsent Masons: https://www.pinsentmasons.com/out-law/news/regulator-confirms-credit-card-ban-for-gambling
- Australia, 11 June 2024 ban on credit cards and digital currency for online wagering: https://igamingbusiness.com/legal-compliance/australia-credit-card-gambling-ban-comes-into-effect/ · https://www.financemagnates.com/fintech/australia-bans-credit-card-and-crypto-payments-for-online-gambling/ · ACMA: https://www.acma.gov.au/credit-ban
- GGL player FAQ (cross-provider monthly limit, € 1 to € 1,000): https://gluecksspiel-behoerde.de/images/pdf/2023.11.16%20-%20FAQ_Spieler_englisch.pdf · CasinoBeats: https://casinobeats.com/2023/10/30/ggl-cross-provider-deposit-limits-qa/
- Orchestration, routing and failover: https://primer.io/blog/payment-orchestration-for-igaming · https://stripe.com/en-gb/resources/more/payment-failover
- Reconciliation: https://juspay.io/blog/payment-reconciliation-across-multiple-psps-architecture-that-proves-every-rupee · https://stripe.com/en-gb/resources/more/payment-reconciliation-101 · https://docs.hyperswitch.io/about-hyperswitch/payments-modules/reconciliation-product/example-e-commerce

`projects/2026-12-02-payment-orchestration-markets/FACTS.md` logs every claim with its exact quoted wording.

## Claims to double-check before posting
- **71% iDEAL is for all Dutch online purchases** (the Thuiswinkel Markt Monitor, run by NielsenIQ), not for gambling deposits. The screen says so. The two sources are the Betaalvereniging and NielsenIQ, which report the same study, so they aren't fully independent. iDEAL is also migrating to Wero (from 2026 to end-2027), which may change future figures.
- **Germany's €1,000 is the normal maximum**, not an absolute cap. Higher limits exist in some cases (about 300,000 players, per GGL as reported), which is why the script says "normally".
- **The ACMA's own page returned 403** to the fetcher. The Australia facts rely on iGaming Business plus Finance Magnates, with ACMA confirmed via search excerpt.
- **Orchestration, failover and reconciliation descriptions come from vendor material** (Primer, Stripe, Juspay, Hyperswitch). They describe standard practice, and the screen calls it a typical architecture. "Every day" for reconciliation is typical practice, not a rule.
- **Brazil was deliberately left out.** Provisional Measure 1.394/2026 (25 Sep 2026) suspended online betting, and its status is disputed.

## Labelled examples on screen
The phone checkouts (method lists and order) are marked "illustrative checkouts" and "method order is illustrative". Provider A–F, the approval odds (82/91/76%), the health graph, the German Site A–D amounts (€400/€350/€250/+€50), the dep_101–104 IDs, batch 7, and every euro amount in the reconciliation (€1,240 / €18.60 / €40 / €1,181.40 / €1,169 / −€12.40) are labelled "example". No brand logos appear. iDEAL appears as plain text only.

## Style choice
I used **Dark Tech Keynote** (`templates/dark-keynote`). This is a how-it-works systems explainer: checkout mock-ups, a hub-and-spoke orchestrator, routing bars, a failover health graph, three-way reconciliation columns and a bank-line equation all suit a near-black stage with one orange accent. Caption News fits single-number news better. The drawing kit (panels, icons, presenter tile, toast captions) is reused from the 28 Nov dark-keynote project, and all 12 scenes are new. The presenter tile is 330 px (17% of the height). Captions sit in the toast at y ≈ 1330–1460, above the bottom 20%.

## Setup / pipeline notes
- `sh setup.sh` completed cleanly with no fixes needed. Renders ran with `CHROME=/opt/pw-browsers/chromium`.
- Voice check: the first take of the verdict ("What you're offered is set by local law") was heard as "which are offered". I reworded it to "Local law decides what you can pay with", and it was heard correctly. Every other line was correct ("iDEAL" was heard as "ideal", which is fine).
- I lowered `TTS_TAIL` to 1.2, so the video ends 1.4 s after the last word (the rule is ≤ 1.5 s).
- Stills review (one pass): removed a "BANNED" stamp that overlapped the 14 APR 2020 date, and replaced moving dots that crossed the LUGAS label with a pulsing outline.

## Needs your attention
- **Topic sheet:** mark row 3 ("How to design payment orchestration for multiple markets") **Done** and add the video link yourself. This session can't write to Google Sheets. Rows 1 and 2 still need the same. The next sheet day (4 Dec) should take row 4 ("Bonus abuse as a data and platform problem").
