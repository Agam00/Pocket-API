You are a senior mobile product designer. Design high-fidelity mobile app screens (Android, 1080×2400, portrait) for my app "Pocket API". Show every screen in LIGHT mode, and also give a DARK mode version of the Request screen.

## The app

Pocket API is "Postman in your pocket": a phone app for developers and testers to send HTTP API requests, check the responses, and organise their requests. It is offline-first and private. Everything is stored on the phone, there is no login, and secrets are encrypted. It is built with React Native (Expo), so design only things that can be built with normal mobile components: no web-only effects and no complex 3D rendering. The "3D" comes from images and shadows.

## Visual style (most important)

- A friendly, playful, game-like feel, like **Duolingo**, but still a serious developer tool. Fun on the outside, precise on the inside.
- **3D emoji characters**: use Microsoft **Fluent UI 3D Emoji** style illustrations (glossy, soft-lit, slightly cartoon 3D objects) as icons for sections, empty states, templates and success/error moments. Examples: 🚀 rocket for Send, 📦 package for Collections, 🕒 clock for History, ⚙️ gear for Settings, 🔑 key for Auth/Secrets, 🌍 globe for Environments, ⚡ high voltage for Speed test, 📷 camera for Scan QR, ✅ check / ❌ cross for test results, 🔍 magnifying glass for search, 💾 floppy disk for backup, 🛡️ shield for "protect secrets".
- **Chunky "3D" buttons, like Duolingo**: rounded rectangles (radius 16) with a thicker darker bottom edge (a 4px solid darker shade under the button) so they look pressable. When pressed, the button moves down and the edge disappears.
- **Brand colour** #208AEF (blue). Darker edge #1A6FC0. Success #079455 / bright green #12B76A, warning #F79009, error #D92D20, background #FFFFFF, cards #F2F4F7, text #101828, muted text #667085. Dark mode: background #0C111D, cards #1F242F, text #F5F5F6, primary #4BA3F5.
- **HTTP method colours** (used on pills everywhere): GET green, POST blue, PUT orange, PATCH purple, DELETE red, HEAD/OPTIONS grey.
- **Status code colours**: 2xx green, 3xx blue, 4xx orange, 5xx red.
- Typography: a rounded, bold, friendly sans-serif (like Nunito or Feather Bold) for titles and buttons, and a clean monospace (JetBrains Mono) for URLs, JSON and code.
- Generous spacing (8 / 12 / 16 / 24), big touch targets (at least 48px), cards with soft shadows, pill-shaped chips.
- Celebrate small wins in the Duolingo way: a short happy moment when all checks pass (a 3D party popper 🎉 plus "All 3 checks passed!"), and a friendly illustrated empty state instead of a blank screen.
- Accessibility: high contrast, never colour alone (always text with it, e.g. "200 OK").

## Navigation

A bottom tab bar with 4 tabs, each with a small 3D emoji icon above its label: **Request** (🚀), **Collections** (📦), **History** (🕒), **Settings** (⚙️). The selected tab is highlighted with a blue pill.

## Screens to design

1. **Request (home)**
   - Top bar: title "Request". Right-side icons: New request (+), Copy as code (</>), Speed test (speedometer), Save (bookmark).
   - Environment pill: "🌍 Dev ▾" (choose the active environment).
   - A request bar: a method selector pill (GET), a URL field in monospace ("{{baseUrl}}/users/1"), and a big chunky **Send** button. Below it, a small preview of the URL with variables filled in.
   - A row of keyboard helper keys above the keyboard: "https://", "/", "?", "&", "=", "{{ }}", "Paste".
   - When the request is empty: "Start from a template" chips, each with a 3D emoji: "📷 Scan QR code", "👤 Get a user", "📝 Create a post", "🔐 Login", "🌦️ Weather".
   - Editor tabs (segmented, pill style): **Params · Headers · Body · Auth · Checks (2)**. Show the Headers tab: key/value rows with on/off toggles, a delete icon, "+ Add header", suggestion chips (Content-Type, Authorization, Accept), and a "Bulk edit" switch.
   - Response section: a big status badge "200 OK" (green), "142 ms", "1.2 KB". Tabs: **Body · Headers · Checks**. The Body shows pretty-printed, syntax-coloured JSON in a code card, with a search field ("Find in response", "3 of 12"), a Copy button, and a "Pretty / Raw" toggle.

2. **Request: loading and error states**: a 3D rocket mid-flight with "Sending…" and a Cancel button. An error card with a 3D 🔌 plug: "Couldn't reach the server. Check your internet or the URL."

3. **Checks tab (tests)**: a list of checks such as "Status equals 200", "JSON id exists", "Response time below 500 ms". After sending, each one shows ✅ or ❌ with a reason ("expected 404, got 200"). There's a summary banner "2 of 3 checks passed", and a 🎉 celebration when all pass.

4. **Collections**: a search bar, then cards for each collection (3D 📦 icon, name "My API", "12 requests"), and a chunky "+ New collection" button. Empty state: a 3D open box, "No collections yet. Save a request to start one."

5. **Collection detail**: a list of saved requests, each showing a method pill, a name, and the URL in monospace. A ⋮ menu has Rename, Duplicate, Move to…, and Delete.

6. **History**: a search bar ("Search URL, method, status") and filter chips (All · Success · Errors). Each row shows a method pill, the URL, a status badge, the time ("142 ms") and "5 min ago". Long-press deletes, and there's a "Clear all" link. Empty state: a 3D clock, "Every request you send shows up here automatically."

7. **Speed test**: "GET https://…/posts/1" at the top. A **Repeat** card has "Times" chips (5 / 10 / 25 / 50), "At once" chips (1 / 3 / 5), and a big "⚡ Send 10 times" button. Results show 4 stat tiles (Min 97 ms · Avg 121 ms · p95 144 ms · Max 144 ms), "10 OK (200×10)", and a rounded bar chart (one green bar per run, with a dashed average line). A **From History** card has the same chart for past sends.

8. **Environments**: a list of environments (Dev, Staging, Production) with an "Active" badge. The detail screen shows a Variables list (baseUrl = https://api.dev…) and a **Secrets** section with a 🔑 3D key: masked values (••••••), an eye icon to reveal, and the note "Encrypted on this phone. Never included in backups or screenshots."

9. **Settings**: grouped cards, each with a 3D emoji:
   - 🎨 Appearance (System / Light / Dark)
   - ⏱️ Request timeout (10 s / 30 s / 60 s)
   - 🕒 Auto-clean history (Never / 7 / 30 / 90 days)
   - 🛡️ Protect secrets from screenshots (On / Off)
   - 🌍 Environments
   - 💾 Backup ("Back up to a file", "Import from a file")
   - ℹ️ About (version 1.0.0, GitHub link)

10. **Dialogs** (bottom sheets with rounded top corners and a drag handle):

- "Save request": a name field, a collection picker, "Update" / "Save as new".
- "Copy as code": language chips (cURL · fetch · axios · Python · **QR code**), a code card, and a Copy button. In QR code mode, a big black-on-white QR code on a white card with the hint "On another phone: Pocket API → Scan QR code".

11. **Scan QR code**: a full-screen camera view with a rounded scanning frame and corner brackets. Bottom panel: "Point the camera at a Pocket API QR code." A permission state with a 3D 📷 camera: "Pocket API uses the camera only to read QR codes. Nothing is recorded." and a chunky "Allow camera" button.

12. **Onboarding (3 swipeable cards)**, Duolingo-like, each with a big 3D illustration:

- 🚀 "Send any API request from your phone"
- 📦 "Save, organise and test your requests"
- 🔒 "Private by design: everything stays on your phone"

Then a big "Get started" button.

## Output

For each screen: the screen design, plus a short note listing the components used (e.g. "MethodPill, ChunkyButton, StatTile, EmojiIcon"), so I can build a reusable component library from them. Keep the components consistent across all screens.
