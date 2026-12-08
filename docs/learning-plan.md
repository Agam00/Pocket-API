# 🎯 Pocket API: Learning Plan

> **Goal:** not "I read about it", but **"I can build it and explain it."**
> Use this together with [`notes.md`](./notes.md) (the detailed explanations).

**Contents**

1. [How to use this plan (5 steps)](#1-how-to-use-this-plan-5-steps)
2. [Start here: the map of the app](#2-start-here-the-map-of-the-app)
3. [The journey of one Send tap](#3-the-journey-of-one-send-tap)
4. [What changed since the early notes](#4-what-changed-since-the-early-notes)
5. [Reading order (with time)](#5-reading-order-with-time)
6. [Weekly routine](#6-weekly-routine)
7. [Level 1: Rebuild small pieces (from a blank file)](#7-level-1-rebuild-small-pieces-from-a-blank-file)
8. [Level 2: Build new features ALONE](#8-level-2-build-new-features-alone)
9. [Level 3: Build your own backend and test it with your app](#9-level-3-build-your-own-backend-and-test-it-with-your-app)
10. [Testing practice (your SDET edge)](#10-testing-practice-your-sdet-edge)
11. [Explain it out loud (2-minute answers)](#11-explain-it-out-loud-2-minute-answers)
12. [Interview question bank](#12-interview-question-bank)
13. [Progress checklist](#13-progress-checklist)

---

## 1. How to use this plan (5 steps)

| Step                 | What you do                                             | How often                  | Time      |
| -------------------- | ------------------------------------------------------- | -------------------------- | --------- |
| 1. **Map**           | Read sections 2–4 of this file                          | Once                       | 30 min    |
| 2. **Read**          | One section of `notes.md`                               | Daily                      | 20–30 min |
| 3. **Test yourself** | Answer the section's Self-check **without looking**     | Daily, right after reading | 10 min    |
| 4. **Rebuild**       | One Level 1 exercise from a blank file                  | Weekly                     | 1–2 h     |
| 5. **Explain**       | Answer one question from section 11 out loud, record it | Weekly                     | 15 min    |

Later, when the app is shipped: **Level 2** (new features alone) and **Level 3** (your own backend).

> **Why this works:** reading feels like learning, but your brain only keeps what it has to
> _pull out_ (self-check) and _use_ (rebuild). That's called **active recall** and
> **deliberate practice**. Re-reading is the weakest way to learn.

**Golden rules**

- **Small and daily** beats long and rare.
- **Stuck for more than 20 minutes?** Look only at the part you need, then close it and continue.
- **Got it wrong?** Good. That's exactly the part you're learning. Write it in your own words.

---

## 2. Start here: the map of the app

Think of the app as a **restaurant**:

| Restaurant                    | App                | Folder                 |
| ----------------------------- | ------------------ | ---------------------- |
| Dining room (what guests see) | Screens            | `src/app/`             |
| Furniture, plates             | Reusable UI pieces | `src/components/`      |
| Kitchen (does the real work)  | Logic, no UI       | `src/features/`        |
| Order board everyone can see  | Global state       | `src/store/`           |
| Store room (kept overnight)   | Database           | `src/db/` + `*Repo.ts` |

### Folder by folder

| Folder                                  | What lives there                                                  | Key files                                                                                                                 |
| --------------------------------------- | ----------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------- |
| `src/app/`                              | **Screens.** Every file is a route (Expo Router)                  | `(tabs)/index.tsx` Request · `history.tsx` · `collections.tsx` · `settings.tsx` · `collection/[id].tsx` · `environments/` |
| `src/app/_layout.tsx`                   | App root: database provider, environment loader, navigation stack |                                                                                                                           |
| `src/components/ui/`                    | Generic building blocks                                           | `Button`, `Input`, `Chip`, `SegmentedTabs`, `Dialog`, `SearchBar`, `QuickKeys`, `ScreenStates`                            |
| `src/components/request/`               | The request editor                                                | `RequestBar` (method + URL + Send), `RequestEditor` (tabs), `KeyValueEditor`, `BodyEditor`, `AuthPanel`, `ChecksPanel`    |
| `src/components/response/`              | The response panel                                                | `ResponseView`                                                                                                            |
| `src/features/http/`                    | **The engine:** builds and sends requests                         | `sendRequest`, `buildUrl`, `buildRequestInit`, `applyAuth`, `urlParams`, `useSendRequest`                                 |
| `src/features/environments/`            | `{{variables}}`, environments, secrets                            | `variables`, `environmentsRepo`, `secretsRepo`                                                                            |
| `src/features/history/`, `collections/` | SQL for saved data                                                | `historyRepo`, `collectionsRepo`                                                                                          |
| `src/features/curl/`                    | cURL import/export                                                | `tokenize`, `parseCurl`, `toCurl`                                                                                         |
| `src/features/checks/`                  | Assertions                                                        | `runChecks`                                                                                                               |
| `src/features/search/`                  | Search helpers                                                    | `search`                                                                                                                  |
| `src/features/typing/`                  | "Type less" helpers                                               | `textHelpers`, `headerPresets`                                                                                            |
| `src/store/`                            | Zustand stores                                                    | `requestStore` (the open request), `settingsStore` (persisted), `environmentStore` (active variables)                     |
| `src/db/`                               | Database setup                                                    | `migrations.ts`                                                                                                           |
| `src/hooks/`                            | Reusable hooks                                                    | `useFocusData`, `useDebouncedValue`, `useCursorInsert`                                                                    |
| `src/types/http.ts`                     | Shared types                                                      | `KeyValue`, `Auth`, `Check`, `HttpMethod`                                                                                 |
| `.maestro/`                             | End-to-end tests on a real phone                                  | `subflows/open-app.yaml` + one file per flow                                                                              |

### Where data lives (4 places)

| Where                     | What                                  | Survives app restart? | Why there                       |
| ------------------------- | ------------------------------------- | --------------------- | ------------------------------- |
| `useState` in a component | Which tab is open, dialog open/closed | ❌                    | Only that component cares       |
| Zustand store (memory)    | The open request, active variables    | ❌                    | Many screens need it, instantly |
| SQLite (`pocket-api.db`)  | History, collections, environments    | ✅                    | Lots of data, needs queries     |
| kv-store (settings)       | Timeout, which environment is active  | ✅                    | Small preferences               |
| SecureStore               | **Secrets** (tokens, passwords)       | ✅                    | Encrypted by the OS             |

---

## 3. The journey of one Send tap

Learn this by heart. It's the best "explain your project" answer.

```
👆 Tap "Send"                                   src/app/(tabs)/index.tsx → handleSend()
 │
 ├─ 1. Snapshot the request       getRequestSnapshot()           (store/requestStore.ts)
 │      and the active variables  useEnvironmentStore.getState()
 │
 ├─ 2. useSendRequest.send()      loading = true, AbortController for Cancel
 │      │                                                         (features/http/useSendRequest.ts)
 │      └─ sendRequest()                                          (features/http/sendRequest.ts)
 │          a. resolveRequest     {{baseUrl}} → real values; unknown var → stop with error
 │          b. applyAuth          Auth tab → Authorization header / ?api_key
 │          c. buildUrl           add https://, validate, add enabled params
 │          d. buildRequestInit   headers + body + default Content-Type, JSON check
 │          e. fetch()            with timeout (AbortController + setTimeout)
 │          f. read body          arrayBuffer → size, TextDecoder → text
 │          g. return HttpResponse   (or throw RequestError: timeout / network / ...)
 │
 ├─ 3. runChecks()                ✅/❌ for each check              (features/checks/runChecks.ts)
 │
 ├─ 4. scroll to the response     ScrollView ref + onLayout
 │
 └─ 5. addHistory()               INSERT into SQLite, trim to 500 (features/history/historyRepo.ts)
        (only if a response came back, or timeout/network error)
```

**One-sentence version:** _"The screen takes a snapshot of the request, the engine resolves
variables, adds auth, builds and sends it with a timeout, then the screen runs the checks and
saves it to history in SQLite."_

---

## 4. What changed since the early notes

The notes are a **diary**: early sections show the code as it was then. Here's what changed later.

| Early section says                                      | Now                                                                | Changed in |
| ------------------------------------------------------- | ------------------------------------------------------------------ | ---------- |
| 1.2–1.3: Request screen state in `useState`             | Moved to the global `requestStore` (Zustand)                       | 3.1        |
| 2.1: `sendRequest` = build + fetch                      | Now starts with `resolveRequest` (variables) + `applyAuth`         | 5.1, 5.2   |
| 2.1: `RequestConfig` has method/url/params/headers/body | Also has `auth` and `checks`                                       | 5.2, 6.3   |
| 2.1: URL field has a placeholder URL                    | Now "URL, or paste a curl command" (cURL import)                   | 6.1        |
| Blueprint: Drizzle ORM                                  | We used **plain SQL** (`*Repo.ts` files), on purpose               | 4.1        |
| `tokens.ts` exports one fixed `colors` object           | Two palettes + `useTheme()` / `makeStyles()`; styles are hooks now | 8.4        |
| `toCurl` builds the request itself (6.1)                | Shares `prepareExport` with the other code generators              | 8.1        |
| Settings has only the timeout                           | Also has the Environments link                                     | 5.1        |
| `useSendRequest().send` returns nothing                 | Returns `SendOutcome` (response or error)                          | 4.1        |

When a section looks different from the code, **the code is right**. Open the file and compare.

---

## 5. Reading order (with time)

About **4 weeks at 30 min/day**. ⭐ = most important for interviews.

| Week | Sections in `notes.md`                            | Focus                                            |
| ---- | ------------------------------------------------- | ------------------------------------------------ |
| 1    | 0.1–0.5, 0.11–0.12 ⭐, 0.15, 1.1–1.3              | How RN/Expo work, routing, components, keyboard  |
| 2    | 2.0, 2.1 ⭐, 2.2, 2.3 ⭐, 3.1 ⭐                  | The request engine, testing, state management    |
| 3    | 4.1 ⭐, 4.2, 4.3, 5.1 ⭐, 5.2 ⭐                  | SQLite, migrations, variables, auth, security    |
| 4    | 6.1, 6.2 ⭐, 6.3 ⭐ + sections 11–12 of this file | Parsing, search, assertions, E2E, interview prep |

Skip for now (read only if curious): 0.6–0.10, 0.13–0.14, 0.16–0.22 (setup details).

---

## 6. Weekly routine

| Day     | Task (30–45 min)                                          |
| ------- | --------------------------------------------------------- |
| Mon–Thu | Read one section + its self-check                         |
| Fri     | Explain one question from section 11 out loud (record it) |
| Sat     | **Rebuild** one Level 1 exercise (1–2 h)                  |
| Sun     | Rest, or redo the self-checks you got wrong this week     |

**Track it:** tick the boxes in [section 13](#13-progress-checklist). Seeing progress keeps you going.

---

## 7. Level 1: Rebuild small pieces (from a blank file)

**How:**

1. Create the file in a **practice folder**: `src/practice/` (or a separate scratch project).
2. Write it **without opening my version**. Use the spec below.
3. Write the tests listed (Jest). Run `npx jest src/practice`.
4. Only then compare with my file. Write down 1 thing mine does better and 1 thing yours does better.
5. Delete the practice file (or keep it in a branch `practice/...`, never merge it).

Ordered from easy to hard. ⏱ = expected time.

### L1-1 · `formatBytes` / `formatDuration` ⏱ 30 min · Easy

- **Build:** `formatBytes(1536) → "1.5 KB"`, `formatDuration(1234) → "1.23 s"`, `formatDuration(85) → "85 ms"`.
- **Tests:** 0 bytes, exactly 1024, MB values, under/over 1 second.
- **Learn:** pure functions, edge cases, `toFixed`.
- **Compare with:** `src/utils/format.ts`

### L1-2 · `statusColor` ⏱ 20 min · Easy

- **Build:** 2xx → green, 3xx → blue, 4xx → orange, 5xx → red.
- **Tests:** 200, 299, 301, 404, 500, and a weird one like 99.
- **Compare with:** `src/features/http/statusColor.ts`

### L1-3 · `useDebouncedValue` ⏱ 45 min · Easy–Medium

- **Build:** a hook that returns the value only after it stopped changing for `delayMs`.
- **Tests:** with `renderHook` + fake timers (remember: in RNTL v14, `await` renderHook/rerender/act).
- **Learn:** `useEffect` cleanup, timers, testing hooks.
- **Compare with:** `src/hooks/useDebouncedValue.ts` (6.2)

### L1-4 · `searchWords` + `filterHistory` ⏱ 45 min · Medium

- **Build:** split a query into lowercase words; keep entries where **every** word appears in `method url status`.
- **Tests:** empty query, two words in any order, status code, case-insensitive.
- **Compare with:** `src/features/search/search.ts` (6.2)

### L1-5 · `resolveText` (variables) ⏱ 1 h · Medium

- **Build:** replace `{{name}}` (spaces allowed: `{{ name }}`) with values; return `{ text, missing }`.
- **Tests:** two variables, a missing one, `{{toString}}` must NOT match a built-in.
- **Learn:** regex with a capture group, `replace` with a function, `hasOwnProperty`.
- **Compare with:** `src/features/environments/variables.ts` (5.1)

### L1-6 · `buildUrl` ⏱ 1 h · Medium

- **Build:** add `https://` if missing, reject non-http(s), validate with `new URL`, add enabled params.
- **Tests:** `api.com/x`, `ftp://x` (error), params with spaces and `&`, disabled params skipped.
- **Compare with:** `src/features/http/buildUrl.ts` (2.1)

### L1-7 · `getJsonPath` + mini `runChecks` ⏱ 1.5 h · Medium

- **Build:** `getJsonPath({a:{b:[1,2]}}, "a.b[1]") → { found: true, value: 2 }`. Then checks for status equals and JSON exists/equals.
- **Tests:** missing path, `null` value counts as found, array index out of range.
- **Compare with:** `src/features/checks/runChecks.ts` (6.3)

### L1-8 · A repo function with SQL ⏱ 1.5 h · Medium

- **Build:** `searchSavedRequests(db, query)` using `LIKE ? ESCAPE '\'` and `json_extract`.
- **Test it for real** with Node's built-in SQLite (`node:sqlite`, see 6.2): create the tables, insert 4 rows, check `user_id` doesn't match `userXid`.
- **Learn:** parameters vs string-gluing, LIKE escaping, JOIN.
- **Compare with:** `src/features/collections/collectionsRepo.ts`

### L1-9 · `applyAuth` + `toBase64` ⏱ 1 h · Medium

- **Build:** Bearer/Basic/API-key → header or param; base64 that works with `ä` and `€`.
- **Tests:** compare base64 with `Buffer.from(text).toString('base64')` in Node.
- **Compare with:** `src/features/http/applyAuth.ts` (5.2)

### L1-10 · `tokenize` (shell words) ⏱ 2 h · Hard

- **Build:** `curl -H 'A: b' "x \"y\"" a\ b` → `['curl', '-H', 'A: b', 'x "y"', 'a b']`, plus `\` line continuations.
- **Tests:** the ones in `src/features/curl/__tests__/tokenize.test.ts`. Copy **only the tests**, make them pass.
- **Learn:** state machines, character-by-character parsing.
- **Compare with:** `src/features/curl/tokenize.ts` (6.1)

### L1-11 · A migration ⏱ 1 h · Medium

- **Build:** add migration **v4** in a practice copy: a `notes TEXT` column on `saved_requests`.
- **Check** with `node:sqlite`: a v3 database upgrades to v4 and keeps its rows; running twice does nothing.
- **Learn:** `PRAGMA user_version`, transactions, "never edit a shipped migration".
- **Compare with:** `src/db/migrations.ts` (4.1)

> 💡 **Trick:** copy a test file from `__tests__/`, delete the implementation, and make the
> tests pass again. The tests are the spec.

---

## 8. Level 2: Build new features ALONE

Real features that **don't exist yet**. Do these after the app ships. Each one is a portfolio
point and a great interview story ("I designed and built X").

**For each feature:**

1. Write a mini plan first (5 lines: what, where, data, edge cases, tests).
2. New branch: `feat/<name>`.
3. Build + unit tests + one Maestro flow.
4. Add a section to `notes.md` in your own words.

| #   | Feature                                      | What it does                                                                                                   | You'll learn                                                             | Level    |
| --- | -------------------------------------------- | -------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------ | -------- |
| F1  | **Dark mode**                                | Follow the phone's theme (and a Settings override)                                                             | `useColorScheme`, theme tokens, context or store                         | ⭐⭐     |
| F2  | **Duplicate / rename / move** saved requests | Long-press menu in a collection                                                                                | SQL UPDATE, dialogs, list refresh                                        | ⭐⭐     |
| F3  | **Update saved request in place**            | "Save" overwrites the opened request instead of creating a copy                                                | Tracking "where did this request come from", dirty state                 | ⭐⭐     |
| F4  | **JSON tree viewer**                         | Collapsible JSON in the response, tap a value to copy its path                                                 | Recursion in React, performance with big data                            | ⭐⭐⭐   |
| F5  | **Extract to variable** (request chaining)   | Tap a value in the response → save it as `{{token}}` in the environment                                        | Login → use token flows, store + DB updates                              | ⭐⭐⭐   |
| F6  | **Check results in History**                 | History shows ✅ 3/3 or ❌ per entry                                                                           | **Migration v4** (new column), updating repo + UI                        | ⭐⭐⭐   |
| F7  | **Collection runner**                        | Run every request in a collection, show a pass/fail report                                                     | Sequential async, cancel, progress UI                                    | ⭐⭐⭐   |
| F8  | **Export / import a collection** (JSON file) | Share a collection with a teammate                                                                             | `expo-file-system`, `expo-sharing`, `expo-document-picker`, validation   | ⭐⭐⭐   |
| F9  | **Multipart / file upload**                  | Body type "form-data" with files                                                                               | `FormData`, document picker, content types                               | ⭐⭐⭐   |
| F10 | **Import a Postman collection**              | Read Postman's v2.1 JSON                                                                                       | Mapping a foreign format, unknown fields, warnings                       | ⭐⭐⭐⭐ |
| F11 | **App lock**                                 | Fingerprint/face to open the app                                                                               | `expo-local-authentication`, app state                                   | ⭐⭐     |
| F12 | **GraphQL mode**                             | Query + variables editor, sends POST JSON                                                                      | GraphQL basics                                                           | ⭐⭐⭐   |
| F13 | **Code generation**                          | Copy a request as JavaScript `fetch`, `axios` or Python `requests`                                             | Reusing the cURL export idea for other formats, string templates         | ⭐⭐     |
| F14 | **Folders in collections**                   | Group requests inside a collection                                                                             | Migration (`parent_id`), tree data in SQL, nested lists                  | ⭐⭐⭐   |
| F15 | **Global variables**                         | Variables that work in every environment                                                                       | Merging scopes (global → environment → secret), precedence rules         | ⭐⭐     |
| F16 | **Save responses**                           | Keep the last response of a saved request, compare with the new one                                            | Storing big text safely (size limit), migration, a simple diff           | ⭐⭐⭐   |
| F17 | **Response preview**                         | Show HTML pages and images instead of raw text                                                                 | `react-native-webview`, `expo-image`, content types                      | ⭐⭐     |
| F18 | **OAuth 2.0 (client credentials)**           | Get a token from a token URL automatically, then use it as Bearer                                              | OAuth basics, token expiry, reusing F5 (save token to a variable)        | ⭐⭐⭐   |
| F19 | **WebSocket tester**                         | Connect, send messages, see incoming messages live                                                             | The built-in `WebSocket` API, connection states, a live message list     | ⭐⭐⭐   |
| F20 | **OpenAPI / Swagger import**                 | Turn an API spec (JSON) into a collection                                                                      | Reading a big spec format, mapping paths + methods + params              | ⭐⭐⭐⭐ |
| F21 | **Cookies view**                             | Show cookies the server set (`Set-Cookie`), per site                                                           | Cookie format, how the phone's networking stores cookies                 | ⭐⭐     |
| F22 | **Share to Pocket API**                      | Share a cURL command or URL from any app (browser, docs, chat) → it opens as a request                         | Android share intents, `expo-share-intent` / config plugin, dev build    | ⭐⭐⭐   |
| F23 | **Share a request as a QR code**             | Show a QR code for a request; another phone scans it and gets the request                                      | QR generation + camera scanning, compact encoding (base64 + compression) | ⭐⭐⭐   |
| F24 | **Bulk edit headers/params**                 | Switch the key-value editor to plain text: paste `Key: value` lines                                            | Parsing text ↔ rows, round-trip tests                                    | ⭐⭐     |
| F25 | **Request templates**                        | Start a new request from a template ("JSON POST", "Login", "GraphQL")                                          | Data-driven UI, reusing loadRequest                                      | ⭐       |
| F26 | **Repeat N times (mini load test)**          | Send a request N times (in a row or a few at once), show min/avg/max/p95 time and errors                       | Concurrency limits, percentiles, cancel, not hammering servers           | ⭐⭐⭐   |
| F27 | **Search inside a response**                 | Find text in a big response body, highlight matches, jump between them                                         | Highlighting text, performance with large strings                        | ⭐⭐     |
| F28 | **Pretty XML/HTML**                          | Indent XML and HTML responses like JSON                                                                        | A small XML formatter (tokenizer again, like 6.1)                        | ⭐⭐     |
| F29 | **Hex view for binary**                      | Show binary responses (images, files) as hex + ASCII, with the size                                            | Bytes, `Uint8Array`, hex dumps                                           | ⭐⭐     |
| F30 | **Response time chart**                      | Chart a saved request's response times from History                                                            | Querying history per URL, simple SVG charts (`react-native-svg`)         | ⭐⭐⭐   |
| F31 | **Backup & restore**                         | Export everything (collections, environments, history; secrets optional) to one file, restore on another phone | File system + sharing, versioned backup format, validation               | ⭐⭐⭐   |
| F32 | **Export/import environments**               | Share an environment's variables (never secrets by default)                                                    | JSON format, merging on import                                           | ⭐⭐     |
| F33 | **Auto-clean old history**                   | Delete history older than 7/30/90 days (setting)                                                               | SQL `DELETE … WHERE created_at < ?`, app-start tasks                     | ⭐       |
| F34 | **Hide secrets in screenshots**              | Block screenshots/screen recording while secrets are visible (Android)                                         | `expo-screen-capture`, privacy UX                                        | ⭐⭐     |
| F35 | **Home-screen widget**                       | Run a saved request with one tap from the home screen, see the status                                          | Android widgets in RN (dev build), app ↔ widget data sharing             | ⭐⭐⭐⭐ |
| F36 | **Scheduled checks + notifications**         | Run a request's checks every X minutes in the background; notify if one fails                                  | `expo-background-task`, `expo-notifications`, battery limits             | ⭐⭐⭐⭐ |

**Suggested order:** F1 → F2 → F6 → F5 → F4 → F7 → F8. (F6 teaches migrations, the most
important "real app" skill. F5 + F7 are the best interview stories.)

### Free roadmap (no servers, no paid services)

**All features F1–F36 cost nothing:** they run fully on the phone and only use free
libraries (F22, F35 and F36 need a development build instead of Expo Go, still free) (`expo-file-system`, `expo-sharing`,
`expo-document-picker`, `expo-local-authentication`, `react-native-webview`, `expo-image`,
the built-in `WebSocket`). Each release is a Play Store update and a LinkedIn post.

| Version     | Theme                   | Features                                                                                                                   | Effort          |
| ----------- | ----------------------- | -------------------------------------------------------------------------------------------------------------------------- | --------------- |
| **v1.1**    | Everyday comfort        | F1 Dark mode · F2 Duplicate/rename/move · F3 Update in place · F13 Code generation                                         | ~1 week         |
| **v1.2**    | Power user              | F5 Extract to variable · F15 Global variables · F6 Checks in History · F7 Collection runner                                | ~1–2 weeks      |
| **v1.3**    | Bring your data         | F8 Export/import · F10 Postman import · F20 OpenAPI import                                                                 | ~1–2 weeks      |
| **v1.4**    | Better responses        | F4 JSON tree · F17 HTML/image preview · F16 Save + compare responses                                                       | ~1 week         |
| **v1.5**    | More protocols          | F12 GraphQL · F19 WebSocket · F9 File upload · F18 OAuth client credentials                                                | ~2 weeks        |
| **anytime** | Small extras            | F11 App lock · F14 Folders · F21 Cookies view                                                                              | a few days each |
| **v1.6**    | Phone-native & speed    | F22 Share to Pocket API · F23 QR share · F24 Bulk edit · F25 Templates · F33 Auto-clean history                            | ~1 week         |
| **v1.7**    | Responses & data safety | F27 Search in response · F28 Pretty XML · F29 Hex view · F31 Backup & restore · F32 Environments export · F34 Hide secrets | ~1–2 weeks      |
| **v2.0**    | Power & background      | F26 Repeat N times · F30 Time chart · F35 Widget · F36 Scheduled checks                                                    | ~2–3 weeks      |

**Not free (skip, or only with a backend you build yourself):**

| Postman feature                       | Why it costs something                                                    |
| ------------------------------------- | ------------------------------------------------------------------------- |
| Cloud sync, team workspaces           | Needs a server + database + accounts (hosting costs, security work)       |
| Mock servers, API monitors            | Need a server that runs 24/7                                              |
| AI assistant                          | Paid AI API per request                                                   |
| Full OAuth "authorization code" login | Free, but needs redirect setup per API, so not "easy" (do F18 first)      |
| Proxy / traffic capture               | Needs system-level access, not possible in a normal app                   |
| gRPC                                  | Needs native modules + `.proto` files, a big project (skipped on purpose) |

> 💡 **Level 3 tie-in:** once you build your own backend (section 9), **cloud sync** becomes a
> great system-design project: you'd design the API, the data model and conflict handling yourself.

### Example mini plan (F6: check results in History)

```
What:   each History row shows "✓ 3/3" or "✗ 1/3" if the request had checks
Data:   migration v4: ALTER TABLE history ADD COLUMN checks_passed INTEGER;
                      ALTER TABLE history ADD COLUMN checks_total INTEGER;  (NULL = no checks)
Where:  historyRepo.addHistory(db, request, outcome, results) → HistoryItem shows it
Edge:   old rows have NULL → show nothing; checks disabled → total 0 → show nothing
Tests:  migration v3→v4 keeps rows (node:sqlite); addHistory stores counts; Maestro: send with
        a failing check → History shows ✗
```

---

## 9. Level 3: Build your own backend and test it with your app

You're learning backend fundamentals and system design. **Connect the two projects:**

1. **Build a small API** (Node + Express or Fastify, or any stack you're learning):
   - `POST /auth/login` → returns a JWT
   - `GET /todos` (needs `Authorization: Bearer <token>`), `POST /todos`, `PATCH /todos/:id`, `DELETE /todos/:id`
   - Proper status codes: 201, 400 (validation), 401, 404, 409
2. **Run it on your PC** and call it from Pocket API on your phone (`http://<PC-IP>:3000`).
3. **In Pocket API:**
   - Environment "Local" with `baseUrl`, and a Secret `token`
   - A collection "Todo API" with every endpoint
   - Checks on each request: status, `JSON id exists`, time < 300 ms
4. **Write about it** in your README: "I built an API client and used it to test my own API."

**You'll learn:** HTTP from **both sides**, auth, status codes, validation, and API testing. That's
exactly the overlap of your SDET and developer experience, and a very strong interview story.

Later (system design practice): add pagination (`?page=&limit=`), rate limiting (429), and caching
headers (`ETag` → 304), then **see** them in Pocket API's response headers.

---

## 10. Testing practice (your SDET edge)

Most RN candidates have no tests. You can show **3 layers**:

| Layer          | Tool                         | Practice task                                                                       |
| -------------- | ---------------------------- | ----------------------------------------------------------------------------------- |
| Unit           | Jest                         | For every Level 1 exercise, write the tests **before** the code (TDD)               |
| Hook/component | React Native Testing Library | Test `KeyValueEditor`: add row → remove row → toggle; test `SearchBar` clear button |
| E2E            | Maestro                      | Write flows for: cURL import, Auth with a secret, save to a collection + open it    |

**Maestro flows to write yourself** (use `subflows/open-app.yaml` first):

1. `curl-import.yaml`: paste a curl command into the URL field → method, header and body are filled.
2. `collections.yaml`: create a collection → save a request → open it from the collection.
3. `environments.yaml`: create "Dev" with `baseUrl` → send `{{baseUrl}}/posts/1` → 200.
4. `unknown-variable.yaml`: send `{{nope}}/x` → the "Unknown variable" error is shown.

**Rules you learned the hard way (6.3):** start from a clean state · select by text or
accessibility label · wait for conditions, not fixed sleeps · read the failure screenshot first ·
decide if the **app**, the **test** or the **environment** is wrong · pass twice in a row.

---

## 11. Explain it out loud (2-minute answers)

Record yourself. A good answer covers the points listed. If you hesitate on one, that's what to review.

| Question                                                        | A good answer covers                                                                                                                                    |
| --------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------- |
| "Tell me about your project."                                   | What it is (Postman for phones), why (debug APIs away from a laptop), 3 features you're proud of, tech stack, tests (unit + E2E), shipped on Play Store |
| "What happens when I tap Send?"                                 | Section 3 of this file: snapshot → resolve variables → auth → build → fetch with timeout → checks → history                                             |
| "How do you store data?"                                        | 5 places (section 2): why SQLite for history, kv-store for settings, SecureStore for secrets, memory for the open request                               |
| "How do you keep secrets safe?"                                 | SecureStore (Keystore/Keychain); requests store `{{token}}`, not the value; masked on screen; base64 is not encryption                                  |
| "How do you change the database schema without breaking users?" | Append-only migrations, `PRAGMA user_version`, one transaction, never edit shipped ones; defaults-on-read for JSON fields                               |
| "How do you test the app?"                                      | Pyramid: 200+ Jest tests on pure logic, RNTL for hooks, Maestro E2E on a real phone; test isolation; flaky vs broken                                    |
| "Hardest bug?"                                                  | Pick one you understood: e.g., Maestro failures (keyboard hiding the tab bar → test isolation), or the LIKE `_` wildcard                                |
| "What would you do differently / next?"                         | Level 2 list: request chaining, collection runner, migrations for check results                                                                         |

---

## 12. Interview question bank

All the important questions from every phase, in one place. Answers are in the matching notes section.

**React Native & Expo**

- What's the difference between Expo Go, a development build and a production build? (0.4)
- How does file-based routing work in Expo Router? Dynamic routes? (0.11, 4.2)
- Why did the keyboard cover inputs, and how did you fix it? (1.3)

**React**

- `useState` vs `useRef`? When does each re-render? (2.1)
- Why sync params ↔ URL in event handlers, not in `useEffect`? (2.2)
- What does the `key` prop do when it changes? (2.2)
- What is derived state, and why not store it? (6.2)
- `useFocusEffect` vs `useEffect` in tab screens? (4.1)

**State**

- Why Zustand? What do selectors do for performance? (3.1)
- `getState()` vs a hook subscription? (3.1)

**Networking**

- Why doesn't `fetch` throw on 404? How do you add a timeout? Cancel? (2.1)
- What's a race condition in search, and how do you prevent it? (6.2)
- Debounce vs throttle? (6.2)

**Data**

- How do you prevent SQL injection? (4.1)
- What's a foreign key with `ON DELETE CASCADE`? (4.2)
- JSON column vs separate table? (5.1)
- How do you add a field without breaking old saved data? (5.2)
- What's wrong with `LIKE '%' + input + '%'`? (6.2)

**Security**

- Bearer vs Basic vs API key? Is base64 secure? (5.2)
- Where do you store tokens on a phone? (5.2)

**Testing**

- Unit vs E2E? The testing pyramid? (6.3)
- How do you make E2E tests not flaky? (6.3)
- How do you test a function that uses timers? Native modules? (2.3, 5.2, 6.2)

**Parsing**

- Why a tokenizer + parser instead of `split(' ')`? (6.1)
- How do you quote `it's` for a shell? (6.1)

---

## 13. Progress checklist

**Map**

- [ ] Read sections 2–4 of this file
- [ ] Can draw the "Send journey" from memory

**Reading (notes.md)**

- [ ] Week 1: Phase 0 essentials + Phase 1
- [ ] Week 2: Phase 2 + 3.1
- [ ] Week 3: Phase 4 + 5
- [ ] Week 4: Phase 6 + interview bank

**Level 1 rebuilds**

- [ ] L1-1 format · [ ] L1-2 statusColor · [ ] L1-3 useDebouncedValue · [ ] L1-4 search
- [ ] L1-5 resolveText · [ ] L1-6 buildUrl · [ ] L1-7 runChecks · [ ] L1-8 SQL repo
- [ ] L1-9 applyAuth · [ ] L1-10 tokenize · [ ] L1-11 migration

**Explain out loud**

- [ ] Project pitch · [ ] Send journey · [ ] Data storage · [ ] Secrets
- [ ] Migrations · [ ] Testing · [ ] Hardest bug · [ ] What's next

**Level 2 (after shipping)**

- [x] F1 Dark mode · [x] F2 Duplicate/rename/move · [ ] F6 Checks in History · [ ] F5 Extract to variable
- [ ] F4 JSON tree · [ ] F7 Collection runner · [ ] F8 Export/import
- [x] F3 Update in place · [ ] F9 File upload · [ ] F10 Postman import · [ ] F11 App lock · [ ] F12 GraphQL
- [x] F13 Code generation · [ ] F14 Folders · [ ] F15 Global variables · [ ] F16 Save responses
- [ ] F17 Response preview · [ ] F18 OAuth client credentials · [ ] F19 WebSocket · [ ] F20 OpenAPI · [ ] F21 Cookies
- [ ] F22 Share to app · [ ] F23 QR share · [x] F24 Bulk edit · [x] F25 Templates · [ ] F26 Repeat N times
- [x] F27 Search response · [x] F28 Pretty XML · [x] F29 Hex view · [ ] F30 Time chart · [x] F31 Backup
- [x] F32 Env export · [x] F33 Auto-clean history · [ ] F34 Hide secrets · [ ] F35 Widget · [ ] F36 Scheduled checks

**Level 3**

- [ ] Own API built · [ ] Tested from Pocket API with a collection + checks · [ ] Written up in README

**Testing practice**

- [ ] RNTL test for `KeyValueEditor` · [ ] 4 Maestro flows from section 10
