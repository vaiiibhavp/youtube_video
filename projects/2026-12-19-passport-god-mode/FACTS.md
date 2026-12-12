# FACTS: 2026-12-19-passport-god-mode

**Story:** security researcher Eaton Zveare presented "God Mode at the Border" at Black Hat Europe 2026 in London on 10 Dec 2026, and published it on his blog the same day. He describes access-control flaws in the immigration and visa systems of six countries. He says he reported them (starting December 2025) and that all are now fixed.

**Topic pointer:** the creator shared an Instagram reel by another account (@ezsnippet, 11 Dec 2026, Hinglish caption about a hacker reaching Sam Altman's and Bill Gates's passports). We used it only as a pointer. The script, framing and visuals are our own, and we don't re-voice or copy that reel.

## Sources (all read on 12 Dec 2026)
- **ZV:** Eaton Zveare, "God Mode at the Border: Compromising Global Passport, Visa, and Immigration Systems", 10 Dec 2026. https://eaton-works.com/2026/12/10/god-mode-at-the-border/
- **CNBC:** Elsa Ohlen, 11 Dec 2026. https://www.cnbc.com/2026/12/11/passport-data-cyber-hack-altman-gates-royals.html
- **REC:** The Record, Suzanne Smalley, 11 Dec 2026. https://therecord.media/passport-systems-breached-hacked-researcher-eaton-zveare
- **AJ:** Al Jazeera (with AP), 12 Dec 2026. https://www.aljazeera.com/news/2026/12/12/harry-meghan-altman-what-we-know-about-the-global-passport-data-exposure
- **AP:** NBC News / Philadelphia Inquirer / ABC News, 11 Dec 2026. These are the same AP story, counted as one source. https://www.nbcnews.com/world/africa/nigeria-confirms-data-breach-passports-royals-appear-posted-online-rcna614039
- **IBT:** IBTimes UK, 10 Dec 2026. https://www.ibtimes.co.uk/immigration-system-security-flaws-expose-millions-records-1838012
- **PT:** Premium Times Nigeria, 12 Dec 2026. https://www.premiumtimesng.com/news/headlines/931883-nigerian-govt-blames-past-administration-for-immigration-data-breach.html
- **BU:** Biometric Update, 11 Dec 2026. https://www.biometricupdate.com/202612/nigeria-confirms-border-system-breach-as-uk-investigates-passport-data-exposure

| # | Claim (script / screen) | Sources and wording | Status |
|---|---|---|---|
| 1 | A login page guarding Nigeria's passport systems accepted any password | ZV (Nigeria BMIS): "you could 'log in' using any credentials and it would always consider it a successful login". REC: "flaws in web code on the login pages" of Nigeria's "back-office passport system". | Confirmed (researcher + REC). Voiced as his finding. |
| 2 | Found with a web search for an admin login page | REC: the search was for "backoffice admin login". CNBC: his research began when a Bing search turned up Nigeria's passport admin portal. | Confirmed |
| 3 | Mistake one: the login check ran in the browser, and changing that code turned a failure into a success ("he says") | ZV: "I modified the Keycloak code to essentially replace the failure path code with success path code." REC: "flaws in web code on the login pages". CNBC: "basic weaknesses in how systems verified user identities and controlled access". | Mechanism from the researcher (voiced "he says"); outlets confirm the class of flaw. |
| 4 | Mistake two: some APIs needed no login at all | AJ: "sometimes without needing to log in". REC: Zambia's was a "vulnerable web application programming interface"; "Anyone could search by name and find passport numbers". AP: "newly discovered API vulnerabilities". ZV (Ghana): "all the APIs were unauthenticated". | Confirmed |
| 5 | Six countries: Nigeria, Ethiopia, Fiji, Sri Lanka, Zambia, Ghana | ZV, AJ, REC, IBT, CNBC | Confirmed |
| 6 | Nigeria: 2.47 million domestic passport applications | ZV, REC, AJ, IBT | Confirmed |
| 7 | Ethiopia: 1.3 million e-visa applications | ZV, AJ, REC, IBT | Confirmed |
| 8 | He says he could approve or deny visas and change visa fees | CNBC, AJ, REC, ZV | Confirmed (his claim, reported by outlets) |
| 9 | Reported starting December 2025; all now fixed ("he says") | ZV: reported to a contact at US CISA on 8 Dec 2025; "All vulnerabilities are fixed. There is no active threat." CNBC: fixed after disclosure. AJ: "had since been addressed". REC: found in fall 2025. | Confirmed as his account. Nigeria says it fixed its flaws in 2025 (PT). |
| 10 | He published redacted images of famous passports to show the risk is real | AP: to "show how the impact is not theoretical". CNBC and AJ report the published images. | Confirmed (AP + CNBC/AJ) |
| 11 | OpenAI said Altman's passport has since been replaced; outlets couldn't verify the images | AJ, AP (ABC), IBT via WIRED: OpenAI confirmed Altman was affected and his passport was replaced. AP: authenticity "has not been verified". CNBC: "has not independently verified". AJ: "has not been able to verify". | Confirmed. |
| 12 | Nigeria confirmed a breach | AP: the government "confirmed a large-scale breach of its migration database". NIS: a "cyberattack" that "occurred in 2025, during a period of system upgrades and maintenance". PT: Interior Minister Tunji-Ojo, "When we detected the legacy vulnerability in 2025, we immediately fixed all leakages." | Confirmed |
| 13 | Britain says it's urgently investigating | AP: the UK government is "urgently investigating a potential breach of British nationals' data from international databases". AJ, BU. | Confirmed. **Don't name the UK official** (AP versions disagree). |
| 14 | Flaw three (Fiji): the system sent back the very codes meant to verify users ("he says") | ZV (Fiji ImmiHub): verification codes, CAPTCHA answers and 2FA codes were returned in API responses. IBT (via WIRED): Fiji's flaws, with Fiji CERT confirming the fix. | Researcher's write-up, voiced "he says"; the outlet confirms the Fiji flaws and the fix. The code on screen ("481920") is labelled example. |
| 15 | Flaw four (Ghana): one request created a super admin account ("he says") | ZV: "all the APIs were unauthenticated"; "This account could then be used to log in as Super Administrator!" AJ: Ghana's Cyber Security Authority says the flaw was in a former system that has since been replaced. | Researcher's write-up, voiced "he says"; AJ confirms the Ghana system and its replacement. The request on screen is labelled example. |
| 16 | Redacted images in his post appear to show the passports or visa applications of: Prince Harry, Meghan, Prince Edward, Bill Gates, Sam Altman (passports); Emmanuel Macron, Narendra Modi (visa applications); Tony Blair, Boris Johnson, Angelina Jolie (passport details) | Al Jazeera (11 Dec): "appeared to show Britain's Duke and Duchess of Sussex, Harry and Meghan, as well as Prince Edward, OpenAI CEO Sam Altman, Microsoft cofounder Bill Gates and President Emmanuel Macron of France"; "India's Prime Minister Narendra Modi … actress Angelina Jolie were also shared on Zveare's website"; "Passport details of former British Prime Ministers Boris Johnson and Tony Blair". Fox News: Harry and Meghan's passports "were posted to the website"; "what appeared to be Prince Edward's unsigned passport"; "purportedly shows an image of Altman's United States passport"; Macron "appeared with a visa application"; Modi "with an alleged visa application"; "former UK Prime Ministers Boris Johnson and Anthony Blair"; Jolie in the lede. CNBC: Altman, Gates; "visa applications of … Emmanuel Macron, Narendra Modi and Tony Blair". Zveare's post names Harry, Meghan, Prince Edward, Altman, Gates and Modi. | Each name in ≥2 outlets. Voiced as "appear to show"; on screen as generic redacted paper documents with name labels and "not independently verified". **The real images are not used.** Names in only one source (e.g. Steinmeier) or only in page summaries (e.g. Kamala Harris, Hillary Clinton, Jill Biden, David Hasselhoff, Steve Harvey) are left out. |

**Explanation, not a claim:** "the pass/fail check ran in code on his own screen" (client-side authentication), "API = the data pipe behind a website", and the CTA "make every check on the server" (standard practice: OWASP Top 10 A01 Broken Access Control, A07 Identification and Authentication Failures).


## Do not say (from the fact-check)
- That the named people were "hacked" or confirmed affected. Only Altman's passport is confirmed (OpenAI: replaced). Every other name is "appear to show", unverified.
- A grand total of records. Totals are inconsistent across outlets.
- Nigeria's international-passport figure (830,000 vs 370,000 conflict).
- Fingerprints as confirmed.
- That data was stolen, sold or misused. There's no evidence; OpenAI saw no sign of misuse.
- The UK minister's name, or the researcher's past conviction (one second-hand source).
- Nigeria's "72 million attack attempts" (the government's own figure).
- Any personal detail from the images. **Don't show the real passport images**, even redacted, and no frames from other creators' posts. Draw generic redacted paper documents with name labels.
