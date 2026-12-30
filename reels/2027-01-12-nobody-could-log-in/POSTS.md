# POSTS: 2027-01-12-nobody-could-log-in

Topic-sheet tech explainer (row 18): why platform migrations fail, and how to reduce the risk. Facts: `projects/2027-01-12-nobody-could-log-in/FACTS.md`.

## Instagram Reel

**Caption**

Copying the data is the easy half of a casino platform migration. Going back is the hard half 🔁

Four places a move breaks:
1. The map: the same status code can mean "excluded" on one platform and "active" on the other.
2. The copy: players keep betting while it runs, so every new change has to follow.
3. The login: if the new platform can't check the old password hashes, everyone needs a reset.
4. The platform: TSB's 2018 data migration worked. The new platform failed right away, and regulators fined the bank £48.65 million over how the move was managed.

What helps: run old and new side by side, compare every balance, move players in slices, and copy new bets back so you can still return.

Save this for your next migration planning meeting, or send it to whoever owns the cutover.
Which of the four would break first on your platform?

18+ · educational, not gambling advice

#igaming #datamigration #casinotech #softwareengineering #sre

**Cover text options (≤ 6 words):**
1. Every balance moved. No logins. (used on `cover.png`)
2. 4 places a move breaks
3. Can you still go back?

**Reel cover:** `reels/2027-01-12-nobody-could-log-in/cover.png` (grid crop: `cover-grid-3x4.png`).

**Alt text:** A cut-paper explainer. Balances slide from an old platform to a new one while a login screen shows "login failed". Diagrams show four places a platform move breaks, then the fix: both platforms running together, players moved in slices, and new bets copied back to the old platform.

## X (Twitter)

**Main post (with the video uploaded natively):**
Every balance moved to the new platform. Nobody could log in.

Four places a platform migration breaks: the map, the copy, the login, the platform itself.

And why "just switch back" loses the newest bets.

18+ · educational, not gambling advice

**Reply 1:** Sources: FCA on TSB's 2018 migration https://www.fca.org.uk/news/press-releases/tsb-fined-48m-operational-resilience-failings · AWS on rolling back a migration https://aws.amazon.com/blogs/database/rolling-back-from-a-migration-with-aws-dms/

**Reply 2:** One check to run this week: list every player status code on both platforms, side by side. Start with self-exclusion and deposit limits.

**Alternative hooks (A/B):**
- The data landed perfectly. The platform didn't.
- Your rollback plan stops working at the first new bet.

## YouTube Shorts

**Title:** Platform migration: 4 places it breaks

**Description:**
Every balance moved, and nobody could log in. Four places an iGaming platform migration breaks, and how to keep a way back.
18+ · educational, not gambling advice.

First, the map: the same status code can mean "excluded" on one platform and "active" on the other. Second, the copy: players keep betting while it runs, so new changes have to follow. Third, the login: if the new platform can't check the old password hashes, everyone needs a reset. Fourth, the platform itself: in 2018 the British bank TSB moved its data successfully, but the new platform failed right away, and UK regulators later fined it £48.65 million for risk management and governance failures around the move. Switching back sounds simple, but the old platform never saw the newest bets. The fix is a parallel run, a check of every balance, moving players in slices, and copying new bets back to the old platform. Names, balances, codes and percentages on screen are examples.

Sources:
FCA, TSB fined £48.65m: https://www.fca.org.uk/news/press-releases/tsb-fined-48m-operational-resilience-failings
AWS, rolling back from a migration: https://aws.amazon.com/blogs/database/rolling-back-from-a-migration-with-aws-dms/

#Shorts #iGaming #DataMigration #CasinoTech #SoftwareEngineering

## Posting time
- Europe/London: 13:00 · US Eastern: 08:00 (B2B audience; 31 December is quiet, so a working day in January is better if there's a choice).
