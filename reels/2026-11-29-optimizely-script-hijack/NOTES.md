# 2026-11-29 — One hijacked script, 178 websites (incl. betting brands)

**File:** `reels/2026-11-29-optimizely-script-hijack/2026-11-29-optimizely-script-hijack.mp4` is 1080×1920 at 30 fps and 86.6 s long. Integrated loudness is −15.7 LUFS, and `blackdetect` found no black frames. The contact sheet is `contact-sheet.jpg`.

**Topic:** On 16 Nov 2026, an attacker abused a flaw in Optimizely's Web Experimentation signup flow and wrote malicious JavaScript into customers' "Project JavaScript". For one day, that code was served from Optimizely's own CDN to visitors of 178 organisations, betting brands among them. The iGaming angle came back on 28 Nov: Gambling Insider reported on the betting brands that were hit and Optimizely's 27 Nov statement. **This is a news day, not a topic-sheet day.** Yesterday (28 Nov) used sheet row 1, so the sheet wasn't touched today.

## Title ideas
- "One script. 178 websites. Betting sites included."
- "How a testing tool turned betting sites into card skimmers"

## Script (as voiced)
1. One hijacked script. 178 organisations. On November 16, their websites served malware to visitors.
2. That list includes betting brands. Betsson. PokerStars. Tombola. Betfred.
3. Those sites weren't hacked directly. The code rode in on Optimizely, a testing tool they load on their pages.
4. Optimizely says an attacker exploited a flaw in its signup flow.
5. Then the attacker wrote code into customers' custom JavaScript. Visitors got it straight from Optimizely's own servers.
6. *(1 s pause)* So what did that code actually do?
7. First, it swapped crypto wallet addresses for the attacker's own.
8. Second, it skimmed card numbers, expiry dates and security codes from payment forms.
9. And some older iPhones were sent exploit kits, though there's no evidence any attack succeeded.
10. Report URI checked 1,611 Optimizely scripts. 188 were infected.
11. Optimizely says the vulnerability is fixed and the code is gone. By that evening, about seven thousand dollars in crypto had reached the attacker.
12. *(1 s pause)* The lesson: every third-party script runs with your site's power, even on a cashier page. Lock scripts down, and watch for changes.

The script is 175 words. The voice is Kokoro am_fenrir at 0.95×.

## Suggested post caption
Betsson, PokerStars, Tombola and Betfred weren't hacked directly. A testing script they load from a vendor was. For one day, that one script swapped crypto addresses and skimmed cards on 178 organisations' websites. Here's how the Optimizely attack worked, and what every cashier page should learn from it. 🔐🎰

#cybersecurity #supplychainattack #igaming #infosec #javascript #magecart #websecurity #techexplained

## Sources
- Report URI (primary research, Scott Helme, 16–17 Nov): https://blog.report-uri.com/worlds-largest-brands-infected-with-malware-via-optimizely/
- CMSWire (18 Nov), with Optimizely's statements: https://www.cmswire.com/digital-experience/optimizely-works-through-web-experimentation-security-incident/
- Bitsight (18 Nov), CVE-2026-132224: https://www.bitsight.com/blog/cve-2026-132224-optimizely-third-party-supply-chain-attack
- Sophos X-Ops: https://www.sophos.com/blog/hijacked-optimizely-snippets-served-malicious-code
- ABC News / GMA (17 Nov): https://www.goodmorningamerica.com/news/story/optimizely-reports-security-incident-involved-malware-customers-digital-138217964
- PokerStrategy (18 Nov), gambling brands: https://www.pokerstrategy.com/news/world-of-poker/pokerstars-impacted-by-major-malware-attack/
- Gambling Insider (28 Nov), today's peg. The page returned 403, so I worked from the search excerpt: https://www.gamblinginsider.com/news/208118/gambling-cybersecurity-shared-technology-suppliers

`projects/2026-11-29-optimizely-script-hijack/FACTS.md` logs every claim with its exact quoted wording.

## Claims to double-check before posting
- **Freshness:** the attack is from 16 Nov, 13 days ago. Only the gambling-press follow-up (28 Nov) falls inside the last 24–48 h. Today's fresher candidates didn't meet the two-source bar: the Air Force "Cloud One" breach report is disputed by the Pentagon, and the Nvidia shipment halt to Southeast Asia rests on a single anonymously sourced FT report.
- **Named betting brands:** the four names come from Report URI's list, repeated by PokerStrategy and Gambling Insider. None of the operators has confirmed it publicly as far as I found, and PokerStrategy says PokerStars hadn't commented. The screen says "site served the snippet" and "brand names in text only · no affiliation". Consider adding "according to researchers" in the post.
- **"About seven thousand dollars":** this is Report URI's own estimate ($7,040 by 19:25 UTC, later "revised slightly"), repeated by PokerStrategy. It isn't independent. Real losses are unknown.
- **Timeline (04:21 to 23:11 UTC)** on screen is Report URI's observation window, labelled "per Report URI".
- **"No evidence any attack succeeded"** (iOS exploit kits) is Hudson Rock's view as reported by Bitsight. Report URI only says the kits were delivered to iOS 18.6 and earlier.
- **Not used:** NCC Group's warning that a shared-supplier compromise could freeze withdrawals across rival sites (single outlet), Optimizely's "fewer than 5% of customers" and "closed within three hours" (CMSWire only), and Unibet's 20 Nov outage (no confirmed link).

## Labelled examples on screen
The example wallet addresses (0x7a3F… → 0xBAD0…), the test card 4111 1111 1111 1111, the "x@attacker.example" signup, the "attacker.example" domain, the code in the Project JavaScript editor ("illustrative code · not the real payload"), the "site A/B/C" projects, and the cashier page mock-ups are all labelled "example" or "illustrative". No logos or real brand UI are drawn. Brand names appear only as plain text.

## Style choice
I used **Dark Tech Keynote** (`templates/dark-keynote`). This is a how-it-works attack path: vendor CDN → site page → visitor, then signup flaw → write access → injected code → three payloads. That suits node diagrams, a code editor, a dot-grid scale chart and a timeline on a near-black stage with a red "problem" accent. I also looked at lemo-opuscar's "Security X-ray" and "CRT ASCII Terminal", but those suit mood pieces more than a step-by-step diagram. The presenter tile is 330 px, about 17% of the height. Captions sit in the toast beside it, above the bottom 20%.

## Setup / pipeline notes
- `sh setup.sh` completed cleanly (exit 0). Chromium headless shell and Whisper `small.en` downloaded, so no fixes were needed. Renders used `CHROME=/opt/pw-browsers/chromium`. I copied `tools/asr.py` from the 2026-11-27/28 projects (the Whisper→Parakeet-fallback version). Whisper worked, so the fallback wasn't used.
- Voice check: the first take dropped the brand list in Whisper ("…found it on betting sites too!"). I split the names into one-word sentences, which now come through as "Bet Sun, Poker Stars, Tom Bole, Bet Fred". The audio sounds right, and those are spelling mismatches only. "flaw is fixed" was heard as "floor is fixed", so I reworded it to "the vulnerability is fixed". "Report U R I's" sounded like "UR eyes", so that line now says "That list". Whisper recovered 170 words from the voice alone and 170 from the final mix.
- Stills review (one pass): moved the "malware served" chip off the 178 counter, capped the window-dot size on large panels, moved the page label out of the CDN arrow's path, and filled two near-empty scene openings (betting brands, scale grid).
