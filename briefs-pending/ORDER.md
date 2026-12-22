# Open-model briefs waiting on each other (2026-12-22)

Run each with `DELEGATE_BASE=origin/<base branch> bash lifecycle/delegate_here.sh "$(cat FILE)" 3`, at most 3 at once.
The base is the branch named, or main once that branch has merged. Delete this branch when all are merged.

| Brief | Waits on (base) |
|---|---|
| brief-ticket.txt (ticket-engine) | DONE: PR #745 |
| brief-builders.txt (DeepSeek on the dispatcher) | DONE: PR #746 |
| brief-neon.txt (Gemini 4 Neon for strong builds) | main |
| brief-locality.txt (gateway place) | main |
| brief-pred.txt (yes/no facts on vital IDs) | main |
| brief-card.txt (ticket card) | ticket-engine |
| brief-rail.txt (device key) | ticket-engine |
| brief-manifest.txt (models and purposes) | ticket-engine |
| brief-voice.txt (card read aloud) | ticket-card |
| brief-card2.txt (expiry, revoke all, chained log) | ticket-card |
| brief-rail2.txt (passkey step-up for T3) | ticket-rail slice 1 |
| brief-rail3.txt (OpenTimestamps anchor; add its threat model before merge) | ticket-card slice 2 |
| brief-pred2.txt (facts read under a ticket) | ticket-engine AND predicates slice 1 on main |
| brief-manifest2.txt (model on each Council proposal) | AI Council #744 AND manifest slice 1 on main |
| brief-voice2.txt (speak to the Inbox) | main |
| brief-card3.txt (Inbox item to drafted ticket) | ticket card AND manifest slice 1 on main |
| brief-locality2.txt (ticket place sent by the Life OS) | locality slice 1 AND AI Council #744 AND ticket card on main |
| brief-manifest3.txt (true Built-by, fix test leak) | main |

Review note: Gemini is OFF the build ladder (thought-signature 400s via the OpenAI-compatible endpoint). The Neon build must route Gemini through opencode native google provider, not the compatible endpoint, before it can work.
| brief-voice3.txt (T3 summary heard before passkey) | rail slice 2 AND voice slice 1 on main |
| brief-pred3.txt (signed fact statement) | rail slice 1 AND predicates slice 2 on main |
| brief-builders3.txt (monthly dollar caps) | PR #746 on main |
| brief-voice4.txt (Bengali, Telugu, Tamil for tickets and voice) | voice slices 1 AND 2 on main |
| brief-locality3.txt (where it really ran, shown and logged) | locality slice 2 on main |
| brief-rail4.txt (gateway verifies device-signed tickets; adds cryptography; strong-tier: Claude review, threat model before merge) | rail slice 1 on main |
