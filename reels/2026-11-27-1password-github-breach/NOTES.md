# 2026-11-27 — 1Password breached through one GitHub account

**File:** `reels/2026-11-27-1password-github-breach/2026-11-27-1password-github-breach.mp4`. It is 1080×1920, 81.1 s, 30 fps, with integrated loudness of −15.6 LUFS and no black frames (blackdetect). The contact sheet is `contact-sheet.jpg`.

## Title ideas
- "1Password got hacked. Your vault didn't."
- "One GitHub account got inside 1Password"

## Script (as voiced)
1. One hacked GitHub account. That's how an attacker got inside 1Password.
2. On November nineteenth, the company spotted signs that an employee's work account had been taken over.
3. With it, the attacker copied private source code, and reached the build pipeline, the system that ships the company's software.
4. 1Password says the attacker pushed malicious code into its backend, then pulled customer records out.
5. Taken: names and emails, account IDs, sign-in times, and some tokens from invite and recovery emails.
6. *(1 s pause)* But the vaults? Never touched, according to the company.
7. Your vault is encrypted on your device, with your password and a Secret Key the company never sees. A server copy is just scrambled data.
8. And a stolen recovery token can't open an account alone. It also needs a sign-in or an emailed code, which 1Password just stretched from six digits to ten characters.
9. The company disabled the account, revoked the token, and rotated exposed credentials. It hasn't said how many customers were hit.
10. *(1 s pause)* So the real risk now is phishing. An unexpected invite or recovery email? Don't click. Open the app yourself.

(185 words. Voice: Kokoro am_fenrir at 0.95×.)

## Suggested post caption
1Password was breached, through one employee's GitHub account. The attacker copied source code, got into the build pipeline and took customer names, emails and some recovery-email tokens. Vaults weren't touched, according to 1Password. Here's why that held, and the one thing to watch for now: fake "account recovery" emails. 🔐

#cybersecurity #1password #databreach #passwordmanager #github #phishing #infosec #technews

## Sources
- 1Password, "Update on a security incident involving 1Password's backend systems" (25 Nov 2026): https://1password.com/blog/update-on-nov-2026-security-incident
- BleepingComputer: https://www.bleepingcomputer.com/news/security/1password-customer-data-stolen-after-employee-github-account-breach/
- The Hacker News: https://thehackernews.com/2026/11/1password-hacked-customer-data-and.html
- SecurityWeek: https://securityweek.com/1password-breach-exposes-customer-data-internal-source-code
- Help Net Security: https://www.helpnetsecurity.com/2026/11/26/1password-breach-github-customer-records/
- The Register: https://www.theregister.com/security/2026/11/26/hackers-help-themselves-to-1passwords-source-code-and-customer-data/5312317
- 9to5Mac: https://9to5mac.com/2026/11/25/1password-confirms-security-incident-heres-what-you-need-to-know/

The full claim-by-claim log with quoted wording is in `projects/2026-11-27-1password-github-breach/FACTS.md`.

## Claims to double-check before posting
- **Read the 1Password post yourself.** This session's network policy blocked direct page fetches, so the facts were checked through the quoted text in search results, across the primary post and four or more outlets. They are consistent, but nobody read the full page.
- "Pushed malicious code into its backend": this is 1Password's wording as reported, and BleepingComputer says the same ("restored clean versions of affected services"). Confirm the exact phrasing.
- "Six digits to ten characters": some outlets say "ten alphanumeric characters". The reel says only "ten characters".
- The number of affected customers is undisclosed. If 1Password publishes a count or its root-cause analysis (promised "in the coming weeks") before you post, update the "?" card.
- "Secret Key the company never sees" comes from 1Password's long-standing security design and its statement that it doesn't have access to passwords or Secret Keys.

## Labelled examples on screen
The account-activity log (marked "illustrative"), the ledger values, the Secret Key string, the 6- and 10-character codes, and the phishing email are all marked "example" on screen. None of them are real data.

## Style choice
**Dark Tech Keynote** (`templates/dark-keynote`). This is a how-it-works attack-path story (account → repos → CI/CD → backend → records, then why the vault held), which suits node diagrams, a near-black stage and red/orange problem accents better than Caption News's numbers-and-ledger layout. The ledger idea is borrowed for the "what was taken" scene. A green "safe" accent was added for the vault, encryption and app scenes. The presenter tile takes 330 px, about 17% of the height.

## Setup / pipeline changes made today
- `setup.sh`: the Chromium download from Playwright's CDN failed (blocked by the session's network policy), and setup stopped before warming the Whisper model. Rendering used the pre-installed Chromium via `CHROME=/opt/pw-browsers/chromium`. `tools/env.mjs` already honours `CHROME`, so no code change was needed.
- **Whisper → Parakeet fallback:** Hugging Face is blocked here, so the faster-whisper `small.en` model couldn't download. `tools/asr.py` (in the project and both templates) now tries Whisper first and falls back to **sherpa-onnx NVIDIA Parakeet TDT 0.6B v2 (int8)**. The model comes from the k2-fsa/sherpa-onnx GitHub release and goes in `~/.local/share/reel-tools/models/`; install it with `uv pip install sherpa-onnx`. The output format ("heard:" lines, words.js) is unchanged. It is **not yet in `setup.sh`**, so on a fresh machine without Hugging Face access, install it by hand or add it to setup.
- The voice check was clean: every name and number was heard correctly ("1Password" as "one password", "IDs", "nineteenth", "ten"). The final mix gave 186 recognised words against 185 for the voice alone.
