# CONTENT PACK: 2026-12-19-passport-god-mode ("Any password worked")

**Status:** the content is prepared, but not rendered and not marked ready. The script, voice check, facts and cover text are done. `film/film.js` is still the template's example scenes. Building means writing the scenes below into `film/film.js` and running `sh build.sh projects/2026-12-19-passport-god-mode`.

**Topic:** a researcher's Black Hat Europe talk (10 Dec 2026). Login checks that ran in the browser, and APIs with no login, exposed the passport and visa systems of six countries: Nigeria, Ethiopia, Fiji, Sri Lanka, Zambia and Ghana. Nigeria confirmed a breach, the UK is investigating, and OpenAI confirmed Sam Altman's passport was among the published images. Our angle: what it means for every app that does KYC with a passport scan.

**Source of the idea:** the creator shared an @ezsnippet reel (11 Dec). We use it only as a topic pointer and don't copy its script, wording or visuals.

**Market:** Africa (Nigeria, plus Ethiopia, Zambia and Ghana), with Fiji and Sri Lanka. The last reel (18 Dec) was LatAm, so Africa is fine for rotation.

**Rotation note:** this is a creator-requested reel. The next scheduled run is a topic-sheet day (row 9, "AI in iGaming: useful applications beyond chatbots"). Building this one doesn't change that.

**Style:** paper-cut, with the Lottie host as the only character. Passports are drawn as generic paper cards labelled "PASSPORT · example". No real passport images, faces or names on documents.

## Hook check
- **Candidates:**
  1. *Curiosity gap:* "Any password worked." ← **chosen** (3 words, ends at **1.11 s**)
  2. *Shock number:* "2.47 million passport applications, behind one broken login page."
  3. *Names:* "Sam Altman's passport leaked through an African border system." (rejected: it centres a person, and only Altman is confirmed)
- **Line 2** gives the context: "On the login page guarding Nigeria's passports."
- **Promise (line 3):** "Two mistakes opened six borders. Here's how, and why your apps should care." It ends at **9.44 s**.
- **The loop it opens:** "what were the two mistakes?" Lines 5–6 answer it. The turn (fixed, but published) and the KYC payoff follow.
- **Frame 0:** headline "ANY PASSWORD / WORKED." over a paper login card. The password field fills with random dots, the button flips to "✓ LOGGED IN", and a red "ANY PASSWORD" seal appears.

## Script (voice checked: every line heard as written, 105 s total)
1. Any password *worked.*
2. On the login page guarding Nigeria's *passports.*
3. Two mistakes opened six *borders.* Here's how, and why your apps should care.
4. Security researcher Eaton Zveare found it with a web search for an admin login *page.*
5. Mistake one. The login check ran in the *browser.* He says changing that code turned a failed login into a success.
6. Mistake two. Some APIs, the back doors apps use to fetch data, needed no login at *all.*
7. Six countries. Nigeria, Ethiopia, Fiji, Sri Lanka, Zambia and *Ghana.*
8. In Nigeria alone, 2.47 million domestic passport *applications.* In Ethiopia, 1.3 million e-visa applications.
9. He says he could approve or deny visas, and even change visa *fees.*
10. *(1 s pause: the turn)* Here's the twist. He says he reported the flaws starting in December 2025, and all are now *fixed.*
11. Then he published redacted images of famous passports, to show the risk is *real.*
12. OpenAI confirmed Sam Altman's was one of them. Outlets couldn't verify the *others.*
13. Nigeria confirmed a breach. Britain says it's urgently *investigating.*
14. Why this matters for betting and banking apps. A passport scan is how they check who you *are.*
15. Identity vendors now warn a real document alone isn't proof anymore. That's why more checks add a live *face.*
16. *(1 s pause: the verdict)* So the passport was never the weak *point.* The login page was.
17. Uploaded your passport to an app? Be wary of messages quoting your *details.* And send this to a friend who travels.
18. One login page. Any *password.*

Voice: am_fenrir at 0.95×, TTS_GAP 0.65. SAY rules cover Zveare (/zvˈɪɹ/, heard as "Zveer"), 2.47 million, 1.3 million, December 2025, "A P I's", OpenAI and e-visa.

## Ending check
- **Verdict** (12 words): "So the passport was never the weak point. The login page was." It answers the hook (any password → a broken login) and adds no new facts.
- **CTA** (20 words): the action is "be wary of messages quoting your details", for players and everyday app users. The ask is "send this to a friend who travels". On-screen chip: "↗ SEND TO A FRIEND WHO TRAVELS".
- **Loop:** "One login page. Any password." flows back into "Any password worked."
- Add `QUESTION` on line 17. Add `SURPRISE` on lines 1, 8 ("2.47 million"), 9 ("fees"), 12 ("Altman") and 13 ("breach").

## Scene plan (paper-cut; one hero prop per line; stage y 350–1080)
| # | Headline (white / yellow) | Picture |
|---|---|---|
| 0 | ANY PASSWORD / WORKED. | A login card. The password field types random dots, the button turns green "✓ LOGGED IN" on every try (loop), and an "ANY PASSWORD" seal appears. |
| 1 | NIGERIA'S / PASSPORT SYSTEMS. | The login card is pinned on a "BACK OFFICE · PASSPORTS" folder. Paper passport cards ("example") stack behind it. |
| 2 | 2 MISTAKES. / 6 BORDERS. | Step badges 1 and 2 as greyed cards ("LOGIN CHECK?", "API?"). Six border-gate tiles pop in. |
| 3 | FOUND WITH / A WEB SEARCH. | A search bar typing "backoffice admin login", with a result card ("Admin login · example"). Source strip. |
| 4 | MISTAKE 1: / CHECKED IN THE BROWSER. | Split: a phone/browser labelled "YOUR SIDE" and a server labelled "THEIR SIDE". The check box sits on the browser side; a code strip "if (fail) → success" flips; a red ✗ on "check belongs on the server". |
| 5 | MISTAKE 2: / APIS WITH NO LOGIN. | A server with a back door ("API"). Packets of "passport records" flow out to an "anyone" label; a padlock icon sits open. |
| 6 | SIX / COUNTRIES. | Six paper country tags drop onto a corkboard (Nigeria, Ethiopia, Fiji, Sri Lanka, Zambia, Ghana). No flags or crests; text only. |
| 7 | 2.47 MILLION / APPLICATIONS. | A counter rolling up to 2.47M (Nigeria), then a 1.3M card (Ethiopia). Source strip. |
| 8 | APPROVE. DENY. / CHANGE THE FEE. | A visa card with APPROVED/DENIED stamps alternating, and a fee tag "$ · example" scribbled over. |
| 9 (rose) | THE TWIST: / REPORTED. FIXED. | A timeline: "Dec 2025 reported → 2026 fixed → 10 Dec Black Hat talk", with a green check. |
| 10 | THEN HE / PUBLISHED. | Generic paper passport cards with black redaction bars (no faces or names) and a "REDACTED" stamp. |
| 11 | ALTMAN: CONFIRMED. / OTHERS: UNVERIFIED. | Two cards: "OpenAI confirmed" with a check, and "Others: not verified" with a "?". |
| 12 | NIGERIA: BREACH. / UK: INVESTIGATING. | Two quote cards with source strips (AP, Premium Times). |
| 13 | YOUR APPS / USE PASSPORTS. | A phone KYC flow: "Upload passport" → "Verified ✓". Labelled "betting · banking". |
| 14 | DOCUMENT + / LIVE FACE. | The passport card plus a face-ID icon (brackets, not a face) and "+ LIVE" (callback to the Buenos Aires reel's icon). |
| 15 (rose) | NOT THE PASSPORT. / THE LOGIN PAGE. | The passport card is safe in a padlock; the login card cracks with a red break line. Keep it moving. |
| 16 | GOT A MESSAGE / QUOTING YOUR PASSPORT? | A phone with a suspicious SMS "Your passport no. … click to verify" (example) and a "SCAM?" stamp, plus the chip "↗ SEND TO A FRIEND WHO TRAVELS". |
| 17 (terra) | ONE LOGIN PAGE. / ANY PASSWORD. | End seal "ANY PASSWORD" + "Follow for one of these every day". |

SOURCE strips: "Eaton Zveare (Black Hat Europe, 10 Dec 2026) · CNBC · The Record" on mechanism and scale lines; "AP · Premium Times" on government lines; "AP · Al Jazeera · WIRED via IBTimes" on the Altman line.

## Cover (`cover.json`)
- **Hook:** ["Any", "password", "worked"] (the last line on the red block).
- **Seal:** "6", "countries' immigration systems / exposed, per researcher Eaton Zveare".
- **Source:** "Eaton Zveare (Black Hat Europe, 10 Dec 2026) · CNBC · The Record".

## Post copy (draft; becomes `reels/<name>/POSTS.md` at build)

**Instagram line 1:** A login page guarding Nigeria's passport system reportedly accepted any password 🔓

**Body:**
- A researcher found it with a simple web search, and presented it at Black Hat Europe.
- Two basic mistakes: login checks in the browser, and APIs with no login.
- Six countries' immigration systems, including 2.47M Nigerian passport applications.
- He says all flaws are now fixed. Nigeria confirmed a breach; the UK is investigating.
- Why it matters: betting and banking apps check who you are with a passport scan.

**Ending:** Send this to a friend who travels. Ever uploaded your passport to an app? Which one would you trust least?

**Hashtags:** #cybersecurity #databreach #passport #kyc #identitytheft

**Cover text options:**
1. Any password worked ← cover
2. 6 borders, 2 mistakes
3. Your passport, one login page

**X:** "A researcher says a login page guarding Nigeria's passport system accepted any password. Six countries' immigration systems were exposed by two basic mistakes; he says all are fixed. #cybersecurity" The reply holds the sources (his blog + The Record).

**YouTube title:** Passport data breach: any password worked

## Posting time
Africa/Lagos 18:00–20:00 WAT · Europe/London 17:00–19:00 · US Eastern 12:00–14:00.
