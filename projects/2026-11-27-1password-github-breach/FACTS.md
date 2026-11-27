# FACTS — 1Password backend breach via an employee's GitHub account (disclosed 25 Nov 2026)

Primary source: 1Password, "Update on a security incident involving 1Password's backend systems", 25 Nov 2026 — https://1password.com/blog/update-on-nov-2026-security-incident

Note on method: the cloud session's network policy blocked direct page fetches of 1password.com and the news sites, so the wording below comes from the quoted text that web search returned for these pages. Each claim matched in the primary post **and** in at least one major outlet. Before posting, the creator should re-read the 1Password post directly (see "claims to double-check" in NOTES.md).

| # | Claim (as used in the reel) | Sources | Quoted wording |
|---|---|---|---|
| 1 | Way in: one employee's corporate GitHub account was compromised | 1Password post; BleepingComputer; SecurityWeek; Help Net Security | BleepingComputer headline: "1Password customer data stolen after employee GitHub account breach". Help Net Security: "1Password breached through hijacked employee GitHub account, customer names and emails stolen". 1Password: an attacker "had gained access to an employee's corporate GitHub account" |
| 2 | Investigation began 19 Nov 2026; disclosed 25 Nov 2026 | 1Password post (dated 25 Nov); The Hacker News; MSSP Alert; 9to5Mac (25 Nov) | "1Password began investigating the breach on November 19 after detecting indications that an employee's GitHub account had been compromised"; "initiated an investigation on Nov. 19 after detecting suspicious activity" |
| 3 | Attacker copied source code from private repositories and reached the CI/CD (build) system | 1Password post; The Hacker News; BleepingComputer | "the attacker copied source code from private repositories and gained access to a continuous integration and continuous delivery/deployment system"; "accessed its continuous integration and continuous delivery (CI/CD) environment, potentially exposing internal infrastructure credentials" |
| 4 | The CI/CD system holds infrastructure secrets | 1Password post; The Hacker News | CI/CD holds "infrastructure related secrets in order for our product to work." |
| 5 | Attacker pushed malicious code into backend services and pulled customer records | 1Password post; BleepingComputer; The Register | Pushed "malicious code to backend services"; 1Password "restored clean versions of affected services". The Register headline: "Hackers help themselves to 1Password's source code and customer data" |
| 6 | Data taken: names, email addresses, account & user IDs, sign-in/account timestamps, some tokens from invitation and recovery emails | 1Password post; BleepingComputer; Help Net Security; computing.net | "customer names and email addresses, account and user IDs, and timestamps for account creation and last sign-in"; "the leaked data also included tokens from certain emailed invitation links and account recovery links" |
| 7 | Vaults not accessed: vault contents, vault keys, recovery keys, apps & extensions unaffected | 1Password post; SecurityWeek; BleepingComputer | "customer vaults, keys that protect customer vaults, account recovery keys, 1Password apps, and browser extensions" were not affected; "customer vault contents were never accessed by, or available to, the attacker"; "encrypted customer vaults and the keys protecting them were not compromised" |
| 8 | Vaults are encrypted on the device with the account password + Secret Key, which 1Password doesn't have | 1Password post; 1Password security design (long-standing); reporting on it | 1Password "does not have access to your password or secret keys"; the Secret Key "is generated on your device" and the company says it never sees it |
| 9 | A stolen invitation/recovery token can't open an account by itself; it also needs an SSO sign-in or an emailed code | 1Password post; The Hacker News; computing.net | "only when combined with an SSO sign-in or a six digit code sent to the user's registered email address. The token is not able to get access to the account by itself." |
| 10 | Codes lengthened from six digits to ten characters | 1Password post; The Hacker News; Cryptopolitan | "lengthened the codes used in invitation and recovery emails from six digits to ten characters as a precautionary measure"; "This makes brute force guessing practically impossible" |
| 11 | Response: GitHub account disabled, stolen token revoked, clean services restored, exposed credentials rotated | 1Password post; BleepingComputer; Help Net Security | "disabled the affected GitHub account, revoked the stolen token, and removed the access the attacker created"; "restored clean versions of affected services, and rotated or revoked potentially exposed infrastructure credentials" |
| 12 | Number of affected customers not disclosed | BleepingComputer; Help Net Security; TechSpot | the disclosure did not "specify the total number of customers whose account records were exposed"; "1Password has not said how many people are affected" |
| 13 | Main risk now is phishing; check unexpected invites/recovery emails in the app or by typing the address | 1Password post; 9to5Mac; Digital Trends | be "cautious of phishing attempts in the form of unexpected emails about 1Password, such as invitations or account recovery requests that you did not initiate"; check "the app or type its web address directly into their browser" |

## Shown on screen as examples (labelled "example" / "illustrative")
- Account activity log rows (scene 2): "illustrative". Shows the reported sequence (clone, CI, push). These are not real log lines.
- Ledger values "Jane Doe", "jane@example.com", "A1B2-C3D4", timestamp: "(example)".
- Secret Key string "A3-EXMPL-XXXXXX-XXXXX": "format shown is an example".
- Codes "482917" and "K7Q2M9XA4P": "example values".
- Phishing email: "example of a fake email".

## Dropped / not used
- 1Password's total user count (around 15M in one outlet): not the number affected, so left out.
- A vendor write-up says SRP parameters and public keys were also taken. It isn't in 1Password's disclosure, so it's left out.
- Advice from third parties to reset every password: 1Password says passwords and Secret Keys weren't affected and no customer action is needed, so it's left out.
- Whether the new codes are "alphanumeric", and the size of their character set: wording varies between outlets, so the reel says only "ten characters".
