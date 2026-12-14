# POSTS: 2026-12-22-peak-traffic-off-switch

Topic-sheet row 10 (peak-traffic resilience). A tech explainer: every number in the video is an illustrative "example"; there are no market statistics or company claims to attribute.

## Instagram Reel

**Caption**

The best way to survive a big-match traffic spike? Switch some features off on purpose. ⚡

How an iGaming platform stays up at kickoff, in 4 defences:
1. Capacity planning: load-test past the expected peak, add servers before kickoff.
2. A queue: extra requests wait in line, so services work at a steady pace.
3. Graceful degradation: turn off extras like recommendations so bets and deposits keep the capacity.
4. Wall off the money: payments and game rounds get their own capacity (the bulkhead pattern).
The trap: blind retries pile load onto an overloaded system and can double-charge a deposit. The fix: exponential backoff with jitter, plus idempotency keys on every payment.

Save this before your next big fixture, or send it to the engineer who's on call that night.
What would you switch off first on your platform?

18+ · educational, not gambling advice

#igaming #sitereliability #softwareengineering #backend #igamingtech

**Cover text options (≤ 6 words):**
1. Big match? Switch things OFF ← used on `cover.png`
2. Survive kickoff: flip the switch
3. 4 defences for match day

**Reel cover:** `reels/2026-12-22-peak-traffic-off-switch/cover.png` (grid crop: `cover-grid-3x4.png`).

**Alt text:** A cut-paper explainer with a cartoon host. A match-day traffic chart spikes, feature switches flip off, and a diagram builds up a queue, protected payment paths, retry timing with jitter and an idempotency key that stops a deposit being charged twice.

## X (Twitter)

**Main post (with the video uploaded natively):**
To survive a big-match traffic spike, a betting platform switches features off.

4 defences: capacity planning, a queue, graceful degradation, walled-off payments. Plus the trap that makes spikes worse: blind retries.

18+ · educational, not gambling advice

**Reply 1:** Sources: Google SRE book, Addressing Cascading Failures: https://sre.google/sre-book/addressing-cascading-failures/ · AWS Builders' Library, Timeouts, retries and backoff with jitter: https://builder.aws.com/content/3EumjoZascWd1oZiEgL8ORlv3qE/timeouts-retries-and-backoff-with-jitter

**Reply 2:** The one change to make before your next big fixture: put an idempotency key on every payment request, so a retry can never charge a player twice.

**Alternative hooks (A/B):**
- One timeout at kickoff, and your retries become the attack.
- A blind retry can charge a deposit twice. Here's the fix.

## YouTube Shorts

**Title:** Peak traffic: how iGaming platforms survive the big match

**Description:**
How an iGaming platform stays up when a big match spikes traffic: four defences, one retry trap, two fixes.
18+ · educational, not gambling advice.

Capacity planning (load-test past the peak), a queue that smooths bursts, graceful degradation (turn off extras so bets and deposits keep capacity), and bulkheads that give payments and game rounds their own capacity. Then the trap: retries add load to an overloaded system, and a blind retry can charge a deposit twice. The fixes: exponential backoff with jitter, idempotency keys, and a named incident commander. All numbers on screen are examples.

Sources:
- Google SRE book, Addressing Cascading Failures: https://sre.google/sre-book/addressing-cascading-failures/
- AWS Builders' Library, Timeouts, retries and backoff with jitter: https://builder.aws.com/content/3EumjoZascWd1oZiEgL8ORlv3qE/timeouts-retries-and-backoff-with-jitter

#Shorts #igaming #sitereliability #softwareengineering

## Posting time
- Europe/London: Tue 22 Dec, 12:30 (lunchtime for platform teams).
- US Eastern: Tue 22 Dec, 07:30.
- The publish workflow posts at 05:37 UTC (11:07 IST) on its run; if timing matters, the London lunchtime slot is the better manual pick.
