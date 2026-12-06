# FACTS — AI models found weaknesses in internet cryptography (2026-12-07 reel)

Every claim used in the script, on screen, on the cover or in POSTS.md, with ≥ 2 independent sources. Quotes are exact wording from the source.

## 1. OpenAI and Anthropic: unreleased models found weaknesses in some internet cryptography (5 Dec 2026)
- Primary: Anthropic & OpenAI joint statement, 5 Dec 2026 — https://www.anthropic.com/news/joint-statement-cryptography
  - Researchers at both companies, while testing unreleased models, separately found weaknesses in some of the cryptography that protects the internet.
- Engadget, 5 Dec 2026 — https://www.engadget.com/2337128/openai-and-anthropic-confirm-their-models-found-weaknesses-in-the-internets-encryption/
  - quotes the statement: "found weaknesses in some of the cryptography that protects the internet."
- Bloomberg, 5 Dec 2026 (headline) — https://www.bloomberg.com/news/articles/2026-12-05/anthropic-openai-to-finish-post-quantum-migration-by-june-2027
  - "Anthropic, OpenAI Set June 2027 Target for Post-Quantum Cryptography Shift"
- Script wording: "OpenAI and Anthropic said unreleased models found weaknesses in some of the cryptography that protects the internet." Hook says "cracks in the maths behind the internet's padlock" — a plain-words paraphrase of "weaknesses … in the underlying mathematics" (claim 2).

## 2. The weaknesses are in the underlying mathematics and have always existed
- Joint statement (above): the flaws are in the underlying mathematics and had always existed.
- Engadget: "The weaknesses are in the underlying mathematics and have always existed."

## 3. Reported to the US government; methods not published
- Joint statement: reported promptly to the US government; access to the findings restricted; methods and exact discovery timelines not published.
- Engadget: the companies "have restricted access to these findings" and are not publishing their methods or exact discovery timelines.
- Search summary of Benzinga/others: findings reported to the US government and won't be disclosed publicly.
- Script: "They reported them to the US government, and won't publish how."
- Which algorithms are affected is **not named** by the companies (Engadget: the article does not state what specific weaknesses were found; DataStudios / AIWeekly: "They name no algorithms"). On screen: "algorithms: not named".

## 4. Not an immediate threat; NIST's post-quantum standards not affected
- Joint statement: findings don't affect NIST's post-quantum standards and aren't an immediate threat to the public.
- Engadget: "These findings do not affect NIST's post-quantum standards and they aren't an immediate threat to the public."
- Supporting: US joint statement (NSA, CISA, ONCD), 2 Dec 2026 — https://www.cisa.gov/news-events/news/joint-statement-recent-advances-cryptographic-and-cybersecurity-capabilities — recent advances "do not present an immediate and widespread threat to that cryptography."
- Script: "But they say it's not an immediate threat, and the new post-quantum standards aren't affected." (attributed: "they say")

## 5. Record now, break later
- Cloudflare blog "Project Quantum Leap", 3 Dec 2026 — https://blog.cloudflare.com/project-quantum-leap/ — "Someone can record encrypted traffic today and store it until they find a way to break it."
- Engadget (NSA): "Adversaries are already collecting encrypted information to decrypt once the capabilities become available."
- Script: "Because encrypted traffic can be recorded today and unlocked years later." On screen labelled as the risk Cloudflare and the NSA describe.

## 6. Cloudflare moved its "fully post-quantum" deadline from 2029 to 2027
- Cloudflare blog (3 Dec 2026): "We are accelerating that plan to complete the work next year, 2027." Earlier plan: fully post-quantum by 2029 (April 2026 roadmap, https://blog.cloudflare.com/post-quantum-roadmap/).
- Gizmodo, 3 Dec 2026 — https://gizmodo.com/cloudflare-ceo-sparks-massive-crypto-sell-off-with-encryption-warning-2000848670 — Cloudflare is accelerating its plan to go fully post-quantum, "moving the target from 2029 to 2027".
- PostQuantum.com — https://postquantum.com/security-pqc/cloudflare-post-quantum-acceleration/ — all products and internal infrastructure post-quantum by the end of 2027, two years earlier than the 2029 target.
- Cloudflare blog: "AI-accelerated research has given us a second reason, and a reason to move faster."

## 7. 73% of human connections to Cloudflare already use post-quantum encryption
- Cloudflare blog: "73% of human connections" / "73% of browser-generated connections" use post-quantum encryption.
- PostQuantum.com: Cloudflare said 73% of browser-generated connections to its network use post-quantum encryption.

## 8. OpenAI and Anthropic moving their own systems to post-quantum cryptography in the first half of 2027
- Joint statement: migration of their own systems brought forward to the first half of 2027, critical systems earlier.
- Engadget: accelerating migration of their own systems to the first half of 2027.
- Bloomberg headline: "June 2027 Target".

## 9. Those connections still use classical certificates; replacing them could take years
- Cloudflare blog: "But those connections still use classical certificates to prove who's on the other end." and "replacing all systems across the Internet could take years."
- PostQuantum.com: the 73% connections "are still authenticated with classical certificates."

## 10. Updated Chrome and Firefox already use post-quantum key agreement by default
- Cloudflare developer docs (PQC support) — https://developers.cloudflare.com/ssl/post-quantum-cryptography/pqc-support/ — X25519MLKEM768 on by default in Chrome 131+, Firefox 132+ (desktop), Edge 131+.
- Google Security Blog, 13 Sep 2024 — https://security.googleblog.com/2024/09/a-new-path-for-kyber-on-web.html — Chrome switching from Kyber to ML-KEM for its default hybrid key exchange.
- Palo Alto Networks — https://live.paloaltonetworks.com/t5/quantum-security-articles/the-quantum-countdown-how-hybrid-encryption-is-quietly/ta-p/1230276 — hybrid key exchange default in Firefox 132+ on desktop.
- Script: "Updated Chrome and Firefox already use post-quantum keys." (CTA: turn on auto-updates — advice, not a factual claim.)

## Not used (couldn't confirm in 2 sources, or too speculative)
- Cloudflare CEO's X post "Assume anything that uses RSA or Elliptic Curve cryptography" (Gizmodo only; later softened) — not used.
- OpenAI internal memo (The Information via Gizmodo) — not used.
- NSA "harvest" advisory wording beyond Engadget's quote — used only as a paraphrase with Cloudflare's line.
- Crypto market sell-off claims — not used.
