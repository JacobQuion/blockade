<div align="center">

# ✕ BLOCKADE

**A pixel-art Chrome extension that shot-blocks me from my favorite time sink during finals week.**

*Yup, I'm here to shot block you :)*

![Blockade block page: a pixel-art Berkeley sunset with the Campanile, a Golden Gate Bridge in the distance and a "Remember why" dialog](docs/screenshot.png)

![Chrome](https://img.shields.io/badge/Chrome-Manifest%20V3-d97757?style=flat-square&labelColor=1d1c1a)
![JavaScript](https://img.shields.io/badge/Vanilla-JavaScript-d97757?style=flat-square&labelColor=1d1c1a)
![Canvas](https://img.shields.io/badge/Canvas-Pixel%20Art-d97757?style=flat-square&labelColor=1d1c1a)
![macOS](https://img.shields.io/badge/macOS-LaunchAgent-d97757?style=flat-square&labelColor=1d1c1a)

</div>

---

## Why I built it

Finals were two weeks out and I kept "just checking" a browser robotics sim. Ten minutes turned into two hours more than once. Generic site blockers didn't work for me because they are easy to click past and they don't give you anything better to do.

So I built my own. Blockade doesn't just say no. It turns the moment of temptation into a nudge back toward work: a quick reason to stop, the study resources I actually need and a little bit of humor so it doesn't feel like punishment.

## What it does

**Blocks the site instantly.** A Manifest V3 `declarativeNetRequest` rule redirects every page and subdomain of the blocked site to Blockade before it ever loads.

**Plays a sad trombone.** The moment you get blocked, a real trombone "wah wah wahhh" plays. Chrome normally won't play audio until you click, so the sound runs through an offscreen document started by the service worker.

**Reminds you why.** A game-style dialog types out one of 20 rotating reasons to get back to work (`Remember why (5/20)`). Click it for another.

**Points you somewhere useful.** One row of shortcuts to my Math 54 sheet, my CS 61A dashboard and a "Want it anyway?" button that opens a Claude chat which interviews me before I'm allowed back in.

**Keeps score.** The top right tracks how many times I've been blocked.

**Is hard to get around.** A macOS LaunchAgent watches Chrome and Safari tabs every two seconds, so turning off the extension doesn't reopen the door. It starts at login and restarts itself if killed.

## The art

Everything in the scene is drawn procedurally on a `<canvas>` at a low internal resolution and scaled up with `image-rendering: pixelated`. No image assets.

- **Dithered sunset sky** blended with a 4×4 Bayer matrix and twinkling stars
- **A 3D Campanile** seen from a corner, with a lit front face and a shaded side face, a teal copper spire, a softly glowing belfry and clock faces whose hands show the real time
- **Rolling hills** with a gap for a small Golden Gate Bridge, plus a slow shimmering bay and a crescent moon
- **A consistent pixel UI** built from CSS: chunky borders, hard drop shadows, CRT scanlines and pixel fonts (Silkscreen, Pixelify Sans and VT323)

The scene rescales its pixel size to the window, so the full page fits on one screen without scrolling.

## How it's built

```
extension/
├── manifest.json      MV3 manifest: blocking rule, storage, offscreen audio
├── rules.json         declarativeNetRequest redirect to the block page
├── background.js      service worker that spins up the offscreen audio player
├── offscreen.*        plays the trombone without needing a click
├── blocked.html       the block page layout and pixel UI styles
├── blocked.js         canvas scene, sprites, reasons, counters
├── sfx.js             Web Audio sound effects
└── guard.sh           macOS LaunchAgent that watches open tabs
```

**Stack:** vanilla JavaScript, HTML Canvas, CSS, the Web Audio API, Chrome Extensions Manifest V3 and a bash plus AppleScript LaunchAgent on macOS. No frameworks and no build step.

## Design decisions

- **Friction over force.** Nothing on a computer you own is truly unbreakable, so Blockade layers a few small speed bumps (the extension, the background guard and an optional Chrome policy) and makes the unblock path a conversation instead of a toggle.
- **Redirect, don't just block.** Every blocked visit lands on a page with a reason and a next step, so the urge becomes a few minutes of studying.
- **Make it fun to look at.** If I'm going to see this page dozens of times a day, it should feel like a game screen and not a scolding.

## Credits

- Fonts: [Silkscreen](https://fonts.google.com/specimen/Silkscreen), [Pixelify Sans](https://fonts.google.com/specimen/Pixelify+Sans) and [VT323](https://fonts.google.com/specimen/VT323) under the SIL Open Font License
- Trombone: built from trombone samples in [tonejs-instruments](https://github.com/nbrosowsky/tonejs-instruments) (MIT)

---

<div align="center">

Built by **Jacob Quion** · UC Berkeley

</div>
