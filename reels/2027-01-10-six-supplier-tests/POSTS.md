# POSTS: 2027-01-10-six-supplier-tests

Topic-sheet tech explainer (row 17): how to evaluate a third-party iGaming integration before you sign. Facts: `projects/2027-01-10-six-supplier-tests/FACTS.md`.

## Instagram Reel

**Caption**

A supplier can go dark 43 minutes a month and still hit its 99.9% uptime target ⏱️

Six tests for any iGaming API integration, before you sign:
1. Uptime: ask for the outage history, not just the percentage.
2. API: send the same bet twice in the test copy. Money should move once.
3. Visibility: break a call on purpose, then find it with one trace ID.
4. Data: export rounds and payments, and match them to your own ledger.
5. Security and support: signed messages, a key you can swap without downtime, and a real engineer on a Saturday night.

The part a demo won't show: five suppliers in a row at 99.9% can add up to about three and a half hours down a month. So plan time limits, a backup, and a way to hide one button.

Save this for your next supplier demo, or send it to whoever signs the contract.
Which of the six would your current supplier fail?

18+ · educational, not gambling advice

#igaming #apiintegration #casinotech #softwareengineering #payments

**Cover text options (≤ 6 words):**
1. 43 minutes offline. Promise kept. (used on `cover.png`)
2. 6 tests before you sign
3. 99.9% isn't a guarantee

**Reel cover:** `reels/2027-01-10-six-supplier-tests/cover.png` (grid crop: `cover-grid-3x4.png`).

**Alt text:** A cut-paper explainer. A clock dial fills with 43 red minutes above a supplier's 99.9% uptime promise. Diagrams show six tests for a supplier integration, five suppliers in a row where one failure blocks a deposit, and a site that keeps running with one button hidden.

## X (Twitter)

**Main post (with the video uploaded natively):**
Your supplier can be offline 43 minutes a month and still keep its 99.9% uptime promise.

Put five of those in a row and it's about 3.5 hours.

Six tests to run before you sign an iGaming integration.

18+ · educational, not gambling advice

**Reply 1:** Sources: Google SRE availability table https://sre.google/sre-book/availability-table/ · AWS on dependent systems https://docs.aws.amazon.com/wellarchitected/latest/reliability-pillar/availability.html

**Reply 2:** The quickest one to run today: send the same bet twice in their sandbox. If the balance moves twice, stop there.

**Alternative hooks (A/B):**
- The demo passed. Now call their emergency line on a Saturday night.
- Miss the uptime target and you usually get a bill credit, not your lost bets.

## YouTube Shorts

**Title:** iGaming API integration: 6 tests before you sign

**Description:**
99.9% uptime still allows about 43 minutes offline in a 30-day month. Here are six tests to run on any iGaming supplier before you sign.
18+ · educational, not gambling advice.

Ask for the outage history, because a missed target usually earns a bill credit, not your lost bets. Send the same bet twice in the test copy and check that money moves once. Break a call on purpose and follow it with one trace ID. Export rounds and payments and match them to your own ledger. Check that messages are signed and that a key can be swapped without going offline. Call the emergency line on a Saturday night. Then do the sum a demo won't show: if a deposit needs five suppliers, each at 99.9%, together they allow about three and a half hours down a month. That is a worked example, not a forecast. The fix is a time limit on every call, a backup for anything that stops money, and a way to hide one button instead of losing the whole site. Names, amounts and IDs on screen are examples.

Sources:
Google SRE, availability table: https://sre.google/sre-book/availability-table/
AWS Reliability Pillar, availability: https://docs.aws.amazon.com/wellarchitected/latest/reliability-pillar/availability.html

#Shorts #iGaming #CasinoTech #API #SoftwareEngineering

## Posting time
- Europe/London: 13:00 · US Eastern: 08:00 (B2B audience; a working day is better than a holiday).
