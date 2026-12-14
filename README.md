# RWX Baker • Arknights: Endfield Message Generator/Custom Baker Maker

> **An in-browser recreation of the "Baker" messaging app and a message generator for *Arknights: Endfield*.**

[![Live Tool](https://img.shields.io/badge/Live_App-baker.rwyn.app-ffd200.svg?style=flat&logoColor=black)](https://baker.rwyn.app/)
[![License: AGPL v3](https://img.shields.io/badge/License-AGPL_v3-blue.svg)](LICENSE)
[![Zero Trackers](https://img.shields.io/badge/Trackers-Zero-brightgreen.svg)](privacy.html)
[![Client-Side Only](https://img.shields.io/badge/Processing-100%25%20Client--Side-orange.svg)](privacy.html)
[![Fan Project](https://img.shields.io/badge/Project-Non--Commercial%20Fan%20Work-lightgrey.svg)](notice.html)

First and foremost, GLORY TO HYPERGRYPH!<br>GLORY TO THE COMMUNITY OF PLAYERS WHO MAKE THIS UNIVERSE THRIVE.

**RWX Baker** is a lightweight and pixel-faithful *(god it was painful)* web tool that lets you craft mock conversations, roleplay dialogues, and story scenarios using the in-game **Baker** SNS app styling from **Arknights: Endfield**. In short, an authentic **Arknights: Endfield Message Generator** & **Endfield Custom Baker Maker**.

*RWX (ar-vi-ex) comes from RWyn (ar-win) eXperiments, like any other tool, app or bot of mine.*

---
<br>
<p align="center" style="display: flex; justify-content: center; align-items: center; gap: 20px;">
  <img src="rwxbaker-assets/ui/extra-backups/favicon-bakerVer-noBlankSpace.png" width="32%" alt="RWX Logo">
  <img src="showcase/endfield-logo.png" width="24%" alt="Endfield Logo">
</p>

## Table of Contents

- [Features](#features)
- [Want to run it locally?](#want-to-run-it-locally)
- [Repository Structure](#repository-structure)
- [Customization & Theming](#customization--theming)
- [Contributing](#contributing)
- [Creator's Note](#creators-note)
- [Disclaimer & Intellectual Property](#disclaimer--intellectual-property)

## Features

- **Faithful Design:** *Meticulously* replicated UI styling, speech bubbles (9-slice scalable), custom fonts (*HarmonyOS Sans* & *Bender*), and very similar visual accents.<br>*I'm not touching CSS for a long time. I'm losing my mind...*
- **Complete Character List:**
  - 35 Playable Operators (Perlica, Chen Qianyu, Wulfgard, Ember, Laevatain, Yvonne, Kay, Mimino, etc. — kept up-to-date as new characters drop)<br>
  - 30 Game NPCs (Eliza, Dannier, Alexander, Fiona, etc.)<br><br>
  <img src="showcase/character-list.gif" width="40%" alt="character-list"><br>
  - Endmin (Female & Male) identity toggles, plus a **Custom User** profile option.<br><br>
  <img src="showcase/user-identity.png" width="40%" alt="user-identity"><br><br>
- **Custom Characters & Built-In Circular Avatar Cropper:**
  - Create unlimited custom characters (OCs, crossovers, NPCs) right from **`+ NEW`** (Terminal Mode) or **`+ CUSTOM CHARACTER`** (Classic Studio), or customize the **User** side (`F | M | Custom`).
  - Built-in client-side circular avatar cropper with drag-to-pan, mouse-wheel/slider zoom (`1.0x–3.5x`), drag & drop / clipboard paste (`Ctrl+V`), soft-edge framing, and live in-chat ring preview.
  - Custom characters and custom user profiles are stored locally in your browser (`localStorage`) and automatically bundled inside exported `.json` scenario backups.
- **Stickers & Emojis:**
  - Full collection of **168 game stickers** with searchable/grid picker (excluding skland stickers).
  - **38 game emojis** for in-text embedding and message reactions.<br><br>
 <img src="showcase/stickers_new.png" width="40%" alt="sticker-levi"><br>

- **Single & Group Conversations:**
  - Toggle between 1-on-1 chats and multi-character group channels.
  - Custom group titles and dynamic speaker switching.<br>

  **Group chat example:**<br>
  <img src="showcase/group-chat_new.png" width="60%" alt="group-chat">

- **System Status & Transmission Events:**
  - Replicates Baker's in-game connection and session status banners (`went offline.`, `is now online.`, `joined the group.`, `left the group.`).
  - Quick 1-click presets or custom status events with full click-to-edit and drag-and-drop reordering support.<br><br>
  <img src="showcase/system-status-offlineOnline.png" width="55%" alt="system-status-offline-online"><br>

- **Mission & Quest Directive Events:**
  - Custom mission title and location inputs just like in-game version. `mission_name` & `location_name`. Example below: <br><br>
  <img src="showcase/mission-event-example.png" width="60%" alt="mission-event-example">
- **Interactive Dialogue Composer** *(Skuqre take notes)*:
  - Standard speech bubbles for incoming & outgoing.
  - Image bubbles, yes you can send images with **real-time drag resizing**.<br><br><img src="showcase/image-msg_new.gif" width="40%" alt="image-msg"><br>
  - Dialogue choices, you can add 1 or 2 choices like the in-game version.<br>Clicking on it will send it as a message/reply.<br><br><img src="showcase/choices_new.png" width="50%" alt="choices"><br>
  - Emoji reactions attached to individual messages.<br>Yes you can react to messages just like in-game version of the app.<br><br><img src="showcase/reactions_new.png" width="40%" alt="reactions"><br>
  - Quick inline editing (click any message or layer to modify text or sender).<br>Compose Context mode automatically switches to Edit Mode when a message is selected.<br><br><img src="showcase/edit-mode.gif" width="40%" alt="edit-mode">
- **Drag-and-Drop Reordering:**
  - Reorder messages directly in the conversation viewport, click and hold the message bubble and move around,<br>Or via the **Conversation Layers** panel on bottom left, click and move the selected message.<br><br><img src="showcase/reorder-msg_new.gif" width="50%" alt="reorder-msg">
- **High-Resolution PNG Export:**
  - **Screen Mode:** Captures the current visible frame. Set as default, captures the render on the screen at that moment.
  - **Full Chat Mode:** Stitches the entire conversation from start to finish into a single continuous image.<br>Not recommended for very long conversations. For those try Multi-Page mode instead. 
  - **Multi-Page Mode:** Automatically segments long conversations into sequential slides (`RWX-Baker-1.png`, `RWX-Baker-2.png`, etc.) with continuity overlap for social media carousels.
  - **Anti-Leak Telemetry Stamp:** Exports and live viewports automatically include a subtle Endfield OS URL telemetry stamp (`/// BAKER.RWYN.APP`, `baker.rwyn.app // RWX`, `[RWX] baker.rwyn.app`, `// baker.rwyn.app [TERMINAL]`, or `// RWX.SYS-01 [baker.rwyn.app]`) to verify fan/community origin.<br><br>Click on the HINTS button see more tips about these export options.<br><br>
  ![ExampleExportOptions](showcase/export-options.gif)
- **Dual Viewports & Terminal Mode:**
  - **Tablet & Phone Viewports:** Switch seamlessly between standard **Tablet** (default in-game aspect ratio) and compact **Phone** mode.
  - **Full Terminal Mode (Default Homepage):** Full-screen *re-imagination* of the in-game Baker screen/terminal interface:
    - **Channels Sidebar (460px):** Multi-channel session list supporting both direct 1-on-1 links and multi-operator group chats, with **collapsible multi-thread sub-dialogs** (matching in-game Baker) when the same contact or group has multiple conversations.
    - **Independent Save / Load JSON Backups:** Export and import multi-channel terminal setups with drag-and-drop JSON file support, complete with cross-mode safeguards (prevents accidental imports between Tablet and Terminal JSON formats).
    - **Full Terminal, One Page & Multi-Page PNG Export:** Dedicated **Full Terminal** (complete Channels list + active dialogue), **One Page** (current chat viewport only), and **Multi-Page** capture options at crisp 2x resolution with zero capture darkening.<br>
    - **Import From Game (380+ Real In-Game Dialogues):** Don't feel like typing out a whole real Baker chat from scratch just to remix a meme? Click **`IMPORT FROM GAME`** to browse **386 real in-game operator, group, and NPC dialogues**:
      - **Search & Filter:** Filter by Operators, Groups, or NPCs and search by character, quote, or topic.
      - **Live Branch Switcher:** Preview the full conversation and switch between branching dialogue choices right inside the modal before importing.
      - **1-Click Editable Import:** Load any dialogue as a brand-new channel (`ADD AS NEW CHANNEL`) or swap it into your active channel (`REPLACE CURRENT`) — emojis, reactions, status banners, and mission cards come along automatically, ready to edit or export as 2x PNG.
      - **Zero Load Penalty:** Minified archive (~0.96 MB) is lazy-loaded only when you open the modal.<br>
    - **Mobile Terminal UI Rework:** FINALLY! Full mobile overhaul for screens &le; 900px (iPhone, Android, and narrow foldables like Galaxy Z Fold). Turns out most traffic was on mobile *(I thought everyone was on PC, bruh)*:
      - **Tactical View Switcher:** Segmented navigation bar switching cleanly between **CHAT VIEW**, **TRANSMITTER** (composer), and **CHANNELS** instantly.
      - **Floating Quick Compose & View Chat:** Seamless 1-tap toggles between reading dialogue and drafting responses on small viewports.
      - **Mobile PNG Export:** Dedicated export button for Mobile only.<br>
    
    **Example LIVE and exported render versions:**<br>
<p align="center" style="display: flex; justify-content: center; align-items: center; gap: 10px;">
<img src="showcase/terminal-showcase-new.png" width="45%" alt="terminal live full showcase">
<img src="showcase/terminal-showcase-export.png" width="45%" alt="terminal-view-export"><br>
</p>

- **100% Private & Client-Side:** No sign-ups, no cookies, no advertising, and no analytics. Every keystroke, every word and any image export is processed strictly within your local browser.

- **Map Decorations (Archived):**
  - Topographic map isoline decorations have been archived from the default toolbar toggle in favor of the new frosted glass backdrop filters (`backdrop-filter: blur()`), it was either this or map deco, and honestly this looks pretty neat so map deco goes to archive. All used CSS variables, assets, and JS handlers remain fully preserved in the code for custom forks and user styling (see the **[customization guide](CUSTOMIZATION.md)**).

---

## Want to run it locally?

RWX Baker has **zero build dependencies**, it runs directly out of the box using vanilla HTML, CSS, and JS.<br>I wanted it to be this way from the start. Anyone can easily run it.

**NOTE:** If you want to make adjustments for the actual LIVE version *(by sending PRs)*, don't hardcode any values in html<br> or js because everything in css file is tuned for easy pixel-perfect adjustments. You can use the same for your local fork as well.

1. **Clone the repository:**
   ```bash
   git clone https://github.com/rwynx/RWX-Baker.git
   cd RWX-Baker
   ```

2. **Serve the directory:**
   Use any lightweight local HTTP server to avoid CORS restrictions:

   *Python:*
   ```bash
   python -m http.server 8000
   ```

   *Node.js:*
   ```bash
   npx serve .
   ```

   Or use the VS Code Live Server extension I guess.

3. **Open in your browser:**
   ```
   http://localhost:8000
   ```

---

## Repository Structure

```
├── index.html                           # in-game fullscreen Baker terminal mode (homepage)
├── classic.html                         # classic tablet & phone studio mode
├── terminal.html                        # redirect to index.html (legacy bookmark compatibility)
├── watermark-styles.html                # interactive watermark lab & code generator
├── CUSTOMIZATION.md                     # CSS variables, offsets & styling guide
├── privacy.html                         
├── notice.html                          
├── LICENSE                              # GNU AGPL-3.0 source code license
├── NOTICE                               # attribution & Hypergryph IP addendum
├── showcase                             # example screenshots
├── rwxbaker-css/
│   ├── style.css                        # complete studio & preview styling
│   ├── mobile.css                       # responsive engine for classic studio mode
│   └── terminal.css                     # terminal mode, mobile engine & in-game baker UI layout
├── rwxbaker-js/
│   ├── app.js                           # app core logic & state
│   ├── terminal.js                      # terminal mode logic
│   ├── sns-archive.js                   # in-game Baker dialogue browser, branch switcher & importer
│   ├── custom-characters.js             # custom characters, custom user profile & circular avatar cropper
│   ├── characters.js                    # shared operator & NPC database
│   └── dom-to-image-more.min.js         # client-side image rendering engine
└── rwxbaker-assets/                     # only used bundle
    ├── avatars/                         # operator & NPC portraits
    ├── data/                            # minified in-game SNS dialogue archive (lazy-loaded)
    ├── deco/                            # chat bubble skins & frame graphics
    ├── emoji/                           # game emojis
    ├── fonts/                           # harmonyOS sans & bender web fonts
    ├── icons/                           # UI action icons
    ├── stickers/                        # 168 game stickers (excluding skland stickers)
    ├── ui/                              # site assets/backgrounds etc.
    └── watermarks/                      # Endfield OS telemetry & URL watermark stamps
```

---

## Customization & Theming

Want to do some lazy edits/tweaks to layout? Adjust chat dimensions, or skin the UI? I took my damn time and put everything together, all sizing and offset parameters are *cleanly* exposed via native CSS variables. You can check this **[customization guide](CUSTOMIZATION.md)** for details on stuff like:
- Adjusting device frames like left (editor) and right (message) panel sizes, locations (tablet vs. phone aspect ratios)
- Bubble alignments, avatars, and media offsets (stickers, images etc.)
- Header asset controls, move the chat header assets around (especially phone view asset pos needs help)
- Topographic map decoration controls and opacity
- Export watermark stamp styles, positions, and live tuning workbench (**[LIVE • Watermark Styles](https://baker.rwyn.app/watermark-styles.html)**)
- Glow effects, animated button borders, and color themes
- Terminal mode canvas sizing, channel column widths, and notch variables in `terminal.css`.
- And some other stuff

---

## Contributing

Contributions are welcomed. If you'd like to help:
- Adding newly released characters, NPCs, or stickers as the game updates,
- Reporting UI rendering bugs or recommending workflow,
- Submitting localization or accessibility improvements,

Feel free to open an **issue** or submit a **pull request**.

**NOTE:** If you want to make adjustments for the actual LIVE version, dont hardcode values<br> in html or js because everything in css file is tuned for easy pixel-perfect adjustments.

---

## Creator's Note

> *"RWX Baker is a project born out of my eternal love for Arknights: Endfield. As a day 1 player, it’s fair to say that Endfield is my comfort game at this point. The Arknights universe had a big impact on me, just as it did on everyone else, but Endfield’s environment design, music, everything about it... brings me such peace that I constantly feel the urge to do something for the community, as if I should give something back for this game I received for free. It’s truly a unique kind of love... I did my best and created a Baker interface that’s an exact replica of the one in the game. I hope you’ll create your own dialogues and have fun with it.<br><br> I’d like to extend my eternal gratitude to everyone who uses RWX Baker, speaks highly of it on platforms like Reddit and Discord, and shares their memes and mock-up conversations with the entire community... and of course, to HYPERGRYPH for creating this universe, that I hold so dear in my heart."*
>
> &mdash; **Rwyn**

---

## Disclaimer & Intellectual Property

First and foremost, GLORY TO HYPERGRYPH!

- **RWX Baker** is an independent, non-commercial fan creation developed for creative entertainment and community storytelling purposes under fair fan-use principles.
- No ads, no trackers, no logins, no analytics, no donations, nothing.<br>**RWX Baker is fully FREE and will always be this way.**
- *Arknights: Endfield*, the "Baker" communication system (instant messaging app), character names, designs, lore, and related trademarks are the sole and exclusive intellectual property of **HYPERGRYPH Co., Ltd.** and **GRYPHLINE Pte. Ltd.**
- This project is **not** affiliated with, endorsed by, or sponsored by HYPERGRYPH or GRYPHLINE.
- Original source code is licensed under the **[GNU Affero General Public License v3.0 (AGPL-3.0)](LICENSE)** (see [NOTICE](NOTICE) for scope & attribution terms). Forks and hosted/modified versions must keep original attribution (**Rwyn** ([rwyn.app](https://rwyn.app)) / this repository) and release their modified source code under AGPL-3.0 as well. Third-party game intellectual property remains exclusively with **HYPERGRYPH Co., Ltd.** and **GRYPHLINE Pte. Ltd.**

For details, see [NOTICE](NOTICE) ([live Notice & Disclaimer](https://baker.rwyn.app/notice.html)) and [Privacy Policy](https://baker.rwyn.app/privacy.html).
