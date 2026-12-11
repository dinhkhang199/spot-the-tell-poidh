# Spot the Tell — AI & Scam Detection Challenge

A free, dependency-free, mobile-friendly browser game that teaches people to spot
scams and AI tricks by **tapping the exact tell** — the single clue that gives a
message away, or the cue that proves it's legitimate.

This game was built as an entry for
[poidh Base Bounty #1586](https://poidh.xyz/base/bounty/1586) —
*"Build the best AI scam detection game."*

- Play: <https://dinhkhang199.github.io/spot-the-tell-poidh/>
- Source: <https://github.com/dinhkhang199/spot-the-tell-poidh>
- Bounty: <https://poidh.xyz/base/bounty/1586>

Tap the clues before submitting a verdict. Each case scores the verdict and clue selection independently. The takeaway explains how to verify the situation through a trusted channel.

## The 8 cases

**Tier 1 — Everyday Inbox & SMS**
1. Package delivery toll text with the lookalike domain `parcel-fee.example`
2. A legitimate bank security notice (verify sign-in history in the official app and keep one-time codes private)
3. Grandparent/family urgent "new number" WhatsApp money request

**Tier 2 — AI Impersonation & Fake Stores**
4. AI voice-clone "boss" voicemail with synthetic cadence, a mismatched callback
   number, and secrecy pressure
5. Sponsored 90%-off brand store with a newly registered domain and off-platform
   payment

**Tier 3 — Modern Crypto/Tech & Support Traps**
6. Fake "account support / airdrop claim" asking for a seed phrase or a wallet
   drain approval
7. A legitimate 2FA prompt you triggered yourself (versus unsolicited push fatigue)
8. Deepfake livestream giveaway — "send 1 to get 2 back"

## Score card

At the end you get a final score, a rank badge (*Sharp Neighbor*, *Family Shield*,
or *Careful Investigator*), and a **dynamic Canvas score card** you can
download as a PNG or share with a link. Each of the 17 scores has its own preview image and page.

## Educational design for families & seniors

- Large type, high contrast, and a calm "security desk" look.
- No timers and no score pressure on individual clues — the goal is learning.
- Jargon-free explanations and a single, clear "safe move" for every case.
- Works from a 320px phone up to a 1280px desktop with zero horizontal scroll.
- No accounts, no tracking, no network calls. Everything runs in your browser.

## Running it

There is no build step and no dependencies. Just open `index.html` in any
modern browser, or serve the folder with any static file server:

```sh
# from the site/ directory
python -m http.server 8000
# then visit http://localhost:8000
```

Files:

```
index.html    # page, meta tags, layout
style.css     # editorial security-desk theme
app.js        # game logic, cases, canvas score card
LICENSE       # MIT
.nojekyll     # for GitHub Pages
```

## AI-assistance disclosure

This game's code and content were developed with the help of AI tools and then
tested in a browser with automated checks. All scenarios are fictional, illustrative examples used for
education — they are not real messages and do not describe real people,
companies, or accounts.

## License

MIT © 2026 dinhkhang199. See [LICENSE](./LICENSE).
