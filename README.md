## v0.10.5 — Varied case rewards

Cases with eligible cosmetics still grant a cosmetic plus one ticket of randomly selected rarity. After that pool is exhausted, cases grant credits only (50%), tickets only (20%, 1–3 of the same randomly drawn tier), or both (30%, 1–2 tickets). Uniform whole-credit ranges: Club 40–160, Royal 80–320, Imperial 150–600. Ticket rarity weights are shown in each case's details. The expected credit amount remains equal to the old fixed fallback. Ownership and existing reward history are unchanged.

## v0.10.4 — Case reveal continuity

Each reward card is updated in place when first revealed. Revealing another card, revealing all, or skipping remaining animations no longer rebuilds the grid or replays previously revealed cards.

## v0.10.3 — Lobby chip emblem

The banner chip always displays the CasinO C, retaining its equipped color, finish and edge pattern, including seasonal chips.

## v0.10.2 — Matching deck sets

Every existing card-back cosmetic now includes a coordinated face design, with catalog-derived ink and paper palettes, patterns and court-card embellishments. Card sets equip together with their original IDs, ownership, prices and rarities. The lobby banner reflects the equipped card set and chip. Collection previews show both sides. Equation Showdown retains the four game-significant color fills.

## v0.10.1 — 3D Lucky Dice

Each die now has six permanent pip faces with correct opposite sides, a 2.5-second staggered 3D tumble with diminishing bounces, and no outlined dice glyphs or question-mark placeholders. The landed faces match the existing reward receipt; reduced-motion and skip controls remain available. No changes to the economy or dice odds.

## v0.10.0 — Bonus Arcade

Four ticket-based bonus minigames: Lucky Wheel, nine-tile Scratch Cards, three-card Mystery Cards, and two-dice Lucky Dice. Each play awards virtual credits or an exclusive cosmetic; there are no paid entries and no cash value. Tickets are shared across the four games, available in Common, Rare, Epic and Legendary tiers. Every profile receives one starter Common ticket; login rewards, daily missions, case openings and first-time level/rank milestones award additional tickets. Every Club/Royal/Imperial case also grants a Common/Rare/Legendary ticket respectively, in addition to its existing reward. The six Arcade Royale cosmetic designs are exclusive to Epic and Legendary ticket rewards, with advertised credit fallbacks when those designs are owned. Odds are displayed before play. Signed-in rewards are generated and recorded server-side with sequence-based replay protection; guest rewards stay local. Animations may be skipped and reward history persists.

## v0.9.5 — Smarter Equation Showdown opponents

Nova and Vesper no longer declare Low merely because their absolute error is smaller than their High error. They estimate target competition from the public numbers, operators, required roots and possible unseen private cards, account for tie-breaks and approximate expected pot shares, and mix Low, High and occasional strong Swing declarations. They never inspect opponents' actual private cards, secret declarations, equations or deck order. The existing showdown and payout rules are unchanged: an uncontested target can still win, but it is no longer a reliable exploit of a predictable bot.

## v0.9.4 — Table experience polish

Based on player feedback: card reveal animations now gate action controls, updated totals, hand results, rewards, and progression announcements until the last animated card has finished. Reduced-motion users skip the gate. Table action panels are sticky near the bottom and scroll internally on shorter screens. All six games include a Rules button at the table; Doubt and Equation Showdown have three interactive example questions each. Settled practice hands display actual XP, credit, RP and chip deltas; private rooms show the chip result without progression rewards. Guest and server settlement accounting remains unchanged and rewards cannot be repeated. The lobby uses a balanced three-column desktop and two-column mobile grid.

## v0.9.3 — Level-up celebrations and God of Gamblers

Guest and cloud practice display a dedicated animated level-up card when a completed hand crosses an XP level, and a rank promotion card whenever earned RP crosses a rank threshold. Simultaneous promotions share a card. Notifications show the new level, XP earned, XP progress and (when relevant) the new rank crest, previous rank and RP earned; dismiss or continue anytime. Private rooms remain unranked. The final rank is now God of Gamblers (formerly Omega), with a custom four-aces and crowned-spade crest. Rank count and RP thresholds remain unchanged.

## v0.9.2 — Adaptive table stakes

Solo Blackjack and High & Low recalculate wager limits from the current chip stack each hand. The minimum is approximately 1% (at least 10); the maximum is approximately 20% (at least 100 where affordable), capped by the available balance, rounded to a stake denomination of 10 chips or larger for high balances. Example: 100,000 chips gives a 1,000–20,000 range in increments of 100.

Multiplayer practice and rooms use the smallest stack at the start of each hand to set common stakes. The base unit is 1% of that stack (at least 5 chips); Hold’em uses one/two units for blinds, Hold’em and Draw Five use two/four for early/late raise increments, and Doubt uses one unit for the ante and one to ten units for claim stakes, capped by both players' remaining chips. Equation Showdown uses an ante of 0.5% (at least 1) and a minimum raise increment of twice its ante. All stakes remain fixed during a hand, then adapt for the next hand. Existing raise counts, payout rules and wallet conversions remain unchanged.

## v0.9.1 — Adjustable wagers

All six tables have a play-chip amount slider. Blackjack and High & Low accept 10–100 in increments of 10, capped by the available stack; High & Low now locks the wager before revealing the first card. Doubt accepts a 1–50 chip claim stake as before. Hold’em and Draw Five accept adjustable bet/raise payments from the existing minimum to the player's remaining stack, with the existing three-raise limit and side pots. Equation Showdown accepts adjustable payments from the minimum to the smallest active effective stack, with two raises per round. Calls, antes, blinds, challenges, double and split remain rule-determined. Shared engine validation covers guest, private rooms and cloud practice.

## v0.9.0 — Practice wallet

Choose a whole-credit buy-in (1–1,000) for solo practice. Each credit converts to 100 fictional chips. On exit, uncommitted chips return to the wallet, including fractional credits. A separate daily 5-credit claim resets at midnight UTC+8. Private rooms retain their existing practice stacks.

## v0.8.4 — High & Low and dealing motion
- New solo High & Low practice game: one prediction per hand, ace high, equal-rank push, fixed ten fictional table chips. Guest and signed-in cloud practice are supported. Private rooms and credit wallets are unchanged.
- Stable card-slot animation now deals each new card, then flips visible cards. Existing hidden cards flip on reveal; Draw Five animates the public replacement count without showing hidden card identities. Reduced motion remains respected.

## v0.8.3 — Card reveal polish
- Card faces remain concealed until halfway through the flip, with matching back designs and continuous animation across table refreshes. Reduced-motion preference remains respected.

## v0.8.2 — Complete cosmetic collections
- 126 cosmetic designs across 21 themes, with all six cosmetic categories in every theme. 46 new designs; all existing IDs, ownership, equipped items, prices and sources are preserved. Added a theme filter to Collection. New designs use the existing earned-credit, weekly rotation and reward-case systems; no new currency or game mechanics.

## v0.8.1 — Rank numbering
- Standard divisions now progress I → II → III → IV. All 94 stages retain their existing RP thresholds, crest tier, and achievement requirements; only division names change.

## v0.8.0 — Club Market
- 80 cosmetics across six working categories: table themes, card backs, chip designs, profile frames, lobby themes and victory effects. Existing item IDs and equipped designs are preserved; four new default items are added automatically.
- Earned-credit shop, four discounted daily offers and three rotating weekly exclusives. Rotations use midnight UTC+8 (weekly reset Monday). Cases and exclusives are clearly marked in the catalog.
- Seven-claim non-consecutive daily login rewards, three daily missions, and three reward case tiers earned through completed practice hands and claims. Cases are not sold; they open to previously unowned eligible cosmetics, with published conditional odds or a fixed credit fallback. Cases and credits have no real-world value. Open 1–5 at once, reveal all, skip animation and revisit recent results.
- Private friend codes, mutual requests, accepted-friend stats and an optional RP leaderboard for Google accounts. The public leaderboard excludes everyone who has not opted in.
- Secure cloud admin dashboard: player stats, bounded cosmetic/credit/case grants, announcements and audit log. Admin privileges require a cryptographically verified Google credential with a verified email in the server-only `CASINO_ADMIN_EMAILS` environment variable (comma-separated). Leave unset to disable admin access; after configuration, sign out and sign back in. Do not hardcode email addresses or grant privileges in browser code. Existing Google accounts, profile progress and Supabase schema remain compatible. Guest inventory stays local and cloud inventory remains server-authoritative.

## v0.7.0 — Equation Showdown
- Adds the user's AxioM-inspired fifth table to guest practice, Google-authenticated cloud practice and private rooms. Four number cards, required square roots, multiplication replacements, two betting rounds, secret Low/High/Swing declarations, standard arithmetic precedence and split-pot settlement. Starting stack is 20 fictional chips per seat; next hand remains available while all seats can ante.
- Number and operator buttons build separate equations, show live validated values and support undo/clear. Opponent private number and expression remain hidden until reveal. The server validates card and operator identities and calculates results itself.
- Adds compact action icons, including a chip symbol for monetary-style fictional-chip actions, and a fifth-game achievement without changing the existing four-game achievement.
- Existing CasinO table format is retained; AxioM's optional timers, difficulty, tournament formats and expanded seat counts are not included.

# CasinO v0.5.0 — Card Club
The third studio game. A dependency-free browser card club with original emerald/gold visuals and four playable card-game modes. **All chips and cosmetic credits are fictional, have no cash value, and cannot be purchased, redeemed, or exchanged for real money.**

## Quick start
- Open `index.html` after extracting the ZIP. Offline practice works without an internet connection, build step, external fonts, or assets.
- The separately delivered self-contained HTML also runs practice directly; it has identical client/engine logic but no room server.
- On a modern browser, profile, cosmetics, achievements and practice progression are stored in local storage (browser-specific; private/file modes can restrict persistence). No account is needed.

## Private rooms (local or hosted)
1. Install Node.js 18 or later if needed.
2. In the extracted directory, run `node server.js` (or `npm start`).
3. Open **http://localhost:8080**. On another device on the same trusted Wi-Fi/network, open `http://<host LAN IP>:8080`. Allow the local server through your firewall if necessary.
4. Choose Private rooms, Create private room, or enter a friend's six-character room code. Host starts the match and advances settled hands. Empty seats are filled by AI; tables have three seats.
5. Stop the server with Ctrl+C. Set PORT to override 8080, or HOST=127.0.0.1 to restrict access to this computer.

The room server is authoritative: each player receives their own cards and the public board, not other private cards until showdown/reveal. It uses opaque per-seat tokens. Rooms are stored in RAM, expire after six hours of inactivity, and do not survive server restarts. This single-instance preview can be hosted on Render for private-code play with friends. It adds basic origin validation, rate limiting and security headers, but is not a production-scale security-reviewed service. There is no room reconnect flow, global leaderboard, or public matchmaking; a disconnected player can stall a hand. Guest practice progress is local; signed-in practice progress is server-validated and synced. Rooms are unranked. The Blackjack mode is single-player.

## Render deployment
1. Create a separate GitHub repository named CasinO; upload the contents of this directory (not the ZIP itself). Commit to main.
2. In Render, choose **New > Blueprint** and connect the repository. The included render.yaml defines one Free Node web service, a tested build command, health endpoint and automatic deployments on main commits. Choose a unique service name if needed. Review the plan before approving; no paid resources are specified.
3. Alternative manual configuration: Web Service, Runtime Node, main branch, Build Command `npm test`, Start Command `npm start`, Health Check Path `/healthz`, Free instance, Auto-Deploy On Commit. Render provides PORT and the server listens on 0.0.0.0.
4. Wait for the live URL. Open it on two devices, create a private room, join via room code, and finish one hand. Verify /healthz returns ok:true.
5. Subsequent commits to the linked main branch automatically deploy. Keep the service single-instance because room state is in memory.

Free service instances can spin down after 15 minutes of inactivity; room state disappears on restart, redeploy or spin-down. The first visit after idle may be slow. Guest profiles live in the local browser; optional Google accounts use Supabase cloud saves. Use play chips only. Room reconnection, public matchmaking and payment processing are not included. This is a private-room preview, not a real-money casino.

## Game rules implemented
### Texas Hold’em
- Three seats, 500 fictional chips each. Small/big blind 5/10. Two hole cards and five community cards.
- Minimum bet/raise increments: 10 chips preflop and flop, 20 on turn/river, max three raises each betting round.
- Check, call, bet/raise, fold; partial-stack all-in calls, side-pot handling and split pots.
- Standard five-card hand strength, including ace-low straights and kicker comparisons. Raise payments are bounded by the available stack.

### Blackjack
- One player vs dealer, 500 table chips, wagers of 10–100 in increments of 10 (subject to stack).
- Dealer stands on all 17s. Natural blackjack pays 3:2; even-money wins, pushes, busts.
- Hit, stand, double on two cards, split once on matching ranks. Split aces receive one card each. No insurance, surrender or re-splits.

### Draw Five
- Three seats, 5-chip ante, betting rounds with adjustable bets and minimum raise increments of 10 and 20 chips.
- After the first round, select zero to five cards to exchange. Other players see how many were drawn, not which cards.
- Standard poker showdown and pot settlement.

### Doubt
- An original house variant of suit-count bluffing, not a recreation of any TV show's production or specific card art.
- 50-card deck: ten each of spades, hearts, diamonds, clubs and wilds. Each of three seats starts with five hidden cards; 5-chip ante.
- Make a claim of at least N cards of a suit among **all** hands. Wilds count toward the declared suit. Each accepted claim must be replaced by a strictly greater count, in any suit.
- Choose stake 1–50, bounded by claimant and next player's available chips. A new claim returns the previous stake. A challenge matches the previous claim's stake.
- Reveal: if the count is at least N, claimant wins; otherwise challenger wins. The victor receives the ante pot and both contested stakes.
- The AI uses hypergeometric probabilities from its own cards, not opponent hands.
- There are no slot-purchase, elimination or TV-show-specific mechanics.

## Progression & cosmetics
Start with 300 cosmetic credits. Complete practice hands for 20 XP and 5 credits. A positive chip result gives an additional 10 XP, 5 credits and 12 RP; a negative result loses 5 RP (minimum 0); pushes give no RP. Level thresholds are 100 XP. Rank thresholds: Bronze 0, Silver 100, Gold 300, Platinum 650, Diamond 1100, Royal 1800. Six achievements. Three table themes and three card backs; two are free and four can be unlocked with cosmetic credits. Table chips reset to 500 when opening a new table; they are separate from cosmetic credits.

## Files
- `index.html` — app shell
- `style.css` — responsive visual design and card animations
- `app.js` — UI, bots, profile and private-room client
- `engine.js` — shared rules and card evaluator
- `server.js` — local private-room server
- `test.js` — deterministic checks and randomized engine simulations
- `test-server.js` — real HTTP integration test
- `test-ui.js` — DOM-independent client wiring smoke test
- `package.json` — commands (no dependencies)

## Testing
`npm test` runs all four suites. Engine simulations test chip conservation, termination, hand evaluation, hidden cards, side-pot refunds and blackjack accounting. The server integration test verifies room creation/join, host permissions, private card masking and a synchronized Doubt reveal. The client wiring test executes four complete local hands and checks profile/cosmetic operations.

A real Chromium rendering check could not run in the build environment because the installed launcher points to a missing browser executable. The interface has therefore been code/smoke tested but not screenshot-verified. No sound or music is included. The AI opponents are heuristic, not professional poker solvers.



## Google sign-in and cloud saves (v0.6.0)

Use **Profile / Sign in** in the lobby. Guests can continue normally; their existing browser profile remains separate, never overwritten by a cloud account. A new Google account starts with a fresh cloud profile, and returning accounts load their previous progress. We do not import editable local XP/RP/credits into the server-validated profile. Google accounts are keyed by a hash of the stable Google subject, not an email address. WorD and CheM progress are not merged.

Server-only environment variables: `GOOGLE_CLIENT_ID` (web client with the CasinO URL as an authorized JavaScript origin), `SUPABASE_URL`, `SUPABASE_SECRET_KEY` (or legacy `SUPABASE_SERVICE_ROLE_KEY`), and a random `SESSION_SECRET` of at least 32 characters. Do not expose secret values to browsers or commit them. Run the included `database.sql` only if the private `casino_state` table and row 1 do not already exist. The server uses a revision-checked write and never gives a browser direct database access. This singleton JSON storage is intended for the current small preview, not a large public deployment. The game table itself lives in memory; only completed hands, cosmetics, display name and profile statistics persist across restarts.

The account integration tests use generated test signing keys and a mocked database; a live Google sign-in must be verified by a user with an actual account.

## Rank artwork (v0.6.1)

Original casino-themed rank insignia: 25 visual families across all 94 stages, with division markers, individual motifs, an enlarged crest preview, and a responsive gallery. The previously duplicated final Eternal IV label is now Eternal Ascendant; its existing RP threshold and every other progression threshold remain unchanged.

