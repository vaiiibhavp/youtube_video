# FACTS: 2027-01-04-four-supplier-keys

Topic-sheet row 14, "Cybersecurity across the iGaming supplier chain": "Discuss how operators, platform providers, game studios, payment vendors, and identity providers share risk." The reel teaches the mechanism. It uses one real case as a proof point.

## Claims (script / screen → sources)

| # | Claim | Sources | Wording in sources |
|---|---|---|---|
| 1 | "In 2025, a researcher reported a hole in one supplier's casino software." | heise online, March 2025: https://heise.de/-10317086 · iGaming Business, 21 Mar 2025: https://igamingbusiness.com/tech-innovation/cybersecurity/merkur-player-data-breach-cyber-security-questions/ | heise: "The Merkur Group uses portal software from the Maltese company 'The Mill Adventures' in its casinos."; the interface was "inadequately protected"; "A GraphQL interface is used there, which also allows nested retrievals of several objects at the same time." iGB: the researcher (Lilith Wittmann) could access the data "through a GraphQL query"; the supplier called it "an unprecedented event for our systems and we took immediate action to address the issue." |
| 2 | "Data on over 800,000 players … was reportedly within reach" (screen: "800,000+ players' data, reportedly within reach") | heise (as above) · iGB (as above) · Gambling News: https://www.gamblingnews.com/news/merkur-information-leak-raises-concern-over-data-protection/ | heise: "over 800,000 people in total". iGB: "over 800,000 people's data". Gambling News: "estimated number of 800,000 individuals", "unverified". |
| 3 | "across three brands" | heise · iGB | heise: "Slotmagie, Crazybuzzer and Merkurbets". iGB names the same three, all operated by Merkur Group. |

**Hedges.** The 800,000 figure comes from the researcher; the operator hasn't confirmed it, so the script says "reportedly" and "reported". Data being *reachable* by a researcher isn't the same as data being stolen, so the reel says "within reach", never "stolen" or "leaked". The companies aren't named in the voice, on screen or in the posts.

## Mechanism references (explanation, checked against standards and vendor docs)
- **Platform provider runs accounts + wallet for many brands:** the case above, and the 2027-01-01 reel's FACTS.
- **A studio's game messages debit and credit the operator's wallet, and are signed:** seamless-wallet callback docs, https://ruby-integration-docs.pages.dev/docs/seamless-wallet/callback-spec ("Called when a player places a bet"; "Called when a player wins or a settlement occurs"; "HMAC-SHA256 signature headers"). Whoever holds the signing key can sign a message, so a stolen key could fake a win.
- **Payment vendor tells the cashier that money landed, and that message can be forged:** Stripe webhook docs, https://docs.stripe.com/webhooks ("Without verification, an attacker could send fake webhook events to your endpoint to trigger actions like fulfilling orders, granting account access, or modifying records. Always verify…"; "You can also use the API to retrieve any missing objects", which is the second lookup).
- **Don't trust a supplier's message by itself:** OWASP API10:2023 Unsafe Consumption of APIs, https://api-security.owasp.org/editions/2023/en/0xaa-unsafe-consumption-of-apis ("Developers tend to trust data received from third-party APIs more than user input."; "Always validate and properly sanitize data received from integrated APIs before using it.").
- **Smaller keys, expiry, revocation:** OWASP Secrets Management Cheat Sheet, https://cheatsheetseries.owasp.org/cheatsheets/Secrets_Management_Cheat_Sheet.html ("scope newly created credentials to the minimum privileges required"; "Enforce explicit validity bounds and time-to-live (TTL) leases where supported"; "Explicitly and immediately revoke secrets when they are no longer required"). UK NCSC supply chain guidance: supplier access "should be limited on a 'least privilege' basis", https://www.ncsc.gov.uk/collection/supply-chain-security/principles-supply-chain-security/ii-establish-control
- **"You can't reset a face":** plain explanation; biometrics can't be reissued the way a password can.

## Labelled "example" / illustrative on screen
- Wallet and cashier amounts (€10, −€1, +€5, +€5,000, €5,014, €100 to €9,100, "in the bank €0"), "yes, €100", studios A–D, brands A–F and the expiry dials. "Four suppliers" counts the four supplier types in the topic-sheet row; it isn't a statistic.

## Not used
- **"The brands went offline."** heise links it to the hole, but Gambling News reports the operator said the takedown wasn't related. Conflicting, so cut.
- **"Over one million customers"** (Teiss, a law-firm page): conflicts with 800,000.
- **Caesars 2023 (outsourced IT support vendor, SEC 8-K):** well sourced, but one case is enough.
- **Optimizely (Nov 2026):** already the 29 Nov reel.
