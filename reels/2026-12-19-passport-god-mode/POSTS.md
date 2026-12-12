# POSTS: 2026-12-19-passport-god-mode

Security story. Every claim below is in `projects/2026-12-19-passport-god-mode/FACTS.md`. The named people are described the way the outlets describe them: redacted images in the researcher's post *appear to show* their passports or visa applications, and none were independently verified. Only Altman's is confirmed (OpenAI says his passport has since been replaced). No real passport images are used; the documents on screen are generic paper illustrations.

## Instagram Reel

**Caption**

A researcher says any password worked on a login page guarding Nigeria's passport system 🔓

He found it with a simple web search, and presented it at Black Hat Europe on 10 December.
Flaw 1: the login check ran in the browser, so changing that code turned a failure into a success.
Flaw 2: open APIs. In Zambia, a passport search by name needed no login.
Flaws 3 and 4: Fiji's system sent back its own verification codes, and in Ghana one request created a super admin, he says.
Six countries' immigration systems: Nigeria, Ethiopia, Fiji, Sri Lanka, Zambia, Ghana. His redacted images appear to show passports or visa applications of Prince Harry, Meghan, Prince Edward, Bill Gates, Sam Altman, Emmanuel Macron, Narendra Modi, Tony Blair, Boris Johnson and Angelina Jolie. Outlets couldn't verify them.
He says every flaw is now fixed. Nigeria confirmed a breach; the UK is investigating.

Send this to the developer on your team. Which flaw surprised you most: 1, 2, 3 or 4?

#cybersecurity #databreach #passport #infosec #appsecurity

**Cover-text options (≤ 6 words)**
1. Any password worked ← used on the cover
2. 4 flaws, 6 borders
3. The browser decided who got in

**Reel cover:** use `cover.png` (the 3:4 grid crop is `cover-grid-3x4.png`).

**Alt text:** A cut-paper animated explainer with a cartoon host in glasses. An admin login card accepts every password, code on a phone screen decides the login, open data pipes leak redacted records, and generic redacted passport cards are labelled with the names reported in the researcher's post.

## X (Twitter)

**Main post (upload the video natively)**
Any password worked. A researcher says a login page guarding Nigeria's passport system decided logins in the browser, and open APIs exposed immigration data in six countries. He says all flaws are now fixed; Nigeria confirmed a breach. #infosec

**Reply 1**
Sources:
Eaton Zveare, God Mode at the Border (10 Dec 2026): https://eaton-works.com/2026/12/10/god-mode-at-the-border/
The Record (11 Dec 2026): https://therecord.media/passport-systems-breached-hacked-researcher-eaton-zveare

**Reply 2**
The lesson for anyone building a login: the server decides who's in, on every request. Never trust a pass/fail result computed in the user's browser, and never ship an API that answers without authentication.

**Alternative hooks (A/B)**
- One web search found Nigeria's passport back office. The login trusted the browser.
- Six countries' immigration systems, four basic mistakes.

## YouTube Shorts

**Title:** Passport data breach: any password worked

**Description:**
How a security researcher says he got into the immigration systems of six countries: login checks that ran in the browser, and APIs that answered without a login.

Eaton Zveare presented "God Mode at the Border" at Black Hat Europe in London on 10 December 2026. He says he found Nigeria's passport back office with a web search for an admin login page, and that the login's pass-or-fail check ran in code in the browser. Other systems had APIs that needed no login: in Zambia, a passport search by name. He describes flaws in Nigeria, Ethiopia, Fiji, Sri Lanka, Zambia and Ghana, including 2.47 million Nigerian domestic passport applications and 1.3 million Ethiopian e-visa applications. Redacted images in his post appear to show the passports or visa applications of public figures, including Prince Harry, Meghan, Prince Edward, Bill Gates, Sam Altman, Emmanuel Macron, Narendra Modi, Tony Blair, Boris Johnson and Angelina Jolie. Outlets could not verify them, and OpenAI said Altman's passport has since been replaced. He says he reported the flaws starting in December 2025 and that all are now fixed. Nigeria confirmed a breach, and the UK government said it is urgently investigating.

Sources:
Eaton Zveare: https://eaton-works.com/2026/12/10/god-mode-at-the-border/
The Record: https://therecord.media/passport-systems-breached-hacked-researcher-eaton-zveare

#Shorts #CyberSecurity #DataBreach #InfoSec

## When to post
- Africa/Lagos (story market): 18:00–20:00 WAT.
- Europe/London: 17:00–19:00 GMT.
- US Eastern: 12:00–14:00 ET.
- If marked ready, the publish workflow posts at 05:37 UTC (06:37 Lagos, 11:07 IST).
