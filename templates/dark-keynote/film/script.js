// Voiceover lines (our wording). *word* = keyword (accent colour in captions).
// WORDS (optional) = real word timings from ASR: [{w, t0, t1}] per line. Until then, timings are estimated.
window.LINES = [
  "*Six point three billion dollars.* Gone from Binance in about *twenty minutes.*",
  "And it may have started with *one laptop.*",
  "October twenty-ninth, just after four p.m. in New York, coins start draining out of Binance's hot wallets, on about *ten blockchains* at once.",
  "A hot wallet is the *always-online* wallet that pays out your withdrawals. Think of a bank teller's *cash drawer.*",
  "Binance's first lead: a DevOps engineer's *hacked laptop.* From there, attackers may have reached an internal service and sent withdrawals *nobody approved.*",
  "On Ethereum, they used a new feature, *EIP-7702.* With *fifty pre-signed approvals,* they turned a hot wallet into a *sweeper* that emptied itself into their addresses.",
  "Those approvals carried *real Binance signatures.* So the weak spot was not Ethereum. It was Binance's own *signing system.*",
  "Investigators traced it to *TraderTraitor,* a North Korea-linked group also blamed for last year's *one-point-five-billion-dollar* Bybit hack.",
  "Tether and Circle froze the stablecoins, about *half* the haul. The Bitcoin and Ether? *Nobody can freeze those.*",
  "Binance covered the losses itself, and by November fourth said *ninety-eight percent* was refilled.",
  "The blockchains did exactly what they were told. What broke was the system *telling them what to do.*"
];
window.WORDS = null;
window.SAY = [
  [/EIP-7702\./g, "E I P, seventy-seven oh two."],
  [/TraderTraitor,/g, "Trader Traitor,"],
  [/Bybit/g, "Bye-bit"]
];
