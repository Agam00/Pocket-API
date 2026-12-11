You are a world-class mobile product designer. REDESIGN my Android app "Pocket API" from scratch: new layouts, new navigation patterns, new visual style. Do not copy the current layout. Keep every FEATURE listed below (nothing may be lost), but you are free to move, merge, split, hide behind menus, or re-imagine how each one is presented. Design for a 6.7" Android phone (1080×2400), portrait, one-handed use (important actions within thumb reach at the bottom), light AND dark mode.

## What the app is

Pocket API is "Postman in your pocket": developers and QA testers use it to send HTTP API requests from their phone, read the responses, write quick tests ("checks"), and organise requests. It's offline-first and private: no account, no cloud; everything is stored on the phone and secrets are encrypted. It's built with React Native (Expo), so every design must be buildable with normal mobile components (views, lists, bottom sheets, tabs, images, SVG, simple animations). No web-only effects.

## Personality

Fun like Duolingo, precise like a developer tool. It has a cast of 3D characters (Microsoft Fluent 3D Emoji people) who appear in moments with speech bubbles, each with a fixed job:

- Coder: getting started, empty request screen ("Pick a template or type a URL, then tap Send")
- Astronaut: a request is sending
- Mechanic: network error / timeout ("Couldn't reach the server")
- Detective: bad request, failed checks, search with no results
- Superhero: all checks passed (celebration)
- Scientist: speed test
- Ninja: secrets and privacy
- Shrugging person: empty History
- Person tipping hand: empty Collections
- Teacher: onboarding
  Also 3D Fluent emoji objects as icons (rocket, package, alarm clock, gear, key, globe, high voltage, camera, party popper, plug, magnifying glass, floppy disk, shield, palette, stopwatch, broom, info, memo, lock).
  Celebrate wins (all checks passed), make errors friendly, never hide facts behind the fun.
  You may propose a new colour palette and typography, but keep: high contrast (WCAG AA), colour never used alone (always text too), HTTP method colours (GET, POST, PUT, PATCH, DELETE, HEAD, OPTIONS each distinct), status colours (2xx success, 3xx info, 4xx warning, 5xx error), a monospace font for URLs/JSON/code.

## Current navigation (you may change it)

4 bottom tabs: Request, Collections, History, Settings. Extra screens: Speed test, Scan QR code, Environments list, Environment detail, Collection detail, Onboarding. Dialogs are bottom sheets.

## EVERY SCREEN AND WHAT IT CONTAINS

### 1. Onboarding (first launch only)

- 3 swipeable cards with a big character each: (1) "Send any API request from your phone", (2) "Save, organise and test your requests", (3) "Private by design: no account, no cloud, secrets encrypted".
- Page dots, Skip, Next / Get started.

### 2. Request (the main screen, most important, most complex)

Top-level actions: New request (clears the editor, asks first if something would be lost), Copy as code, Speed test, Save to a collection.
Request building:

- Active environment selector ("No environment" / "Dev" …) that opens a picker of environments + "Manage environments".
- Method selector: GET, POST, PUT, PATCH, DELETE, HEAD, OPTIONS (coloured).
- URL field (monospace). Supports {{variables}}. Pasting a whole curl command imports everything (method, URL, headers, body, auth).
- While typing the URL: suggestions from recently used URLs ("Use https://…"); a row of quick-insert keys above the keyboard: Paste, {{, }}, https://, /, ?, &, =, .com.
- Below the URL: a preview of the final URL with variables filled in (secret values masked).
- Send button (becomes Cancel while sending). Disabled when the URL is empty.
- A banner when the request came from a collection: "Saved request 'Get user' in 'My API'", plus "edited" when changed, with an Update action.
- When the request is empty: "Start from a template" chips: Scan QR code, GET JSON, Query params, POST JSON, Bearer token, Form login, GraphQL.
  Editor sections (currently tabs; redesign freely):
- Params: key/value rows (each with an on/off checkbox, key, value, delete), "+ Add", empty text; synced both ways with the URL's ?query.
- Headers: same rows + quick presets (+ JSON content type, + Bearer token, + API key) + header-name suggestions while typing.
- Params, Headers, form fields and environment variables all have a "Bulk edit" switch: edit as text, one "Key: value" per line, "#" disables a line.
- Body: type None / JSON / Raw / Form. JSON has "Format JSON" and quick key inserts; smart quotes are auto-fixed; a warning when a GET/HEAD request has a body. Form = key/value rows.
- Auth: None / Bearer token / Basic (username + password) / API key (key name, value, send as header or query param).
- Checks (tests): preset chips (+ Status is 200, + Time < 1 s, + JSON field exists, + Body contains). Each check is a card: on/off, target (Status, Time ms, Header, Body, JSON path), operator (equals, not equals, <, >, exists, contains), expected value / header name / JSON path (e.g. data.items[0].id), remove. Count shown, e.g. "Checks (2)".
  Response area:
- Empty state (Coder character), Sending state (Astronaut + Cancel), Error state (Mechanic for network/timeout, Detective for invalid URL / invalid JSON / unknown {{variable}}), each with a clear title and message.
- Result header: status badge ("200 OK", coloured), time ("142 ms"), size ("1.2 KB"), checks summary ("✓ 2/2"), Copy (copies what's open), final URL.
- Checks banner: all passed → celebration (Superhero, "All 3 checks passed!"); some failed → "1 of 3 checks failed" (Detective). Failed checks open automatically.
- Body: pretty-printed JSON / XML / HTML (monospace, selectable), "Search in body" with match count, matching lines with line numbers and highlights; very large bodies truncated; binary responses show "Looks like a PNG image", size, and a hex dump of the first bytes.
- Headers: list of name/value (count in the label, e.g. "Headers (21)").
- Checks: each result ✅/❌ with the reason ("expected 404, got 200").

### 3. Copy as code (sheet)

- Languages: cURL, JS fetch, JS axios, Python requests, and QR code.
- Code box (monospace, scrolls sideways), Copy button with "Copied ✓".
- If the request uses {{variables}}: "Keep {{variables}}" vs "Fill in values" (warning: includes real secret values).
- QR code mode: big black-on-white QR of the request (as a curl command), hint "On another phone: Pocket API → Scan QR code", or "too big for a QR code" message.

### 4. Save request (sheet)

- Name field, choose a collection or create a new one.
- If the request came from a collection: "Update 'X'" vs "Save as new".

### 5. Speed test (screen)

- Character (Scientist): "Let's measure how fast this API really is!"
- The request (method + URL).
- Repeat: Times (5 / 10 / 25 / 50), At once (1 one-by-one / 3 / 5), note "Runs are not saved to History", "Send N times" button → Stop (x / N) while running.
- Results: stat tiles Min / Avg / p95 / Max, counts ("10 OK", "other status", "no response", status codes like 200×10), bar chart (one bar per run, coloured by status, dashed average line).
- From History: the last 30 sends of the same request, same stat tiles and chart, oldest on the left; or an empty message.

### 6. Scan QR code (screen)

- Camera permission states: asking, "Camera needed" explanation + Allow camera, or Open settings if permanently denied.
- Full-screen camera with a scan frame, hint "Point the camera at a Pocket API QR code".
- Invalid code → message + Scan again. Valid → fills the Request screen.

### 7. Collections (tab)

- Search across ALL saved requests (results show method, name, collection, URL).
- "+ New collection".
- List of collections: name, number of requests; tap opens; long-press → rename / delete.
- Empty state (Tipping-hand character): "No collections yet" + New collection.

### 8. Collection detail (screen)

- Title = collection name. List of saved requests: method, name, URL (monospace).
- Each request: tap opens it in the Request screen; ⋮ menu: Rename, Duplicate, Move to… (pick another collection), Delete.
- Empty / not-found states.

### 9. History (tab)

- Search (URL, method, status), filter All / Success / Errors, count ("12 requests" / "3 of 12"), Clear all.
- Each entry: method, URL, status (or "Timed out" / "Network error"), time taken, "5 min ago". Tap = open in Request; long-press = delete.
- Empty state (Shrugging character): "No requests yet". No matches state (Detective).

### 10. Settings (tab)

- Request timeout: 10 s / 30 s / 60 s.
- Keep history: Forever / 90 days / 30 days / 7 days (auto-delete older).
- Protect secrets from screenshots: On / Off.
- Appearance: System / Light / Dark.
- Environments (link, shows the active one).
- Backup: "Back up to a file" (collections + environments, never secrets, via the share sheet), "Import from a file" (shows what will be added, nothing is deleted).
- About: app version, short description, "Source code" link (GitHub).

### 11. Environments (screen)

- List: name, number of variables, active indicator, a control to make one active (or none), tap to edit.
- "+ New environment" (asks for a name).
- Empty state: explains {{baseUrl}} / {{token}}.

### 12. Environment detail (screen)

- Name field.
- Variables: key/value rows (+ bulk edit), explanation of {{name}} usage.
- Secrets: key/value rows with masked values (Ninja character: "encrypted on this phone, never in backups or screenshots"). This screen blocks screenshots.
- Actions: Delete (asks first), Share (exports this environment as a file, without secrets), Save.

## What I want from you

1. A new information architecture: is a 4-tab bar still right? Should the Request screen become a split view (request on top, response in a draggable bottom sheet)? Should Send be a big floating button within thumb reach? Should the editor sections be accordions, a bottom sheet, or swipeable pages? Propose the best answer and justify it in one sentence each.
2. High-fidelity designs for every screen above, in light mode, plus dark versions of Request and Response.
3. All states: empty, loading, error, success, and long content (a long JSON response, 20 headers, 10 checks).
4. A small component library you used (buttons, chips, method pill, status badge, key/value row, check card, cards, sheets, tabs, character + speech bubble), so I can build it once and reuse it.
   Keep it consistent across screens. Every interactive element at least 48 px. Text readable at a glance.
