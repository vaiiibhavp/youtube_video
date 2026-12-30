# FACTS: 2027-01-12-nobody-could-log-in

Topic-sheet row 18: "Why platform migrations fail, and how to reduce the risk. Discuss data mapping, parallel runs, reconciliation, rollback plans, and phased cutovers." Checked 30 Dec 2026 (UTC). Text in "quotes" is source wording from the page. The mechanism lines are explanation; the only real-world figure is the TSB fine.

## Proof point (one line)
1. **In 2018 TSB, a British bank, moved its data successfully; the new platform started failing right away; regulators fined it £48.65 million.**
   - FCA press release, Dec 2022, https://www.fca.org.uk/news/press-releases/tsb-fined-48m-operational-resilience-failings : "While the data itself migrated successfully, the platform immediately experienced technical failures. This resulted in significant disruption to the continuity of TSB's banking services, including branch, telephone, online and mobile banking." And: "fined TSB Bank plc ("TSB") a total of £48,650,000 for operational risk management and governance failures, including management of outsourcing risks, relating to the bank's IT upgrade programme."
   - Bank of England / PRA, https://www.bankofengland.co.uk/news/2022/december/tsb-fined-for-operational-resilience-failings : same text; "TSB was fined £29,750,000 by the FCA and £18,900,000 by the PRA."
   - IT Pro, https://www.itpro.com/business-strategy/it-infrastructure/369753/tsb-bank-fined-48-million-over-botched-it-upgrade : "TSB bank fined £48 million over botched IT upgrade programme".
   - The fine was for risk management and governance failures around the migration, not for the outage alone. On screen, "TSB's services" (branches, phone, online, mobile) are the four the regulators name as disrupted.

## Claims
2. **Hook: every balance moved, and nobody could log in.** An example scenario, labelled "example" on screen. It combines facts 1 and 5. A real, partial iGaming parallel: Legal Sports Report, 19 Aug 2020, https://www.legalsportsreport.com/43594/fanduel-accounts-locked-out/ : "customers have been locked out of their accounts for more than 48 hours" after an account and wallet merge. Not used in the reel.
3. **Every field needs a match; the same code can mean something else; a blocked player could then deposit.** Status codes and player 77 are examples.
   - Track360 migration playbook, https://track360.io/blog/casino-platform-migration-playbook-2026 : "Self-exclusions or deposit limits not carried across; serious compliance breach"; "A player who self-excluded on the old platform and can deposit on the new one is a reportable failure in every regulated market".
   - Atlaslive, https://atlaslive.tech/blog/behind-the-curtain-of-igaming-platform-migration-what-really-happens-when-you-move : "making sure the data from the old platform is correctly mapped to the structure of the new platform."
   - Real case of controls lost in a move (limits, not self-exclusion), GB Gambling Commission on QuinnBet, https://www.gamblingcommission.gov.uk/public-register/public-statement/detail/quinnbet-gibraltar-limited-public-statement : "human and software update errors during migration to a new platform and a consequent failure of two deposit limit controls on some customer accounts" (194 customers). Not used in the reel.
4. **Players keep betting while the copy runs, so changes must follow.** Change data capture.
   - AWS DMS, https://docs.aws.amazon.com/dms/latest/userguide/CHAP_Task.CDC.html : a task "that captures ongoing changes after you complete your initial (full-load) migration"; "This process is called ongoing replication or change data capture (CDC)."
   - Symphony Solutions, https://symphony-solutions.com/insights/switch-sportsbook-platform-without-downtime : "Because migration occurs live, data gaps cannot be patched later. Wallet balances, open bets, settlements, and bonuses must sync in real time".
   - A site can also close for a short window instead. The reel describes the case where it stays open.
5. **Passwords are stored scrambled (hashed); if the new platform can't check the same scramble, everyone needs a reset.**
   - OWASP, https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html : "Passwords should never be stored in plain text"; "hashing is a one-way function".
   - Amazon Cognito, https://docs.aws.amazon.com/cognito/latest/developerguide/cognito-user-pools-using-import-tool.html : without hashes, "your users must change their passwords the first time they sign in"; with a supported algorithm, it "imports the users with their existing passwords".
   - Track360: "Migrate password hashes where algorithms match"; "Forced password reset drives login abandonment".
   - A site can also move users one by one as they log in (Auth0, https://auth0.com/docs/manage-users/user-migration/configure-automatic-migration-from-your-database ), while the old store stays reachable. The line is a simplification.
6. **Going back loses the bets the old platform never saw.**
   - AWS Database Blog, https://aws.amazon.com/blogs/database/rolling-back-from-a-migration-with-aws-dms/ : simply pointing back at the old source fits when "the new target hasn't taken any new transactions" or you "do not require any transactions consumed on the new system".
   - Redgate, https://www.red-gate.com/simple-talk/cloud/rds-to-ec2-postgresql-rollback-aws-dms/ : "Can I roll back … after cutover? Only if RDS hasn't accepted business writes that EC2 lacks."
7. **Fix 1, the parallel run: same traffic to both, old one in charge, compare every balance.**
   - iGB on SOFTSWISS, https://igamingbusiness.com/company-news/softswiss-migrates-over-one-million-players-with-zero-data-loss-in-under-five-hours/ : "A parallel run then mirrors live traffic across both systems, so the replacement can be evaluated under real conditions while the existing casino or sportsbook continues operating."
   - Track360: "Wallet migration requires a signed reconciliation showing zero variance between the closing balance on the outgoing platform and the opening balance on the incoming one, per player and in aggregate." Symphony: "Automated reconciliation checkpoints to catch mismatches early."
8. **Fix 2, slices.** 1%, 10% and 100% are examples (labelled).
   - AWS Prescriptive Guidance, https://docs.aws.amazon.com/prescriptive-guidance/latest/best-practices-migration-cutover/cutover-stage.html : sending "a percentage of your users to newly migrated servers … has a key advantage over an all-at-once approach when it comes to rollback capability."
   - Microsoft Strangler Fig pattern, https://learn.microsoft.com/en-us/azure/architecture/patterns/strangler-fig : "the façade incrementally shifts requests from the legacy system to the new system." Symphony and Altenar also recommend phased moves.
9. **Copy every new bet back so the way home stays open.**
   - AWS Database Blog: "The replication stream from B to A' continues to run in case you require a rollback."
   - CockroachDB, https://www.cockroachlabs.com/docs/molt/migration-considerations-rollback : bidirectional replication (forward and failback together) "to maximize database synchronization".

## Illustrative on screen (labelled "example")
Balances (€20, €135, €8, €100, €85), player77, status codes, password scrambles, bet numbers, the €8 / €11 mismatch, and the 1% / 10% / 100% steps.

## Left out
Vendor "failure rate" figures for migrations (83%, "3 to 5 times more data quality problems"): second-hand or unsourced. TSB customer-impact counts: outlets differ.
