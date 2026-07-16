# NBA Snap Rewards — Prototype

A clickable, mobile-first React Native (Expo) prototype demonstrating a full
**EARN → TRACK → REDEEM** loop for an NBA x Snapchat rewards campaign.
No backend — everything runs on local React state, so every interaction
works offline during a demo.

## What's inside

- **Header** — campaign logo pill, title, tagline, and a "Start Earning" CTA
  that scrolls straight to the challenge.
- **Points Dashboard** — live Snap Points balance, a progress bar toward the
  first reward, and a "View My Rewards" shortcut. Balance updates instantly
  and shows an animated `+100` when you earn points.
- **EARN — NBA Trivia Challenge** — a real, working multiple-choice question.
  The submit button is disabled until you pick an answer; wrong answers can
  be retried; the correct answer (`1 point`) awards 100 Snap Points once.
- **TRACK** — a stage tracker (Earn/Track/Redeem) plus an activity summary
  and timeline that reflect your actual progress.
- **REDEEM** — a list of digital rewards you can unlock with points. Buttons
  disable automatically if you can't afford a reward, and redeeming updates
  your balance immediately with a confirmation toast.

## Requirements

- Node.js 18+
- npm (comes with Node)
- The Expo Go app on your phone (iOS App Store / Google Play) **or** an
  iOS/Android simulator, **or** just run it in a web browser.

## Run it

```bash
# 1. Install dependencies
npm install

# 2. Start the Expo dev server
npx expo start
```

Then:

- **On your phone:** open the Expo Go app and scan the QR code shown in the
  terminal / browser tab.
- **In a simulator:** press `i` (iOS) or `a` (Android) in the terminal.
- **In a browser (fastest for a quick demo):** press `w` in the terminal, or
  run `npx expo start --web`.

## Project structure

```
nba-snap-rewards/
├── App.js            # Entire app — header, dashboard, trivia, track, redeem
├── app.json           # Expo config
├── babel.config.js
├── package.json
└── README.md
```

Everything lives in `App.js` on purpose — it's a self-contained prototype,
easy to read top-to-bottom and easy to hand off.

## Notes for the demo

- Answer "1 point" on the trivia card to earn +100 Snap Points and watch the
  balance + progress bar animate.
- Once you have 100+ points, scroll to **REDEEM** (or tap "View My Rewards")
  and redeem "Digital Court Access Pass" or "Team Edition AR Lens Pack" to
  complete the full loop.
- No real player photos, team logos, or copyrighted assets are used —
  visuals are built from color, shape, emoji, and typography only.
