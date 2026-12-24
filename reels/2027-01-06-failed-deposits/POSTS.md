# POSTS: 2027-01-06-failed-deposits

Topic-sheet tech explainer (row 15): the four places a casino deposit fails, why a blind retry makes it worse, and how to recover good deposits while the fraud checks stay on. Facts: `projects/2027-01-06-failed-deposits/FACTS.md`.

## Instagram Reel

**Caption**

"Declined" is one word for four very different failed deposits. 💳

Where a deposit dies:
1. The cashier: a mistyped card number or an expired date.
2. Your own risk engine: your fraud check blocked it, not the bank.
3. The payment provider: a timeout, which means "don't know", not "no".
4. The player's bank: low funds means not now, a stolen card means never.
The fix: give every failure a reason, resend a timeout with the same payment ID, show the bank's check instead of an error, and tune one fraud rule at a time.

Save this for your next decline review, or send it to whoever owns your cashier.
Where do most of your deposits die: form, risk engine, provider or bank?

18+ · educational, not gambling advice

#igaming #payments #paymentorchestration #fraudprevention #onlinecasino

**Cover text options (≤ 6 words):**
1. Deposit failed. Who said no? ← used on `cover.png`
2. The bank never saw it?
3. Four failures, one word: declined

**Reel cover:** `reels/2027-01-06-failed-deposits/cover.png` (grid crop: `cover-grid-3x4.png`).

**Alt text:** A cut-paper explainer with a cartoon host. A €50 deposit slip travels through four stops (cashier, risk engine, payment provider, bank) and fails at each one for a different reason. All four failures drop into one bucket marked "declined", then the fixes are shown: a reason for each failure, one payment ID, the bank's own check, and fraud rules that stay on.

## X (Twitter)

**Main post (with the video uploaded natively):**
Your deposit failed. The bank may never have seen it.

It can die in four places: the form, your risk engine, the payment provider or the bank.

Don't loosen the fraud checks. Find out who said no.

18+ · educational, not gambling advice

**Reply 1:** Sources: Stripe on how declines work https://docs.stripe.com/declines/how-declines-work · Adyen on safe retries https://docs.adyen.com/development-resources/api-idempotency

**Reply 2:** One thing to do this week: split your "declined" number into four. Form errors, your own blocks, timeouts, bank declines. Each one has a different fix.

**Alternative hooks (A/B):**
- A timeout isn't a no. It's a don't know.
- The bank didn't block that deposit. Your own rule might have.

## YouTube Shorts

**Title:** Failed deposits: 4 reasons, only 1 is the bank

**Description:**
A casino deposit can fail in four places, and only one of them is the bank. Here's how to recover good deposits while the fraud checks stay on.
18+ · educational, not gambling advice.

Place one is the cashier: a mistyped card number or an expired date. Place two is your own risk engine, which can block a deposit before the bank sees it. Place three is the payment provider: a timeout means nobody knows yet whether the money moved. Place four is the player's bank, where low funds means not now and a stolen card means never. Retrying a stolen card can cost a card network fee, and retrying a timeout blindly can charge the player twice. The fix: give every failure a reason, resend a timeout with the same payment ID, send new deposits to a backup when a provider is down, show the bank's check instead of an error, and review fraud rules one by one. Banks don't always share the exact reason, so some declines will stay generic. The amounts, scores and IDs shown are examples.

Sources:
Stripe, How declines work: https://docs.stripe.com/declines/how-declines-work
Adyen, API idempotency: https://docs.adyen.com/development-resources/api-idempotency

#Shorts #iGaming #Payments #FraudPrevention

## Posting time
- Europe/London: 13:00 · US Eastern: 08:00 (B2B audience; a working day is better than the Christmas holiday).
