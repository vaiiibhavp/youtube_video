# POSTS: 2027-01-08-frozen-spin

Topic-sheet tech explainer (row 16): what happens to your money when a slot spin or casino game round is interrupted, and the "ghost bet" bug in wallets. Facts: `projects/2027-01-08-frozen-spin/FACTS.md`.

## Instagram Reel

**Caption**

Your slot game froze mid-spin. Is the bet lost, or did you win? 🎰

What usually happens behind a frozen online casino game:
1. It broke before the draw: no result exists, so the stake goes back.
2. It broke after the draw: the result stands, even if you never saw it.
3. It broke halfway through a bonus or blackjack hand: the game should resume from the same spot.
The sneaky one is the ghost bet: a late bet that lands after its own undo, and can still take the money. The fix: the wallet saves every undo and refuses the bet when it turns up.

Save this, or send it to whoever runs your wallet integration.
Does your wallet refuse a bet that arrives after its rollback?

18+ · educational, not gambling advice

#igaming #casinotech #softwareengineering #payments #onlinecasino

**Cover text options (≤ 6 words):**
1. Slot froze mid-spin. Who gets the money? (used on `cover.png`; 7 words, kept because it's the hook)
2. Frozen screen, saved result
3. The ghost bet, explained

**Reel cover:** `reels/2027-01-08-frozen-spin/cover.png` (grid crop: `cover-grid-3x4.png`).

**Alt text:** A cut-paper explainer. A slot game freezes on a phone while a game server keeps the saved result. Diagrams show three ways a spin can break, a late "ghost" bet that takes money after its own undo, and three fixes for the wallet.

## X (Twitter)

**Main post (with the video uploaded natively):**
A slot freezes mid-spin. The server may already know the result.

The nasty case is the ghost bet: the undo arrives before the bet, finds nothing to cancel, then the late bet lands and can take the money.

18+ · educational, not gambling advice

**Reply 1:** Sources: GB Gambling Commission, RTS 10 https://www.gamblingcommission.gov.uk/standards/remote-gambling-and-software-technical-standards/rts-10-interrupted-gambling · GLI-19 https://gaminglabs.com/wp-content/uploads/2024/06/GLI-19-Interactive-Gaming-Systems-v3.0.pdf

**Reply 2:** One test to run this week: send your wallet the rollback first, then the bet. If the balance moves, you have a ghost bet problem.

**Alternative hooks (A/B):**
- The reels are just the show. The result is on the server.
- What happens when "undo" arrives before "bet"?

## YouTube Shorts

**Title:** Slot froze mid-spin? What happens to your money

**Description:**
When an online slot freezes, the server's record decides who gets paid, not the screen. Here are three ways a game round breaks, and the ghost bet that fools wallets.
18+ · educational, not gambling advice.

In a normal spin the game server asks the wallet for the stake, draws the result, then sends the win, all under one round ID. If the spin dies before the draw, the stake goes back. If the signal drops after the draw, the result stands. If a bonus or blackjack hand stops halfway, the game should resume from the same spot. If the wallet's reply gets lost, the game server can send a rollback, which is an undo for that bet. When the undo arrives before a late bet, a wallet that forgets it can still take the money. The fixes: save every undo and refuse the late bet, give every money move its own ID, and hunt for rounds left open. Rules differ by market and by game, so check the game rules. The amounts, cards and IDs shown are examples.

Sources:
GB Gambling Commission, RTS 10: https://www.gamblingcommission.gov.uk/standards/remote-gambling-and-software-technical-standards/rts-10-interrupted-gambling
GLI-19, Interactive Gaming Systems: https://gaminglabs.com/wp-content/uploads/2024/06/GLI-19-Interactive-Gaming-Systems-v3.0.pdf

#Shorts #iGaming #CasinoTech #SoftwareEngineering

## Posting time
- Europe/London: 13:00 · US Eastern: 08:00 (B2B audience; a working day is better than a holiday).
