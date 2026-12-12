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
| 11 | OpenAI confirmed Sam Altman's was one; outlets couldn't verify the others | AJ, AP (ABC), IBT via WIRED: OpenAI confirmed Altman was affected and his passport was replaced. AP: authenticity "has not been verified". CNBC: "has not independently verified". AJ: "has not been able to verify". | Confirmed. **No other person is named in the reel.** |
| 12 | Nigeria confirmed a breach | AP: the government "confirmed a large-scale breach of its migration database". NIS: a "cyberattack" that "occurred in 2025, during a period of system upgrades and maintenance". PT: Interior Minister Tunji-Ojo, "When we detected the legacy vulnerability in 2025, we immediately fixed all leakages." | Confirmed |
| 13 | Britain says it's urgently investigating | AP: the UK government is "urgently investigating a potential breach of British nationals' data from international databases". AJ, BU. | Confirmed. **Don't name the UK official** (AP versions disagree). |
| 14 | Identity vendors warn a real document alone isn't proof anymore | BU: Torsten George (ID Dataweb), "possession of a legitimate identity document or accurate personal information is no longer sufficient proof". Bojan Simic (Hypr) on resets by passport number and date of birth. | Vendor opinion, voiced as "identity vendors warn". |
| 15 | Be wary of messages quoting your details (CTA) | AP (ABC): the NCSC warned scammers could exploit the news. AP: Privacy International warned of identity theft and financial fraud. | General caution, not an official instruction. |

**Explanation, not a claim:** "a passport scan is how betting and banking apps check who you are" (KYC document checks) and "more checks add a live face" (liveness checks; see the 2026-12-18 Buenos Aires reel).

## Do not say (from the fact-check)
- That Gates, Harry, Meghan or other named people were "hacked" or confirmed affected. Only Altman is confirmed, by OpenAI.
- A grand total of records. Totals are inconsistent across outlets.
- Nigeria's international-passport figure (830,000 vs 370,000 conflict).
- Fingerprints as confirmed.
- That data was stolen, sold or misused. There's no evidence; OpenAI saw no sign of misuse.
- The UK minister's name, or the researcher's past conviction (one second-hand source).
- Nigeria's "72 million attack attempts" (the government's own figure).
- Any personal detail from the images. Don't show any passport image, even redacted; draw generic "PASSPORT · example" cards.
