# FACTS: 2027-01-10-six-supplier-tests

Topic-sheet row 17: "How to evaluate a third-party iGaming integration". Checked 28 Dec 2026 (UTC). Text in "quotes" is source wording as returned when the page was read; the rest is our summary. The mechanism lines are explanation; the only figures are the uptime sums.

## Figures
1. **99.9% uptime still allows about 43 minutes down in a thirty-day month.**
   - Google SRE book, availability table, https://sre.google/sre-book/availability-table/ : 99.9% row: "8.76 hours" per year, "43.2 minutes" per month.
   - Microsoft Azure Well-Architected, https://learn.microsoft.com/en-us/azure/well-architected/reliability/metrics : "99.90% | 10.10 minutes | 43.20 minutes | 8.76 hours" (week, month, year).
   - Arithmetic: 30 days × 24 × 60 = 43,200 minutes; 0.1% = 43.2.
   - Same point in an iGaming supplier guide (Mail & Guardian partner content, 24 Jun 2026): "99.9% uptime" allows roughly 44 minutes a month (longer average month). https://mg.co.za/partner-content/2026-06-24-igaming-software-supplier-guide-how-to-evaluate-b2b-partners/
2. **When every link must work, availabilities multiply.**
   - AWS Reliability Pillar, https://docs.aws.amazon.com/wellarchitected/latest/reliability-pillar/availability.html : "Where such hard dependencies occur, the invoking system's availability is the product of the dependent systems' availabilities."
   - Microsoft (same page as above): "A composite SLO value is a product distribution of the contributing factors." and "Include external services and shared platform components in composite SLO calculations when those dependencies directly affect the customer experience".
3. **Five suppliers at 99.9% allow about three and a half hours down a month.** Our own sum from facts 1 and 2, labelled "example" on screen: 0.999^5 = 0.99501, so 0.499% of 720 hours = 3.59 hours. With no overlap at all: 5 × 43.2 = 216 minutes = 3.6 hours. "Allow" is a ceiling, not a forecast, and assumes failures are independent. Five is an example, not a claim about any platform.

## Claims
4. **Miss the target and you usually get a bill credit, not lost revenue.**
   - AWS Compute SLA, https://aws.amazon.com/compute/sla/ : credits of 10%, 30% or 100%; "this SLA sets forth your sole and exclusive remedies".
   - Google Compute Engine SLA, https://cloud.google.com/compute/sla : "This SLA states Customer's sole and exclusive remedy for any failure by Google to meet the SLO."
   - Mail & Guardian guide: service credits applied to future invoices may not offset lost revenue during peak traffic (summary).
   - These are cloud contracts; terms vary, so the script says "usually".
5. **Ask for the outage history.** Stripe payments RFP guide, https://stripe.com/guides/payments-rfp-evaluation-criteria : "Ask for hard numbers: historical uptime, SLAs, and how they handle redundancy." FintechSpecs, https://fintechspecs.com/blog/how-to-evaluate-fintech-vendors/ : "Ask for incident postmortems from the past 12 months."
6. **Send the same bet twice; money moves once.** Stripe API docs, https://docs.stripe.com/api/idempotent_requests : "safely retrying requests without accidentally performing the same operation twice". Track360 iGaming API checklist, https://track360.io/blog/igaming-platform-api-integration-checklist-2026 : "Idempotency is the mechanism that converts at-least-once delivery into exactly-once accounting."
7. **Make a call fail on purpose in the test copy.** Track360: "A sandbox that only produces successful flows validates nothing that matters." Fluid Payments operator checklist, https://fluidpayments.io/articles/igaming-payment-providers-evaluation-checklist/ : asks whether the sandbox covers "3DS challenges, retries, partial failures."
8. **One trace ID through both systems.** W3C Trace Context, https://www.w3.org/TR/trace-context/ : the trace-id "is used to uniquely identify a distributed trace through a system"; without it, traces from different vendors "cannot be correlated as there is no shared unique identifier". Also standard practice in OpenTelemetry.
9. **Export, match to your ledger, and take it when you leave.** FintechSpecs: "Can you export your full transaction history, customer records, and ledger data in a standard format on demand?" Mail & Guardian: "Missing exit clauses – what happens to your player data if the relationship ends?" Stripe guide: "payout reports that tie every deposit back to individual transactions and fees."
10. **Signed messages; swap a key without going offline.** Stripe webhooks, https://docs.stripe.com/webhooks : "Without verification, an attacker could send fake webhook events to your endpoint"; rolling a secret can keep the old one valid for a time, and "During this time, multiple secrets are active for the endpoint." Track360: "Require a signature over the raw request body"; keep the previous secret valid during rotation (summary).
11. **Call support late at night before you sign.** Alternative Payments, https://www.alternativepayments.io/resources/non-negotiable-checklist-for-payment-platform-support : "Ask a question late at night. Reach out during peak hours." FintechSpecs: "open a pre-sales technical support ticket before you sign." Mail & Guardian: "24/7 availability (actual response, not just ticketing)". Saturday night is our example.
12. **Time limits, backups, hide one feature.** Google SRE book, https://sre.google/sre-book/addressing-cascading-failures/ : "It's usually wise to set a deadline." AWS (as above): two independent 99.9% components in parallel give 99.9999%; a soft dependency is one "where a failure of the dependent system is compensated for in the application".

## Background, not in the script
- GB Gambling Commission LCCP 1.1.2: "Licensees are responsible for the actions of third parties with whom they contract".

## Illustrative values on screen (labelled "example")
Bet #C3, €2 stake, €100/€98 balances, trace #T9, rounds and amounts in the export, supplier names (by role only), the outage calendar and the support-call timer.
