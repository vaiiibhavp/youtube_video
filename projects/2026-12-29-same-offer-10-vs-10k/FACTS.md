# FACTS: 2026-12-29-same-offer-10-vs-10k

Creator-requested tech explainer (18 Dec 2026): "Why are you giving your $10 depositor and $10,000 depositor the same offer?" The reel teaches a mechanism (event stream → player profile → segments → offer engine, with responsible-gambling and source-of-funds gates and a control group). All amounts and values on screen ($10, $10,000, "100% bonus up to $100", player 4821, bar lengths) are illustrative and labelled "example". There is one sourced proof point.

## Sourced claims

| # | Claim | Sources | Exact wording |
|---|---|---|---|
| 1 | Entain was ordered to pay A$185 million in Australia (AML case that included high-risk customers it did not properly monitor) | AML Intelligence, 10 Dec 2026, https://www.amlintelligence.com/2026/12/latest-court-confirms-123m-penalty-for-gambling-giant-entain-over-australian-aml-breaches/ ; Gaming Intelligence, 10 Dec 2026, https://www.gamingintelligence.com/legal/239698-federal-court-approves-entains-settlement-with-austrac/ ; Truth Technologies (cites AUSTRAC release and [2026] FCA 1919), https://truthtechnologies.com/entain-austrac-penalty-185-million/ | AMLI: "Australia's Federal Court has ordered gambling giant Entain to pay A$185 million"; TT: "AUSTRAC says Entain admitted that it failed to appropriately monitor and manage 17 high-risk customers." (Full sourcing in `projects/2026-12-28-entain-vip-fine/FACTS.md`.) |

## Mechanism references (explanation, not claims)
- **High-value / VIP incentives need checks:** UK Gambling Commission, High value customers industry guidance (published 30 Sep 2020, updated 22 Dec 2020): https://www.gamblingcommission.gov.uk/manual/high-value-customers-industry-guidance/high-value-customers-industry-guidance-high-value-customer-reward-programmes — incentives for customers "designated by the licensee as 'high value', VIP or equivalent … must be offered in a manner which is consistent with the licensing objectives"; source-of-funds checks "should provide clarification over the actual source of the funds used to gamble". iGaming Business, "GC sets out new VIP controls for operators": https://igamingbusiness.com/legal-compliance/regulation/gc-sets-out-new-vip-controls-for-operators/ . The script frames the gates as an engineering recommendation ("the offer engine needs gates"), not as a legal requirement in every market.
- **Event stream → player profile → segments → offer engine:** standard CRM / customer-data-platform design (events keyed to a player ID, an aggregated profile per player, rule- or model-based segments, a decision step that picks an offer under budget and wagering constraints).
- **Control group (holdout):** standard incrementality testing — withhold the offer from a random slice and compare outcomes.

## Not used
- No market statistics, conversion rates or bonus-cost figures (none needed; all on-screen values labelled "example").
