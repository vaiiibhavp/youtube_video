# FACTS: 2027-01-13-coinbase-fake-deposits
Story: Coinbase's 29 Dec 2026 report on how fake Solana deposits cost it $87.5M on Christmas Day. Market: US (Coinbase, a US exchange). Checked 31 Dec 2026, ~22:50 UTC.

Sources
- **Coinbase, "Update on our December 25 2026 incident", 29 Dec 2026** (primary): https://www.coinbase.com/blog/update-on-our-december-25-2026-incident . The page refused automated access (HTTP 403), so it was **not read directly**; wording comes from the outlets below that quote it.
- **CoinDesk**, 30 Dec: https://www.coindesk.com/business/2026/12/30/coinbase-says-solana-deposit-bug-behind-usd87-5-million-hack-of-corporate-funds
- **Decrypt**: https://decrypt.co/385809/coinbase-hack-cost-87-5-million-solana-bug
- **CCN, via Yahoo Finance**, 30 Dec: https://finance.yahoo.com/markets/crypto/articles/coinbase-confirms-87-5m-solana-150216186.html
- **FinanceFeeds**, 30 Dec: https://financefeeds.com/coinbase-confirms-87-5-million-loss-from-solana-deposit-bug-traces-attackers-earliest-tests-to-may-2025/
- **The Cryptonomist**, 30 Dec: https://en.cryptonomist.ch/2026/12/30/coinbase-solana-hack/
- **BlockchainReporter** (quotes the post most fully): https://blockchainreporter.net/coinbase-solana-exploit-87-5-million/
- **SlowMist analysis**, via ChainCatcher https://chaincatcher.com/en/article/2316551 and TokenPost https://www.tokenpost.com/news/technology/84661

These pages were read through a summarising fetch tool. Text in quotation marks below is what that tool returned as quotes; the rest is paraphrase.

| # | Claim in the reel | Sources and wording |
|---|---|---|
| 1 | Coinbase credited money that never arrived; about $87.5M was withdrawn | **CCN:** "the perpetrators successfully withdrew approximately $87.5 million." **FinanceFeeds:** its systems "incorrectly recognize[d] cryptocurrency deposits that the exchange had not actually received". **CoinDesk**, **Decrypt** agree. |
| 2 | 25 December; 298 attempted fake deposits, 54 accounts, on Solana | **FinanceFeeds:** "the attacker attempted 298 fraudulent deposits across 54 accounts". **CCN**, **Cryptonomist** same. "Tried", not "succeeded": 42 were stopped before crediting. |
| 3 | Tokens on Solana sit in token accounts with an address and a separate owner | **Decrypt:** a token account can change hands within one transaction while keeping the same address. **BlockchainReporter**, **CoinDesk** same mechanism. The mailbox is our own analogy. |
| 4 | Empty account, owner set to a Coinbase deposit address; in one transaction it is closed, reopened at the same address under the attacker's wallet, and tokens are sent in | **BlockchainReporter** (steps 1-3), **CoinDesk**, **Trend & Ticker** https://trendandticker.com/news/technology/2026-12-30/coinbase-coin-87-5-million-solana-deposit-bug-loss |
| 5 | Coinbase's software matched the address, not the owner, and credited the deposit | **Coinbase, via BlockchainReporter:** "Our software matched token balances by account address, but did not account for the edge case" that ownership could change. **Cryptonomist:** "Its system matched balances using the account address without checking ownership at the end of the transaction." |
| 6 | The attacker kept the tokens and could use them again | **Decrypt:** the attacker kept the tokens and also got a spendable balance. **BlockchainReporter:** tokens stayed with the attacker. |
| 7 | SlowMist says about $409,000 was reused | **TokenPost:** "about $409,000 in circulating funds". **ChainCatcher:** roughly $409,000, 460 fund-cycling operations. **One origin (SlowMist)**, so the voice and screen attribute it by name. |
| 8 | Alarm at 8 minutes; last fake credit at minute 34 | **Cryptonomist:** "detected a discrepancy at 07:53 UTC, eight minutes after the first fraudulent deposit"; "The last false deposit was credited at 08:19 UTC" (first: 07:45). **Decrypt**, **CCN** same. |
| 9 | The fix: check who owns the account before crediting | **CCN:** "credits cryptocurrency deposits only after confirming ownership of the receiving token account". **BlockchainReporter**, **CoinDesk** same. |
| 10 | Any site that takes Solana deposits needs that check, crypto casinos included | **Coinbase, via BlockchainReporter:** "This risk applies to systems that rely on balance changes without verifying ownership". **CoinDesk:** other exchanges received tests too. Casinos are our own application; no casino is said to be affected. |
| 11 | Coinbase says: no customer money lost, company cash, no break-in, bug fixed | **Coinbase, via BlockchainReporter:** "No customer funds were impacted"; "There was no unauthorized access to Coinbase systems". **CCN**, **CoinDesk**, **Decrypt** same. |
| 12 | The blockchain itself wasn't broken | **CCN:** "the incident did not result from a compromise of the Solana blockchain itself." **Coinbase, via BlockchainReporter:** "These were valid transactions that moved real tokens". |

Left out: how many of the 298 were credited (unclear; SlowMist says 227); BitOK's 460 / $87.56M; the 66-minute duration SlowMist gives (differs from Coinbase's 34); tests since May 2025; amounts recovered (not published).
Illustrative on screen: box number 77, the $1,000 balance, the loop count, "+ credit" slips (all labelled "example"); the speed of the clock.
Safety: the reel stays at the level Coinbase published, for a patched bug. It names no instructions, tools or addresses.
