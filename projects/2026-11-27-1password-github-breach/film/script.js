// Voiceover lines (our wording). *word* = keyword (accent colour in captions), max one per caption chunk.
// PAUSE_BEFORE: extra silence (s) before the turn (line 5) and before the verdict (line 9).
window.LINES = [
  "*One* hacked GitHub account. That's how an attacker got inside *1Password.*",
  "On November nineteenth, the company spotted signs that an employee's *work account* had been taken over.",
  "With it, the attacker copied *private* source code, and reached the *build pipeline,* the system that ships the company's software.",
  "1Password says the attacker pushed *malicious code* into its backend, then pulled customer records out.",
  "Taken: *names and emails,* account IDs, sign-in times, and some tokens from *invite and recovery* emails.",
  "But the vaults? *Never touched,* according to the company.",
  "Your vault is *encrypted* on your device, with your password and a *Secret Key* the company never sees. A server copy is just *scrambled data.*",
  "And a stolen recovery token *can't* open an account alone. It also needs a sign-in or an emailed code, which 1Password just stretched from six digits to *ten characters.*",
  "The company disabled the account, revoked the token, and *rotated* exposed credentials. It hasn't said *how many* customers were hit.",
  "So the real risk now is *phishing.* An unexpected invite or recovery email? Don't click. Open the *app* yourself."
];
window.PAUSE_BEFORE = { 5: 1.0, 9: 1.0 };
window.WORDS = null;
window.SAY = [
  [/1Password/g, "One Password"],
  [/GitHub/g, "Git Hub"],
  [/IDs/g, "I Dees"],
  [/sign-in/g, "sign in"]
];
