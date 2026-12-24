# FACTS: 2027-01-06-failed-deposits

Topic-sheet row 15, "How to reduce failed deposits without weakening fraud controls": "Cover decline analysis, payment retries, routing, authentication friction, and separating technical failures from issuer declines." The reel teaches the mechanism. **There is no statistic in it.** All pages were read on 24 Dec 2026 (UTC).

## Claims (script / screen → sources)

| # | Claim | Sources | Wording in sources |
|---|---|---|---|
| 1 | "Your deposit failed. The bank **may** never have seen it." / "That no came from you, not the bank." | Stripe, How declines work: https://docs.stripe.com/declines/how-declines-work · Adyen, Payment acceptance rate: https://www.adyen.com/knowledge-hub/payment-acceptance-rate | Stripe: "Payments can also fail because Stripe blocks them or because an API request is invalid. Each case needs a different response"; "When Stripe blocks a payment, it doesn't obtain authorization from the card issuer."; example outcome `"network_status": "not_sent_to_network"`. Adyen: a breakdown by decline code "lets you distinguish between different failure types: hard barriers like insufficient funds, technical failures like network timeouts, and authentication drops at the issuer level." |
| 2 | Low funds "means not now"; a stolen card "means never" | Checkout.com: https://www.checkout.com/blog/post/card-issuer-rejection-explained · PayPal: https://www.paypal.com/us/brc/article/avoid-excessive-retries-penalties | Checkout.com: "A soft decline means there is a problem with the payment, but it may be temporary" (example: insufficient funds); "A hard decline indicates a serious problem and the payment should not be retried." PayPal, Visa category 1 (lists "43 - Pickup card stolen card"): "Do not attempt to reauthorize these transactions." |
| 3 | "Retry a stolen card, and you **can** pay a fee." | PayPal (as above) · Adyen (as above) | PayPal: "Fees will be applied on any retries for Cat 1 declines." Adyen: Visa rule, "Hard declines (Category 1: closed accounts, stolen cards)", trigger "From the first retry attempt". |
| 4 | A timeout is a "don't know"; a blind retry "can" charge twice | Stripe engineering: https://stripe.com/blog/idempotency · DZone: https://dzone.com/articles/multi-rail-payment-routing | Stripe: a request that fails on a network error can be retried with the same idempotency key, and the customer is charged only once (paraphrase). DZone: "If a network connection drops halfway through a request, your server has no idea whether the card was actually charged. Triggering an immediate client-side retry risks hitting the customer with a duplicate charge." |
| 5 | Resend with the same payment ID; the provider charges once | Adyen API idempotency: https://docs.adyen.com/development-resources/api-idempotency · Stripe (as above) | Adyen: "in the case of a timeout error, it is possible to safely retry sending the same API payment call multiple times with the guarantee that the payment detail will only be charged once." |
| 6 | If the provider is down, send **new** deposits to a backup | Stripe, payment failover: https://stripe.com/en-at/resources/more/payment-failover · DZone (as above) | Stripe: "Once a failure is confirmed, new transactions are routed to a backup processor, gateway, or acquiring path."; "The backup path must support the same payment methods, currencies, compliance rules, and fraud controls as the primary path." DZone: "Never fail over blindly." |
| 7 | If the bank asks for proof, show its check (e.g. fingerprint), then finish the payment | Worldline, soft decline: https://docs.direct.worldline-solutions.com/security-and-risk-management/3d-secure/soft-decline · Adyen 3DS: https://docs.adyen.com/online-payments/3d-secure-for-regulation-compliance · Stripe, card declines: https://docs.stripe.com/declines/card | Worldline: "Resubmitting the transaction while enforcing the challenge flow in the second request" raises the chance it's accepted. Adyen: "The card issuer performs the authentication … using passive, biometric, and two-factor authentication approaches." Stripe: payments can "fail with an `authentication_required` decline code". |
| 8 | Fraud rules can block good players; review rule by rule and tune the one at fault | Stripe, fraud detection and approval rates: https://stripe.com/resources/more/payment-fraud-detection-and-approval-rates · Stripe Radar testing: https://docs.stripe.com/radar/testing | "A false positive, also called a false decline, is a legitimate transaction your system incorrectly declines."; "Rules that account for customer history, product type, or purchase context produce fewer false positives than blanket thresholds."; Radar searches historical payments that match a rule before it's changed. (Explanation of standard practice, one vendor.) |
| 9 | Catch a mistyped number or an expired date in the form | Stripe, How declines work (as above) | An expired card comes back with `"advice_code": "confirm_card_data"`; "an incorrect card number". Checking a card number's format and expiry in the browser is standard form validation. |

## Hedges and simplifications
- **"May", "can":** many failed deposits do reach the bank. The hook says "may".
- **"Four places"** is our way of grouping failures, not an industry statistic.
- **A low-funds decline isn't a green light to hammer the card.** Card networks also cap soft-decline retries. For a deposit, the sensible next step is to tell the player and let them choose.
- **Same ID only works at the same provider.** That's why the script sends only *new* deposits to the backup, never the one that timed out.
- **Issuers often don't give the real reason** (Stripe: "Card issuers categorize most declines as generic"). It's in the YouTube description.

## Labelled "example" on screen
€50, card number, dates, risk scores, IDs #A17, #B01, #B02, rule names, and blocked-player counts.

## Not used
- **Visa's soft-decline retry cap:** sources conflict (15 or 20 in 30 days).
- **Fee amounts per retry:** they vary by region and change often.
