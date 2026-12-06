# FACTS — 2026-12-10-real-time-rg-signals

Topic-sheet row 6: "What 'real time' means in iGaming analytics" (event pipelines, latency, data quality, real-time vs daily decisions).
The explainer parts (events, pipelines, latency, batch vs real time, duplicate/late events) are general concepts, voiced without figures. Every timing, score, timestamp and amount drawn for them is labelled "example". The hard facts are the two regulator cases below.

## 1. £2,500 loss limit exceeded within 16 minutes of registering, not identified as at risk
- UK Gambling Commission, "£10m fine for online operator Platinum Gaming Limited", 22 Oct 2025: https://www.gamblingcommission.gov.uk/news/article/gbp10m-fine-for-online-operator-platinum-gaming-limited
  - "not identifying a consumer who exceeded their £2,500 loss limit within 16 minutes of registering their account as potentially being at risk of harm"
- ITV News via STV News, "Unibet operator fined £10 million for social responsibility failures", 22 Oct 2025: https://news.stv.tv/world/unibet-operator-fined-10-million-for-social-responsibility-failures
  - "fail to interact with a customer who exceeded their £2,500 loss limit within 16 minutes of registering"
- Also reported by Express & Star / LBC (same wire), iGaming Business, CMS.
- Script: "16 minutes. That's how fast a new player went past a £2,500 loss limit." … "never flagged them as at risk."

## 2. Platinum Gaming runs Unibet's UK site; £10m fine; that failing was one of several
- Gambling Commission (above): Platinum Gaming Limited, "which operates unibet.co.uk and uk.bingo.com", fined £10 million for anti-money-laundering and social responsibility failures.
- STV/ITV (above): "has been fined £10 million for anti-money laundering (AML) and social responsibility failings"
- Script: "the operator, which runs Unibet's UK site … It was one failing behind a £10 million fine."

## 3. QuinnBet: £609,104 (Aug 2026); ~4,800 bets in one day and 7,000 the next, not flagged
- Gambling Commission public statement, QuinnBet (Gibraltar) Limited, 20 Aug 2026: https://www.gamblingcommission.gov.uk/public-register/public-statement/detail/quinnbet-gibraltar-limited-public-statement
  - "QuinnBet will make a payment in lieu of a financial penalty of £609,104."
  - "a customer was able to place approximately 4,800 bets in one day, and 7,000 bets the following day without this being identified and flagged."
- iGaming Business, "QuinnBet to pay £609,104 over AML and safer gambling failures", 20 Aug 2026: https://igamingbusiness.com/legal-compliance/quinnbet-to-pay-609104-over-aml-and-safer-gambling-failures/
  - "placing approximately 4,800 bets in one day and 7,000 the next without triggering any internal warnings"
- Also: Gambling.com, Next.io, SiGMA.
- Script: "In August, QuinnBet agreed to pay over £600,000. One customer placed about 4,800 bets in a day, then 7,000 the next. No one flagged it."

## 4. QuinnBet's reviews and suspensions were manual, not automated
- Gambling Commission public statement (above): "the process was reliant on manual reviews and manual account suspension – it was not automated."
- iGaming Business (above): "over-reliance on manual interventions and slow alerts"; "insufficient controls to act in a timely manner."
- Script: "The regulator found its reviews and suspensions were manual, not automated."

## General concepts (no figures voiced)
- Events / pipeline / scoring, latency = time from event to decision, real-time checks (loss limits, harm signs, fraud) vs daily batch (finance, marketing reporting), duplicate/late events causing false alerts: explanatory framing, our own wording, the topic sheet's brief. On-screen values (risk score 41, timestamps, "seconds" vs "~1 day", 06:00 batch) are labelled "example".

## Dropped
- In-play share of sports betting (figures range from ~50% to 75% across vendors; vendor-sourced, not comparable).
- Live-stream latency figures (vendor marketing).
- Betfred July 2026 case (couldn't open a primary source in this session).
