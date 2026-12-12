# 📒 Pocket API — Learning Notes

> My personal notes while building Pocket API (see `POCKET_API_BLUEPRINT.md`).
> Each section = one phase. Concepts are explained using **real code from this project**.
> Revisit the **Self-check** at the end of each phase before interviews.

> 🎯 **New here? Start with [`learning-plan.md`](./learning-plan.md):** a map of the app, the
> journey of one Send tap, what changed since early sections, a reading order, rebuild exercises,
> features to build alone, and an interview question bank.

---

## Table of Contents

- [Phase 0 — Setup & Fundamentals](#phase-0--setup--fundamentals)
  - [0.1 What is React Native?](#01-what-is-react-native)
  - [0.2 What is Expo?](#02-what-is-expo)
  - [0.3 How code reaches the phone (Metro, Hermes, New Architecture)](#03-how-code-reaches-the-phone)
  - [0.4 Expo Go vs Development Build vs Production Build](#04-expo-go-vs-development-build-vs-production-build)
  - [0.5 Continuous Native Generation (why there's no android/ or ios/ folder)](#05-continuous-native-generation-cng)
  - [0.6 Project file structure](#06-project-file-structure)
  - [0.7 package.json explained](#07-packagejson-explained)
  - [0.8 app.json explained](#08-appjson-explained)
  - [0.9 tsconfig.json & TypeScript strict mode](#09-tsconfigjson--typescript-strict-mode)
  - [0.10 ESLint & Prettier](#010-eslint--prettier)
  - [0.11 Expo Router basics (file-based routing)](#011-expo-router-basics)
  - [0.12 How the app boots — step by step](#012-how-the-app-boots--step-by-step)
  - [0.13 Styling & Flexbox basics](#013-styling--flexbox-basics)
  - [0.14 Platform-specific code](#014-platform-specific-code)
  - [0.15 Hooks & custom hooks (first look)](#015-hooks--custom-hooks-first-look)
  - [0.16 Commands cheat sheet](#016-commands-cheat-sheet)
  - [0.17 Glossary](#017-glossary)
  - [0.18 Self-check (with answers)](#018-self-check-with-answers)
  - [0.19 Phase 0 status](#019-phase-0-status)
  - [0.20 Deep dive: `"main": "expo-router/entry"`](#020-deep-dive-main-expo-routerentry)
  - [0.21 Resetting the project (blank slate)](#021-resetting-the-project-blank-slate)
  - [0.22 Git & GitHub setup](#022-git--github-setup)
- [Phase 1 — Static UI & Navigation](#phase-1--static-ui--navigation)
  - [1.1 Bottom tabs with 4 screens](#11-bottom-tabs-with-4-screens)
  - [1.2 Reusable UI components + the top of the Request screen](#12-reusable-ui-components--the-top-of-the-request-screen)
  - [1.3 Key-value editor, body editor & the keyboard](#13-key-value-editor-body-editor--the-keyboard)
- [Phase 2 — The Request Engine](#phase-2--the-request-engine)
  - [2.0 API styles & data formats (Q&A)](#20-before-we-started-api-styles--data-formats-qa)
  - [2.1 The request engine](#21-the-request-engine-fetch-buildurl-timeout--cancel)
  - [2.2 Response panel + params ↔ URL sync](#22-response-panel--params--url-sync)
  - [2.3 Unit tests with Jest](#23-unit-tests-with-jest)
  - [Phase 2 status](#-phase-2-status)
- [Phase 3 — State Management](#phase-3--state-management)
  - [3.1 Zustand: a global request store](#31-zustand-a-global-request-store)
- [Phase 4 — Persistence: History & Collections](#phase-4--persistence-history--collections)
  - [4.1 SQLite + auto-saved history](#41-sqlite--auto-saved-history)
  - [4.2 Collections](#42-collections-foreign-keys-joins-dynamic-routes--dialogs)
  - [4.3 "Type less"](#43-type-less-making-the-app-easy-to-use-on-a-phone)
- [Phase 5 — Environments, Auth & Security](#phase-5--environments-auth--security)
  - [5.1 Environments and `{{variables}}`](#51-environments-and-variables)
  - [5.2 Auth tab + encrypted secrets](#52-auth-tab--encrypted-secrets)
  - [6.1 cURL import & export](#61-curl-import--export)
  - [6.2 Search in History and Collections](#62-search-in-history-and-collections)
  - [6.3 Checks (assertions) + E2E tests with Maestro](#63-checks-assertions--e2e-tests-with-maestro)
- [Phase 7 — Polish & Release](#phase-7--polish--release)
  - [7.1 App identity: icon, splash, app ID, health check](#71-app-identity-icon-splash-app-id-health-check)
- [Phase 8 — v1.1 "Everyday comfort"](#phase-8--v11-everyday-comfort)
  - [8.1 Copy as code (cURL, JS fetch, JS axios, Python)](#81-copy-as-code-curl-js-fetch-js-axios-python)
  - [8.2 Rename, duplicate and move saved requests](#82-rename-duplicate-and-move-saved-requests--tests-on-a-real-database)
  - [8.3 Update a saved request in place](#83-update-a-saved-request-in-place)
  - [8.4 Dark mode](#84-dark-mode)
- [Phase 9 — v1.6 "Phone-native & speed"](#phase-9--v16-phone-native--speed)
  - [9.1 Request templates + auto-clean old history](#91-request-templates--auto-clean-old-history)
  - [9.2 Bulk edit (headers, params, form fields, variables)](#92-bulk-edit-headers-params-form-fields-variables)
  - [9.3 Search inside a response](#93-search-inside-a-response)
  - [9.4 Pretty XML/HTML + hex view](#94-pretty-xmlhtml--hex-view-for-binary-responses)
  - [9.5 Backup, restore and environment sharing](#95-backup-restore-and-environment-sharing)
  - [9.6 Hide secrets from screenshots](#96-hide-secrets-from-screenshots)
  - [9.7 Speed test: repeat N times + response time chart](#97-speed-test-repeat-n-times--response-time-chart)
  - [9.8 Share a request as a QR code](#98-share-a-request-as-a-qr-code)
- [Phase 10 — Your own app (development build)](#phase-10--your-own-app-development-build)
  - [10.1 First development build with EAS](#101-first-development-build-with-eas)
  - [10.2 Playful UI, part 1: design system](#102-playful-ui-part-1-design-system)
  - [10.3 Playful UI, part 2: Request screen and friends](#103-playful-ui-part-2-request-screen-and-friends)
  - [10.4 Onboarding: welcome cards on first launch](#104-onboarding-welcome-cards-on-first-launch)
  - [10.5 A cast of characters (like Duolingo)](#105-a-cast-of-characters-like-duolingo)
  - [10.6 E2E tests on our own app (the dev build)](#106-e2e-tests-on-our-own-app-the-dev-build)
  - [10.7 Environments screens in the new style](#107-environments-screens-in-the-new-style)
- [Phase 11 — The redesign (pixel-perfect from Google Stitch)](#phase-11--the-redesign-pixel-perfect-from-google-stitch)
  - [11.1 Foundation: design system + 3-tab navigation](#111-foundation-design-system--3-tab-navigation)
  - [11.2 Request screen + the clay cast](#112-request-screen--the-clay-cast)
  - [11.3 Sheets, Speed test and Scan QR](#113-sheets-speed-test-and-scan-qr)
  - [11.4 Library, Settings, Environments and Onboarding](#114-library-settings-environments-and-onboarding)
  - [11.5 Updating the E2E tests after the redesign](#115-updating-the-e2e-tests-after-the-redesign)

---

# Phase 0 — Setup & Fundamentals

## 0.1 What is React Native?

**React Native (RN)** is a framework by Meta that lets you build **mobile apps using React and JavaScript/TypeScript**.

The key idea: **your UI is real native UI**, not a web page.

| You write (React Native) | Android shows            | iOS shows                |
| ------------------------ | ------------------------ | ------------------------ |
| `<View>`                 | `android.view.ViewGroup` | `UIView`                 |
| `<Text>`                 | `TextView`               | `UILabel`-like text view |
| `<TextInput>`            | `EditText`               | `UITextField`            |
| `<ScrollView>`           | `ScrollView`             | `UIScrollView`           |
| `<Image>`                | `ImageView`              | `UIImageView`            |

So RN is **not** a WebView/hybrid app (like Cordova/Ionic). That's why RN apps feel native.

**What you write:**

- **Logic** (state, networking, data) → JavaScript/TypeScript
- **UI description** → React components (JSX)
- **Rendering** → done by the native platform

**Versions in this project** (from `package.json`):

- `react-native`: **0.88.1**
- `react`: **19.3.0**

---

## 0.2 What is Expo?

**Expo** is a framework + set of tools built **on top of** React Native. Think of it like this:

```
React        → the UI library (components, hooks, state)
React Native → React for mobile (native views)
Expo         → batteries-included toolkit around React Native
```

What Expo gives you:

1. **Expo SDK** — a big set of ready-made native modules, all version-matched to each other:
   - `expo-device` (device info), `expo-image` (fast images), `expo-splash-screen`,
   - later in this project: `expo-sqlite`, `expo-secure-store`, `expo-clipboard`, `expo-haptics`, `expo-local-authentication`, etc.
2. **Expo Router** — file-based navigation (like Next.js, but for mobile).
3. **Expo CLI** — `npx expo start`, `npx expo install`, `npx expo lint`.
4. **EAS (Expo Application Services)** — cloud builds (`eas build`), store submission (`eas submit`), over-the-air updates (`eas update`). No need for Android Studio / Xcode on your machine to ship.

**SDK versions:** Expo releases a new **SDK** a few times a year. Every `expo-*` package version is tied to the SDK.

- This project: **Expo SDK 58** (`"expo": "~58.0.23"`).
- That's why you **always install packages with `npx expo install <pkg>`** instead of `npm install` — it picks the version compatible with SDK 58.

> ⚠️ Expo changes fast. When looking things up, use the docs for **v58**: `https://docs.expo.dev/versions/v58.0.0/`

---

## 0.3 How code reaches the phone

### The full pipeline

```
 ┌──────────────────────────── YOUR PC ────────────────────────────┐
 │                                                                  │
 │   src/app/index.tsx, src/components/*.tsx, ...                   │
 │              │                                                   │
 │              ▼                                                   │
 │   ┌─────────────────── METRO BUNDLER ───────────────────┐        │
 │   │ 1. Resolution  – start at entry, follow every import │        │
 │   │ 2. Transform   – Babel: TS/JSX → plain JavaScript    │        │
 │   │ 3. Serialize   – combine all modules into ONE bundle │        │
 │   │ 4. Serve       – HTTP dev server (port 8081)         │        │
 │   └──────────────────────────────────────────────────────┘        │
 └──────────────────────────────┬───────────────────────────────────┘
                                │  Wi-Fi / USB (QR code)
 ┌──────────────────────────────▼──────────── PHONE ────────────────┐
 │  Expo Go  /  Development build                                   │
 │                                                                  │
 │   HERMES (JS engine)  ── runs the bundle                         │
 │        │                                                         │
 │        ▼                                                         │
 │   React builds a tree of components                              │
 │        │                                                         │
 │        ▼  (New Architecture: JSI — direct JS ↔ C++ calls)         │
 │   FABRIC renderer → creates real native views on screen          │
 │   TURBO MODULES  → native features (camera, storage, etc.)       │
 └──────────────────────────────────────────────────────────────────┘
```

### Metro — the bundler

**Metro** is React Native's JavaScript bundler. It runs on your computer when you do `npx expo start`.

Its 4 jobs:

1. **Resolution** — Starts at the **entry file** (`expo-router/entry`) and follows every `import`/`require` to find all files your app needs. It also picks platform files (`.ios.tsx`, `.android.tsx`, `.web.tsx`) and handles aliases like `@/`.
2. **Transformation** — Uses **Babel** to convert TypeScript + JSX into plain JavaScript the phone can run. (Note: Babel **strips types**, it doesn't check them. That's why `tsc --noEmit` is a separate step.)
3. **Serialization** — Combines all the transformed modules into **one bundle**.
4. **Serving** — Runs an HTTP server that the phone downloads the bundle from.

**Fast Refresh:** Metro watches your files. When you save, it re-transforms **only the changed file** and pushes it to the phone. React re-renders that component and **keeps its state** (e.g., text you typed stays). If you edit a non-component file, it may do a full reload instead.

> 🎤 **Interview answer — "What does Metro do?"**
> "Metro is the JavaScript bundler for React Native. Starting from the entry file, it resolves every import, transforms TypeScript and JSX into plain JavaScript with Babel, and serializes everything into a single bundle that it serves to the device. In development it watches files and uses Fast Refresh to update only what changed while keeping component state."

### Hermes — the JavaScript engine

- **Hermes** is a JS engine made by Meta specifically for React Native.
- It's the **default** engine. It runs your bundle on the phone.
- Benefits: faster startup, lower memory. In production builds, JS is pre-compiled to **bytecode** so the phone doesn't parse raw JS at startup.

### The New Architecture (JSI, Fabric, TurboModules)

Old RN had a **"Bridge"**: JS and native talked by sending **JSON messages asynchronously** across a queue. Slow for heavy communication.

The **New Architecture** (default in modern RN) replaces that:

| Piece                          | What it does                                                                                                                     |
| ------------------------------ | -------------------------------------------------------------------------------------------------------------------------------- |
| **JSI** (JavaScript Interface) | Lets JS hold references to C++ objects and **call native functions directly** (even synchronously). No JSON serialization.       |
| **Fabric**                     | The new **rendering system**. Takes React's component tree and creates/updates native views. Supports concurrent React features. |
| **TurboModules**               | The new **native module system**. Modules are loaded lazily (only when used) and called through JSI.                             |
| **Codegen**                    | Generates type-safe glue code between JS and native from TypeScript specs.                                                       |

> 🎤 **Short version:** "The New Architecture replaces the async JSON bridge with JSI, so JavaScript can call native code directly. Fabric is the new renderer and TurboModules are the new lazy-loaded native modules."

### Threads (good to know)

- **JS thread** — runs your React code and business logic.
- **UI / main thread** — draws native views and handles touches.
- If the JS thread is busy (e.g., parsing a 5 MB JSON), your **React** UI updates freeze. That's why Phase 6 (large responses) and Reanimated (animations on the UI thread) matter.

---

## 0.4 Expo Go vs Development Build vs Production Build

|               | **Expo Go**                                  | **Development Build**                                                  | **Production Build**                   |
| ------------- | -------------------------------------------- | ---------------------------------------------------------------------- | -------------------------------------- |
| What          | A ready-made app from Play Store / App Store | **Your own app**, with dev tools inside (`expo-dev-client`)            | Your final app for users               |
| Who builds it | Expo                                         | You (`eas build --profile development` or `npx expo run:android`)      | You (`eas build --profile production`) |
| Native code   | **Only** what Expo bundled into Expo Go      | **Any** native library you install                                     | Any                                    |
| Loads JS from | Metro (your PC)                              | Metro (your PC)                                                        | Bundle embedded inside the app         |
| Fast Refresh  | ✅                                           | ✅                                                                     | ❌                                     |
| App name/icon | "Expo Go"                                    | Your app                                                               | Your app                               |
| Use when      | Learning, prototyping                        | You add a library with custom native code, or need exact native config | Shipping to users / stores             |

**Rule of thumb:**

- Start with **Expo Go** (fastest).
- When you install a library that isn't included in Expo Go → you **need a development build**. Expo Go can't magically gain new native code; native code has to be compiled into the app.

---

## 0.5 Continuous Native Generation (CNG)

You'll notice there's **no `android/` or `ios/` folder** in this project. That's intentional.

- Expo **generates** those native projects when needed (on `npx expo prebuild`, `npx expo run:*`, or during EAS Build).
- The source of truth is **`app.json` + config plugins**, not the native folders.
- **Config plugins** = small scripts that modify the generated native project (e.g., add permissions to `AndroidManifest.xml`, add keys to `Info.plist`).

**Rule:** never create or edit `android/`/`ios/` by hand. Change `app.json` or add a config plugin instead. Benefits: upgrading SDKs is much easier, native config is reproducible.

---

## 0.6 Project file structure

```
pocket-api/
├── package.json        ← dependencies, scripts, entry point
├── package-lock.json   ← exact installed versions (commit this!)
├── app.json            ← app config: name, icon, scheme, plugins
├── tsconfig.json       ← TypeScript settings
├── eslint.config.js    ← lint rules
├── .prettierrc.json    ← formatting rules
├── .prettierignore     ← files Prettier skips
├── .gitignore          ← files Git skips (node_modules, .expo, ...)
├── expo-env.d.ts       ← Expo type declarations (auto-generated, don't edit)
├── AGENTS.md           ← instructions for AI coding assistants
├── README.md           ← project readme (still template)
├── LICENSE
├── .expo/              ← local Expo cache (generated, git-ignored)
├── .vscode/            ← editor settings
├── node_modules/       ← installed packages (never edit, never commit)
├── assets/             ← images, icons, splash images, fonts
├── scripts/
│   └── reset-project.js← moves starter code out, leaves blank src/app
└── src/
    ├── global.css               ← global styles (used on web)
    ├── app/                     ← ⭐ ROUTES. Every file here = a screen
    │   ├── _layout.tsx          ← root layout (wraps all screens)
    │   ├── index.tsx            ← "/"  → Home tab
    │   └── explore.tsx          ← "/explore" → Explore tab
    ├── components/              ← reusable UI (NOT routes)
    │   ├── app-tabs.tsx         ← native bottom tabs (Android/iOS)
    │   ├── app-tabs.web.tsx     ← tabs version for web
    │   ├── animated-icon.tsx (+ .web.tsx, .module.css)
    │   ├── themed-text.tsx      ← Text that follows light/dark theme
    │   ├── themed-view.tsx      ← View that follows light/dark theme
    │   ├── hint-row.tsx, external-link.tsx, web-badge.tsx
    │   └── ui/collapsible.tsx
    ├── constants/
    │   └── theme.ts             ← Colors, Spacing, BottomTabInset, MaxContentWidth
    └── hooks/
        ├── use-color-scheme.ts (+ .web.ts)
        └── use-theme.ts
```

**Golden rule:** `src/app/` holds **only screens/layouts**. Components, hooks, logic, utils go **outside** `src/app/`. Otherwise Expo Router will treat them as routes.

> 📝 The blueprint shows `app/` at the project root. This project uses **`src/app/`** (newer Expo default). Both work; Expo Router supports either. Everything else in the blueprint's structure goes under `src/`.

---

## 0.7 package.json explained

```json
{
  "name": "pocket-api",
  "main": "expo-router/entry",
  "dependencies": { ... },
  "devDependencies": { ... },
  "scripts": { ... }
}
```

### `"main": "expo-router/entry"` — the entry point

This is **where Metro starts**. `expo-router/entry`:

1. Registers the root component of the app.
2. Scans `src/app/` and builds the navigation tree from your files.

So you never write a manual `App.tsx` — the **file system is the app's navigation**.

> 🔎 Full step-by-step breakdown with the real library code: see [0.20 Deep dive](#020-deep-dive-main-expo-routerentry).

### `dependencies` vs `devDependencies`

- **dependencies** — code that ships **inside the app** (react, react-native, expo-router, ...).
- **devDependencies** — tools used only while developing (typescript, eslint, prettier, @types/react).

### Version symbols

- `~58.0.23` → allow **patch** updates only (58.0.x).
- `^9.0.0` → allow **minor + patch** updates (9.x.x).
- `19.3.0` → exact version.

### Notable packages already installed

| Package                                             | Purpose                                                       |
| --------------------------------------------------- | ------------------------------------------------------------- |
| `expo`                                              | Core Expo SDK                                                 |
| `expo-router`                                       | File-based navigation                                         |
| `react-native-screens`                              | Native screen containers (used by navigation for performance) |
| `react-native-safe-area-context`                    | Know where the notch / status bar / home indicator is         |
| `react-native-gesture-handler`                      | Native gestures (swipes, drags) — used in Phase 6             |
| `react-native-reanimated` + `react-native-worklets` | UI-thread animations — Phase 6                                |
| `expo-splash-screen`                                | Control the splash screen                                     |
| `expo-image`                                        | Fast, cached images                                           |
| `expo-device`                                       | Device info (is it a real device? model?)                     |
| `expo-linking`                                      | Deep links — Phase 7                                          |
| `react-native-web` + `react-dom`                    | Run the same app in a browser                                 |

### Scripts

```
npm start          → expo start          (start Metro dev server)
npm run android    → expo start --android
npm run ios        → expo start --ios
npm run web        → expo start --web
npm run lint       → expo lint            (ESLint)
npm run format     → prettier --write .   (auto-format all files)
npm run format:check → prettier --check . (just check, don't change)
npm run typecheck  → tsc --noEmit         (type-check, don't output files)
npm run reset-project → move starter code to /example, blank src/app
```

---

## 0.8 app.json explained

```json
{
  "expo": {
    "name": "pocket-api",
    "slug": "pocket-api",
    "version": "1.0.0",
    "orientation": "portrait",
    "icon": "./assets/images/icon.png",
    "scheme": "pocketapi",
    "userInterfaceStyle": "automatic",
    "ios": { "icon": "./assets/expo.icon" },
    "android": {
      "adaptiveIcon": { ... },
      "predictiveBackGestureEnabled": false
    },
    "web": { "output": "server", "favicon": "./assets/images/favicon.png" },
    "plugins": ["expo-router", ["expo-splash-screen", { ... }]],
    "experiments": { "typedRoutes": true, "reactCompiler": true }
  }
}
```

| Key                               | Meaning                                                                                                                                                                                |
| --------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `name`                            | Name shown under the app icon                                                                                                                                                          |
| `slug`                            | URL-friendly id used by Expo/EAS                                                                                                                                                       |
| `version`                         | User-facing version (1.0.0)                                                                                                                                                            |
| `orientation`                     | Lock to portrait                                                                                                                                                                       |
| `icon`                            | App icon                                                                                                                                                                               |
| `scheme`                          | **Deep link prefix** → `pocketapi://...`. Needed for Phase 7 (`pocketapi://import?curl=...`). Already set ✅                                                                           |
| `userInterfaceStyle: "automatic"` | App follows the phone's light/dark setting                                                                                                                                             |
| `android.adaptiveIcon`            | Android icon layers (foreground/background/monochrome)                                                                                                                                 |
| `plugins`                         | **Config plugins** that modify native projects (see CNG above). `expo-router` sets up linking; `expo-splash-screen` configures the splash color/image                                  |
| `experiments.typedRoutes`         | TypeScript knows all your routes → `router.push('/hsitory')` (typo) becomes a **type error**                                                                                           |
| `experiments.reactCompiler`       | **React Compiler** auto-memoizes components/values at build time, reducing unnecessary re-renders (you'll still learn `useMemo`/`useCallback`/`React.memo` to understand what it does) |

Later (Phase 10) the blueprint moves this to **`app.config.ts`** — same config but in TypeScript, so it can use variables/env vars.

---

## 0.9 tsconfig.json & TypeScript strict mode

```json
{
  "extends": "expo/tsconfig.base",
  "compilerOptions": {
    "strict": true,
    "paths": {
      "@/*": ["./src/*"],
      "@/assets/*": ["./assets/*"]
    }
  },
  "include": ["**/*.ts", "**/*.tsx", ".expo/types/**/*.ts", "expo-env.d.ts"]
}
```

### `extends: "expo/tsconfig.base"`

Starts from Expo's recommended settings (JSX mode, module resolution, etc.) and adds ours on top.

### `strict: true` ✅

Turns on a group of strict checks. Most important ones:

| Check                          | Catches                                                  |
| ------------------------------ | -------------------------------------------------------- |
| `strictNullChecks`             | Using something that might be `null`/`undefined`         |
| `noImplicitAny`                | Variables/params with no type that silently become `any` |
| `strictFunctionTypes`          | Unsafe function parameter types                          |
| `strictPropertyInitialization` | Class fields never initialized                           |

Example of what strict mode catches:

```ts
function getLength(s: string | undefined) {
  return s.length; // ❌ Error: 's' is possibly 'undefined'
}

function getLength2(s: string | undefined) {
  return s?.length ?? 0; // ✅ handled
}
```

### `paths` — import aliases

```ts
// Without alias (fragile, ugly):
import { Colors } from '../../../constants/theme';

// With alias:
import { Colors } from '@/constants/theme'; // @/ = src/
```

### Type checking vs running

- Metro/Babel **removes** types but does **not check** them → the app may run even with type errors.
- `npm run typecheck` (`tsc --noEmit`) **checks** types without producing files. Always run it before calling something "done".

---

## 0.10 ESLint & Prettier

|                          | **ESLint**                                                                                       | **Prettier**                                                  |
| ------------------------ | ------------------------------------------------------------------------------------------------ | ------------------------------------------------------------- |
| Job                      | Finds **bugs & bad patterns**                                                                    | Fixes **formatting** only                                     |
| Examples                 | unused variables, hooks called conditionally, missing `useEffect` dependencies, unreachable code | quotes, semicolons, indentation, line length, trailing commas |
| Changes meaning of code? | Can flag logic issues                                                                            | Never — only whitespace/style                                 |

### `eslint.config.js`

```js
const { defineConfig } = require('eslint/config');
const expoConfig = require('eslint-config-expo/flat');
const eslintPluginPrettierRecommended = require('eslint-plugin-prettier/recommended');

module.exports = defineConfig([
  expoConfig, // Expo's rules (React, React Hooks, RN, TS)
  eslintPluginPrettierRecommended, // run Prettier as an ESLint rule + disable conflicting rules
  { ignores: ['dist/*', '.expo/*', 'node_modules/*'] },
]);
```

- This is the new **"flat config"** format (ESLint 9): an array of config objects.
- `eslint-plugin-prettier` → formatting problems show up as lint errors, so **one `npm run lint` checks both**.
- `eslint-config-prettier` (installed) → turns off ESLint style rules that would fight Prettier.

### `.prettierrc.json` — our style

```json
{
  "singleQuote": true, // 'hello' not "hello"
  "trailingComma": "all", // trailing commas everywhere → cleaner git diffs
  "printWidth": 100, // wrap lines longer than 100 chars
  "semi": true, // always semicolons
  "endOfLine": "auto" // keep existing line endings (Windows CRLF vs LF)
}
```

---

## 0.11 Expo Router basics

**File-based routing:** the file path inside `src/app/` **is** the URL/route.

| File                       | Route          | Notes                                                            |
| -------------------------- | -------------- | ---------------------------------------------------------------- |
| `src/app/index.tsx`        | `/`            | Default screen of a folder                                       |
| `src/app/explore.tsx`      | `/explore`     |                                                                  |
| `src/app/history.tsx`      | `/history`     | Creating the file creates the route                              |
| `src/app/request/[id].tsx` | `/request/123` | **Dynamic route** — `[id]` is a parameter                        |
| `src/app/(tabs)/index.tsx` | `/`            | **Group** — `(name)` organizes files without adding to the URL   |
| `src/app/_layout.tsx`      | —              | **Layout** — defines a navigator that wraps sibling/child routes |
| `src/app/+not-found.tsx`   | any unknown    | 404 screen                                                       |

### Layouts (`_layout.tsx`)

- A layout is **not a screen**; it wraps the screens next to it and below it.
- It decides the **navigator type**: Stack (push/pop), Tabs (bottom bar), Drawer, etc.
- The **root** `src/app/_layout.tsx` wraps the **whole app** → perfect place for providers (theme, database init, etc.).

### Navigating (we'll use this in Phase 1)

```tsx
import { Link, router, useLocalSearchParams } from 'expo-router';

<Link href="/history">Go to history</Link>; // declarative
router.push('/request/42'); // imperative
router.back();

// inside src/app/request/[id].tsx
const { id } = useLocalSearchParams<{ id: string }>(); // "42"
```

### Why file-based routing is great

- Every screen automatically gets a **URL** → **deep links work for free** (`pocketapi://request/42`).
- Structure of the app is visible just by looking at folders.
- With `typedRoutes`, wrong links are type errors.

---

## 0.12 How the app boots — step by step

```
1. Phone opens app → Hermes loads the JS bundle
2. package.json "main": "expo-router/entry"
3. Expo Router scans src/app/ and builds the route tree
4. Renders src/app/_layout.tsx (root layout)
5. Root layout renders <AppTabs /> (NativeTabs navigator)
6. NativeTabs shows the tab for the current route "/" → src/app/index.tsx
7. Splash overlay animates away → Home screen visible
```

### Step 4 — `src/app/_layout.tsx`

```tsx
import { DarkTheme, DefaultTheme, ThemeProvider } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { useColorScheme } from 'react-native';

import { AnimatedSplashOverlay } from '@/components/animated-icon';
import AppTabs from '@/components/app-tabs';

SplashScreen.preventAutoHideAsync(); // (a)

export default function TabLayout() {
  const colorScheme = useColorScheme(); // (b)
  return (
    <ThemeProvider value={colorScheme === 'dark' ? DarkTheme : DefaultTheme}>
      {' '}
      {/* (c) */}
      <AnimatedSplashOverlay /> {/* (d) */}
      <AppTabs /> {/* (e) */}
    </ThemeProvider>
  );
}
```

- **(a)** `preventAutoHideAsync()` runs **once at module load** (outside the component). It keeps the native splash screen visible so the app can prepare (later: open the database, load settings) before showing UI. Something must later call `SplashScreen.hideAsync()`.
- **(b)** `useColorScheme()` — a React Native hook returning `'light'` or `'dark'` from the phone's settings. When the user switches theme, the component **re-renders** automatically.
- **(c)** `ThemeProvider` — a **React Context provider**. Every navigation component inside (headers, tab bars) reads colors from it. Context = a way to pass data deep down the tree without passing props through every level.
- **(d)** An animated overlay shown during startup.
- **(e)** The tab navigator.
- `export default` — Expo Router requires route/layout files to **default-export** a component.

### Step 5 — `src/components/app-tabs.tsx`

```tsx
import { NativeTabs } from 'expo-router/native-tabs';
import { useColorScheme } from 'react-native';
import { Colors } from '@/constants/theme';

export default function AppTabs() {
  const scheme = useColorScheme();
  const colors = Colors[scheme === 'dark' ? 'dark' : 'light'];

  return (
    <NativeTabs
      backgroundColor={colors.background}
      indicatorColor={colors.backgroundElement}
      labelStyle={{ selected: { color: colors.text } }}
    >
      <NativeTabs.Trigger name="index">
        {' '}
        {/* → src/app/index.tsx */}
        <NativeTabs.Trigger.Label>Home</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon
          src={require('@/assets/images/tabIcons/home.png')}
          renderingMode="template"
        />
      </NativeTabs.Trigger>

      <NativeTabs.Trigger name="explore">
        {' '}
        {/* → src/app/explore.tsx */}
        ...
      </NativeTabs.Trigger>
    </NativeTabs>
  );
}
```

- **`NativeTabs`** uses the **platform's real tab bar** (Material bottom navigation on Android, `UITabBar` on iOS) instead of one drawn in JS → native look & feel, better performance.
- **`name="index"`** must match a **route file name** in `src/app/`.
- **`require('...png')`** — static image import; Metro bundles the image.
- **`renderingMode="template"`** — icon is treated as a shape and tinted with the theme color.
- This is a **component** (in `components/`), not a route, even though the layout uses it — keeping `src/app/` clean.

### Step 6 — `src/app/index.tsx` (Home screen)

```tsx
export default function HomeScreen() {
  return (
    <ThemedView style={styles.container}>
      <SafeAreaView style={styles.safeArea}>
        <ThemedView style={styles.heroSection}>
          <AnimatedIcon />
          <ThemedText type="title" style={styles.title}>
            Welcome to&nbsp;Expo
          </ThemedText>
        </ThemedView>
        ...
        {Platform.OS === 'web' && <WebBadge />}
      </SafeAreaView>
    </ThemedView>
  );
}
```

- **`SafeAreaView`** (from `react-native-safe-area-context`) adds padding so content doesn't go under the **notch, status bar, or home indicator**.
- **`ThemedView` / `ThemedText`** — wrappers around `View` / `Text` that pick colors from the current theme.
- **`{condition && <X />}`** — conditional rendering: renders `<X />` only if condition is true.
- **`Platform.OS`** — `'ios' | 'android' | 'web'`.
- `getDevMenuHint()` uses `Device.isDevice` (from `expo-device`) to show a different hint on a real phone vs emulator.

---

## 0.13 Styling & Flexbox basics

### StyleSheet

```tsx
const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: 'center', flexDirection: 'row' },
  title: { textAlign: 'center' },
});

<View style={styles.container} />
<Text style={[styles.title, { color: 'red' }]} />   // array = merge, later wins
```

- Styles are **JavaScript objects**, not CSS files.
- Property names are **camelCase** (`backgroundColor`, not `background-color`).
- Numbers have **no units** — they're **density-independent pixels (dp)**, so `16` looks the same physical size on all screens.
- No cascading/inheritance like CSS (except text styles nested inside `<Text>`).

### Flexbox in React Native — differences from web

|                         | Web CSS                         | React Native                           |
| ----------------------- | ------------------------------- | -------------------------------------- |
| Default `flexDirection` | `row`                           | **`column`**                           |
| `display: flex` needed? | yes                             | **no — every View is flex**            |
| `flex`                  | shorthand for grow/shrink/basis | `flex: 1` = "take all available space" |

### Most used layout props

| Prop                   | Axis                      | Meaning                                                                             |
| ---------------------- | ------------------------- | ----------------------------------------------------------------------------------- |
| `flexDirection`        | —                         | `column` (top→bottom) or `row` (left→right)                                         |
| `justifyContent`       | **main** axis             | `flex-start`, `center`, `flex-end`, `space-between`, `space-around`, `space-evenly` |
| `alignItems`           | **cross** axis            | `stretch` (default), `flex-start`, `center`, `flex-end`                             |
| `alignSelf`            | cross axis, for one child | override parent's `alignItems`                                                      |
| `flex: 1`              | —                         | grow to fill space                                                                  |
| `gap`                  | —                         | space between children                                                              |
| `padding*` / `margin*` | —                         | inner / outer spacing                                                               |

```
flexDirection: 'column' (default)      flexDirection: 'row'
main axis ↓, cross axis →              main axis →, cross axis ↓
┌──────────┐                           ┌──────────────────┐
│ [A]      │                           │ [A] [B] [C]      │
│ [B]      │                           └──────────────────┘
│ [C]      │
└──────────┘
```

### Design tokens (from `src/constants/theme.ts`)

The template already uses **design tokens** — named constants instead of magic numbers:

```ts
paddingHorizontal: Spacing.four,      // not 24
gap: Spacing.three,
paddingBottom: BottomTabInset + Spacing.three,
maxWidth: MaxContentWidth,
```

Same idea for `Colors.light.text`, `Colors.dark.background`, etc. Change the token once → whole app updates. We'll build a full theme system on this idea in Phase 5.

---

## 0.14 Platform-specific code

Two ways to write different code per platform:

### 1. `Platform.OS` / `Platform.select` (small differences)

```tsx
import { Platform } from 'react-native';

if (Platform.OS === 'android') { ... }

const shortcut = Platform.OS === 'android' ? 'cmd+m (or ctrl+m)' : 'cmd+d';

const styles = { padding: Platform.select({ ios: 12, android: 8, default: 10 }) };
```

### 2. Platform file extensions (big differences)

```
app-tabs.tsx        ← Android + iOS
app-tabs.web.tsx    ← Web
use-color-scheme.ts / use-color-scheme.web.ts
animated-icon.tsx   / animated-icon.web.tsx
```

You import **without** the extension: `import AppTabs from '@/components/app-tabs'`.
**Metro picks the right file** for the platform it's bundling. Also available: `.ios.tsx`, `.android.tsx`, `.native.tsx` (iOS + Android).

---

## 0.15 Hooks & custom hooks (first look)

**Hooks** are functions that let components use React features (state, effects, context).

Rules of hooks:

1. Only call hooks **at the top level** of a component or custom hook (not inside `if`, loops, or nested functions).
2. Only call hooks from **React components** or **other hooks**.
3. Name custom hooks starting with **`use`**.

Hooks seen so far:

| Hook               | From                         | Returns                                    |
| ------------------ | ---------------------------- | ------------------------------------------ |
| `useColorScheme()` | `react-native`               | `'light' \| 'dark'` (re-renders on change) |
| `useTheme()`       | our `src/hooks/use-theme.ts` | the color set for current scheme           |

### Our custom hook — `src/hooks/use-theme.ts`

```ts
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';

export function useTheme() {
  const scheme = useColorScheme();
  const theme = scheme === 'dark' ? 'dark' : 'light';
  return Colors[theme];
}
```

- A **custom hook** = a normal function that **uses other hooks** and packages logic for reuse.
- Now any component can do `const colors = useTheme();` instead of repeating the light/dark logic.
- Note: it imports `useColorScheme` from **our own** `@/hooks/use-color-scheme` (which has a `.web.ts` version), not directly from `react-native` — so web gets special handling.

Coming in later phases: `useState`, `useEffect`, `useRef`, `useMemo`, `useCallback`, and our own `useSendRequest`, `useHistory`, `useDebounce`.

---

## 0.16 Commands cheat sheet

```bash
# Run
npx expo start              # start Metro; scan QR with Expo Go
npx expo start --clear      # start with cleared Metro cache (fixes weird bundling issues)
#   in the Metro terminal: a = open Android, w = open web, r = reload, m = dev menu, j = debugger

# Install packages (ALWAYS this, not npm install)
npx expo install <package>  # picks SDK-58-compatible version
npx expo install --fix      # fix mismatched versions

# Quality
npm run lint                # ESLint + Prettier check
npm run format              # auto-format everything
npm run typecheck           # TypeScript check

# Diagnose
npx expo-doctor             # check project health/dependency problems

# Builds (later)
npx expo run:android        # local development build (needs Android SDK)
npx eas-cli@latest build --profile development --platform android   # cloud dev build
```

**Dev menu on phone:** shake the device (or press `m` in the Metro terminal) → Reload, Toggle element inspector, Open debugger, Performance monitor.

---

## 0.17 Glossary

| Term                  | Meaning                                                                |
| --------------------- | ---------------------------------------------------------------------- |
| **Bundle**            | Single JS file containing all your app code, produced by Metro         |
| **Metro**             | React Native's JS bundler + dev server                                 |
| **Babel**             | Compiler that converts TS/JSX/modern JS → JS the engine runs           |
| **Hermes**            | JS engine that runs the bundle on the device                           |
| **JSI**               | JavaScript Interface — direct JS ↔ native (C++) calls                  |
| **Fabric**            | New Architecture renderer                                              |
| **TurboModules**      | New Architecture native modules (lazy, via JSI)                        |
| **Fast Refresh**      | Instant reload of edited components while keeping state                |
| **Expo SDK**          | Versioned set of Expo native modules (we're on 58)                     |
| **Expo Go**           | Prebuilt sandbox app for running projects without building             |
| **Development build** | Your own app binary with dev tools; supports any native code           |
| **CNG**               | Continuous Native Generation — `android/`/`ios/` generated from config |
| **Config plugin**     | Script that modifies generated native projects                         |
| **EAS**               | Expo Application Services: Build, Submit, Update                       |
| **Route**             | A screen reachable by a URL path                                       |
| **Layout**            | `_layout.tsx` — a navigator wrapping routes                            |
| **Dynamic route**     | `[id].tsx` — route with a URL parameter                                |
| **Group**             | `(name)/` folder — organizes routes without affecting URL              |
| **Deep link**         | URL that opens a specific screen in the app (`pocketapi://...`)        |
| **Scheme**            | The `pocketapi://` prefix defined in `app.json`                        |
| **Safe area**         | Screen region not covered by notch / status bar / home indicator       |
| **dp**                | Density-independent pixels — RN's unit for sizes                       |
| **Design tokens**     | Named constants for colors/spacing/typography                          |
| **Context**           | React feature to share data deep in the tree without prop drilling     |
| **Hook**              | Function starting with `use` that taps into React features             |
| **Strict mode (TS)**  | Group of strict type checks (`strictNullChecks`, `noImplicitAny`, ...) |
| **Lint**              | Static analysis to catch bugs/bad patterns (ESLint)                    |
| **Formatter**         | Tool that rewrites code style consistently (Prettier)                  |

---

## 0.18 Self-check (with answers)

<details>
<summary><b>1. What does <code>"main": "expo-router/entry"</code> do?</b></summary>

It's the entry point Metro starts bundling from. `expo-router/entry` registers the app's root component and builds the navigation tree by scanning the files in `src/app/`. So the folder structure _is_ the app's navigation — no manual `App.tsx` needed.
</details>

<details>
<summary><b>2. If you create <code>src/app/history.tsx</code>, what happens?</b></summary>

Expo Router automatically creates a new route at `/history`. You can navigate to it with `<Link href="/history">` or `router.push('/history')`, and it's deep-linkable (`pocketapi://history`). To show it as a **tab**, you'd also add a `<NativeTabs.Trigger name="history">` in the tab layout. The file must `export default` a component.
</details>

<details>
<summary><b>3. What's the difference between ESLint and Prettier?</b></summary>

ESLint is a **linter** — it analyzes code for bugs and bad patterns (unused vars, hook rule violations, missing effect dependencies). Prettier is a **formatter** — it only rewrites style (quotes, semicolons, line width) and never changes behavior. In this project, `eslint-plugin-prettier` runs Prettier inside ESLint so `npm run lint` reports both.
</details>

<details>
<summary><b>4. When do you need a development build instead of Expo Go?</b></summary>

When you add a library with **native code that isn't included in Expo Go**, or need custom native configuration (config plugins, custom app icon/scheme behaviour to test exactly, etc.). Expo Go can't add new native code at runtime — native code must be compiled into the app binary, which is what a development build is.
</details>

<details>
<summary><b>5. What does Metro do?</b></summary>

Resolves all imports starting from the entry file, transforms TS/JSX to JS with Babel, serializes everything into one bundle, and serves it to the device. In development it watches files and supports Fast Refresh.
</details>

<details>
<summary><b>6. Why does the app still run when there are TypeScript errors?</b></summary>

Because Babel (inside Metro) only **strips** types — it doesn't check them. Type-checking is a separate step: `npm run typecheck` (`tsc --noEmit`).
</details>

<details>
<summary><b>7. Why shouldn't you edit <code>android/</code> or <code>ios/</code> folders?</b></summary>

Because of Continuous Native Generation: they're generated from `app.json` + config plugins and can be regenerated at any time, wiping manual changes. Native config belongs in `app.json` / config plugins.
</details>

<details>
<summary><b>8. What's the default <code>flexDirection</code> in React Native, and how is that different from the web?</b></summary>

`column` in React Native; `row` on the web. Also every `View` is a flex container by default.
</details>

<details>
<summary><b>9. What is the New Architecture, in one sentence?</b></summary>

It replaces the old asynchronous JSON bridge with JSI so JS can call native code directly, using Fabric as the renderer and TurboModules for lazy-loaded native modules.
</details>

<details>
<summary><b>10. Why does <code>_layout.tsx</code> call <code>SplashScreen.preventAutoHideAsync()</code>?</b></summary>

To keep the native splash screen visible until the app is ready (fonts, database, settings loaded), avoiding a flash of empty/unstyled UI. Something must later call `SplashScreen.hideAsync()`.
</details>

---

## 0.19 Phase 0 status

| Task                                     | Status               |
| ---------------------------------------- | -------------------- |
| Create Expo project (SDK 58)             | ✅                   |
| TypeScript strict mode                   | ✅                   |
| ESLint + Prettier configured             | ✅                   |
| App runs on phone (Expo Go)              | ❓ confirm           |
| Can explain what Metro does              | 📖 learned (see 0.3) |
| Git init + first commit + push to GitHub | ❌ next              |
| Own README                               | ❌ next              |

---

## 0.20 Deep dive: `"main": "expo-router/entry"`

### 🧒 In simple words (read this first)

**Analogy — a book:**

- Your app is a **book** with many pages (files).
- `"main"` is the note on the cover saying **"start reading from page 1 here"**.
- `"expo-router/entry"` is the name of that **page 1** — but **Expo Router wrote it for you**.

**What that page 1 does — just 3 things:**

1. 👀 **Looks inside your `src/app/` folder** and lists every file.
2. 🗺️ **Turns each file into a screen**:
   - `index.tsx` → Home screen
   - `explore.tsx` → Explore screen
   - `_layout.tsx` → the frame (tabs) around them
3. ▶️ **Tells the phone:** "this is the app, show it!"

**Why it's nice:**

- **Old way:** you had to write the start file yourself AND manually list every screen.
- **Now:** you just **create a file** in `src/app/` → it becomes a screen automatically.

**Remember just this one line:**

> `"main": "expo-router/entry"` = **"Start the app using Expo Router, and let it turn my `src/app/` files into screens."**

**3 rules that come from it:**

1. Put **screens** in `src/app/`.
2. Put **everything else** (components, helpers) **outside** `src/app/` — otherwise it becomes a screen too.
3. **Don't touch** this line.

### 🚶 How Metro walks from `package.json` to `src/app/` (step by step)

**First: what Metro does, in one line.**
Metro is a **file collector**. It opens a file, looks at its `import` lines, then opens those files, and keeps going. At the end it glues every file it found into **one big file** (the bundle) and sends it to the phone.

**Tiny example first (not our app):**

```js
// a.js
import './b';
// b.js
import './c';
// c.js
console.log('hi');
```

If Metro starts at `a.js` → sees `import './b'` → opens `b.js` → sees `import './c'` → opens `c.js` → no more imports → done.
Bundle = `a.js + b.js + c.js`. Like following arrows. ➡️➡️➡️

**Now our real app — same idea, just follow the arrows:**

| Step | Metro opens…                                | What it sees inside                                       | So it goes to…                        |
| ---- | ------------------------------------------- | --------------------------------------------------------- | ------------------------------------- |
| 1    | `package.json`                              | `"main": "expo-router/entry"`                             | `node_modules/expo-router/entry.js`   |
| 2    | `node_modules/expo-router/entry.js`         | `import 'expo-router/entry-classic'`                      | `entry-classic.js`                    |
| 3    | `node_modules/expo-router/entry-classic.js` | `import { App } from 'expo-router/build/qualified-entry'` | `qualified-entry.js`                  |
| 4    | `qualified-entry.js`                        | `import { ctx } from 'expo-router/_ctx'`                  | `_ctx.android.js`                     |
| 5    | `_ctx.android.js`                           | `require.context(<src/app folder>, ...)` ← **special!**   | **every file in `src/app/`** 🎯       |
| 6    | `src/app/_layout.tsx`, `index.tsx`, …       | `import AppTabs from '@/components/app-tabs'` etc.        | `src/components/...`, `src/hooks/...` |

**The special trick is step 5.**
A normal `import` brings in **one** file. `require.context` says **"bring in ALL files from this folder"**. That's the bridge from Expo Router's code (inside `node_modules`) to **your** code (in `src/app/`).

**How does it know the folder is `src/app`?**
When Metro bundles, Expo checks: _"does `src/app` exist? → use it. Otherwise use `app/`."_ It writes that folder path into `_ctx` (that's the `process.env.EXPO_ROUTER_APP_ROOT` you see in the code).

**Then, on the phone:**
`entry-classic.js` calls `renderRootComponent(App)` → the phone shows `App` → `App` contains the list of your `src/app/` files → it shows `_layout.tsx` (tabs) → which shows `index.tsx` (Home).

**Whole thing in one picture:**

```
package.json ──main──► entry.js ──import──► entry-classic.js ──import──► qualified-entry.js
                                                                              │ import
                                                                              ▼
                                                                         _ctx.android.js
                                                                              │ require.context("src/app")
                                                   ┌──────────────────────────┼─────────────────┐
                                                   ▼                          ▼                 ▼
                                           src/app/_layout.tsx        src/app/index.tsx   src/app/explore.tsx
                                                   │ import                   │ import
                                                   ▼                          ▼
                                           src/components/...          src/components/...
```

### 🎯 The exact line that "jumps" into `src/` — fill in the blank

The file `node_modules/expo-router/_ctx.android.js`:

```js
export const ctx = require.context(
  process.env.EXPO_ROUTER_APP_ROOT, // 1. WHICH folder
  true, // 2. look inside sub-folders too?
  /^...\.[tj]sx?$/, // 3. WHICH files (a filter)
  process.env.EXPO_ROUTER_IMPORT_MODE, // 4. load now or later
);
```

Notice: **`src/app` is not written anywhere in this file!** Instead there's a **blank**: `process.env.EXPO_ROUTER_APP_ROOT`.

Think of it like a form: `Folder: ________`. Expo Router's authors couldn't write your folder name — they don't know your project. So they left a blank, and **Expo fills it in for each project.**

**Who fills the blank? (2 steps, real code)**

**Step A — Expo decides the folder** (`node_modules/@expo/cli/.../metro/router.js`):

```js
function getRouterDirectory(projectRoot) {
  // more specific directories first
  if (directoryExistsSync(path.join(projectRoot, 'src', 'app'))) {
    return path.join('src', 'app'); // ✅ our project has src/app → this one
  }
  return 'app';
}
```

That's also why the terminal prints **"Using src/app as the root directory for Expo Router."** when you run `npx expo start`.

**Step B — Babel writes it into the blank** (`node_modules/babel-preset-expo/.../expo-router-plugin.js`):

```js
case 'EXPO_ROUTER_APP_ROOT':
  path.replaceWith(t.stringLiteral(getExpoRouterAppRoot(filename, routerAbsoluteRoot)));
```

= "find the text `process.env.EXPO_ROUTER_APP_ROOT` and **replace it** with the real folder path as a string."
This happens while Metro is transforming the file (remember Metro uses Babel to transform every file — section 0.3).

**Before vs after** (roughly — the path is relative to the `_ctx` file's location):

```js
// BEFORE (what's on disk in node_modules)
require.context(process.env.EXPO_ROUTER_APP_ROOT, true, /.../, process.env.EXPO_ROUTER_IMPORT_MODE);

// AFTER Babel (what actually goes in the bundle)
require.context('../../src/app', true, /.../, 'sync');
```

**Now it's just a normal instruction:** "Metro, collect every `.ts/.tsx/.js/.jsx` file inside `src/app` (and its sub-folders)." → Metro opens `_layout.tsx`, `index.tsx`, `explore.tsx` → and follows **their** imports into `src/components`, `src/hooks`, etc. **That's how we get into `src/`.**

**The 4 arguments in plain words:**

| #   | Argument                              | Plain meaning                                                                                                                 |
| --- | ------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------- |
| 1   | `process.env.EXPO_ROUTER_APP_ROOT`    | **Which folder** → becomes `src/app`                                                                                          |
| 2   | `true`                                | **Include sub-folders** → so `src/app/request/[id].tsx` is found too                                                          |
| 3   | the long `/.../` regex                | **Which files** → any `.ts .tsx .js .jsx`, but **skip** special server files (`+api`, `+html`, `+middleware`)                 |
| 4   | `process.env.EXPO_ROUTER_IMPORT_MODE` | **When to load** → also a blank filled by Babel; `'sync'` = load all screens at startup, `'lazy'` = load a screen when opened |

**About that scary regex (arg 3) — you don't need to read it.** It just means:

- ✅ match: `index.tsx`, `_layout.tsx`, `explore.tsx`, `request/[id].tsx`
- ❌ skip: `something+api.ts`, `+html.tsx`, `+middleware.ts` (these are for web servers, not phone screens)
- `(?:\.ios|\.web)?` in the **android** version: allows files like `x.ios.tsx`/`x.web.tsx` to be listed — Expo Router then picks the right platform version.

**One-sentence summary:**

> `_ctx.android.js` has a blank for "which folder". Expo sees our project has `src/app`, and Babel writes `src/app` into that blank while bundling. So the line becomes "collect every file in `src/app`" — and that's how Metro reaches our code.

The rest of this section is the detailed version — read it once you're comfortable with the simple one.

### Part 1 — What is the `main` field?

`main` is a **standard npm field** in `package.json`. It answers one question:

> **"When someone runs this package, which file do they start from?"**

- In a Node.js library, `main` is the file you get when you `require('that-library')`.
- In a React Native app, **Metro reads `main`** to know where to **start bundling**. Every other file gets into the bundle only because something (directly or indirectly) is imported from this starting file.

```
package.json  "main"  ──►  first file Metro reads
                                 │ imports
                                 ▼
                           next files ... → whole app
```

If a file isn't reachable from `main` through imports, it **isn't in the app**.

### Part 2 — The value: `expo-router/entry`

`expo-router/entry` is **not a file in our project**. It's a path to a file **inside the `expo-router` package**:

```
"expo-router/entry"
     │         │
     │         └── file "entry.js" inside that package
     └── package in node_modules/
                 ⇒ node_modules/expo-router/entry.js
```

So we're saying: _"Our app doesn't have its own startup file — use the one Expo Router provides."_

### Part 3 — What that file actually does (real code from node_modules)

It's a short chain of 4 files. Here's the real code (simplified slightly):

**① `node_modules/expo-router/entry.js`**

```js
// This is aliased to another location when server components are enabled.
import 'expo-router/entry-classic';
```

Just a **redirect**. It exists so Expo can swap in a different entry for advanced features (React Server Components) without you changing `package.json`.

**② `node_modules/expo-router/entry-classic.js`**

```js
// `@expo/metro-runtime` MUST be the first import to ensure Fast Refresh works on web.
import '@expo/metro-runtime';
import { App } from 'expo-router/build/qualified-entry';
import { renderRootComponent } from 'expo-router/build/renderRootComponent';

// This file should only import and register the root.
renderRootComponent(App);
```

Three things:

1. Load Metro's runtime helpers (Fast Refresh, etc.).
2. Get the **`App`** component (built in step ③).
3. **Register** it as the root of the app (step ④).

**③ `expo-router/build/qualified-entry.js` — builds the `App` component**

```js
import { ctx } from 'expo-router/_ctx'; // ← list of ALL your route files

function App() {
  return (
    <Head.Provider>
      <ExpoRoot context={ctx} /> // ← the router, given your files
    </Head.Provider>
  );
}
```

`ExpoRoot` is the heart of Expo Router: it takes the list of route files and builds the navigation tree (layouts → screens).

**`expo-router/_ctx.android.js` — how it finds your files**

```js
export const ctx = require.context(
  process.env.EXPO_ROUTER_APP_ROOT, // → our src/app folder
  true, // → include sub-folders
  /^...(?:\.ios|\.web)?\.[tj]sx?$/, // → which files count (.ts/.tsx/.js/.jsx; ignores +api, +html...)
  process.env.EXPO_ROUTER_IMPORT_MODE, // → load eagerly ('sync') or lazily
);
```

- **`require.context`** is a **Metro feature** that means: _"give me every file in this folder that matches this pattern"_. Normally Metro only bundles files you explicitly `import`; `require.context` lets it bundle **a whole folder automatically**. That's the trick behind file-based routing.
- **`EXPO_ROUTER_APP_ROOT`** is filled in at build time by Expo's Babel preset. It points to `src/app` (Expo detects that we use `src/app` instead of `app`).
- There are separate `_ctx.android.js`, `_ctx.ios.js`, `_ctx.web.js` versions — Metro picks the one for the current platform (same platform-extension trick from section 0.14).
- When you **add or delete** a file in `src/app/`, Metro notices (because of `require.context`), rebuilds the list, and the new route appears without restarting.

**④ `expo-router/build/renderRootComponent.js` — registers the app**

```js
function renderRootComponent(Component) {
  try {
    if (process.env.NODE_ENV !== 'production') {
      // set up LogBox (the red/yellow error overlay in development)
    }
    ...
    registerRootComponent(Component);          // from 'expo'
  } catch (e) {
    // hide the splash screen so you can SEE the error
    registerRootComponent(() => <View />);    // render empty screen instead of crashing silently
    ...
  }
}
```

- **`registerRootComponent`** (from the `expo` package) tells React Native: _"this is THE component to show when the app opens."_ Under the hood it calls React Native's `AppRegistry.registerComponent('main', ...)`. The native side (Expo Go / your build) asks for the component named `'main'` and renders it.
- It also sets up dev-only error overlays and handles startup errors gracefully (hides the splash so you aren't stuck on it).

### Part 4 — The whole chain in one picture

```
package.json
  "main": "expo-router/entry"
        │
        ▼
node_modules/expo-router/entry.js           (redirect)
        │
        ▼
node_modules/expo-router/entry-classic.js
   ├─ import '@expo/metro-runtime'           (Fast Refresh helpers)
   ├─ App  ◄── qualified-entry.js
   │            └─ <ExpoRoot context={ctx}>
   │                           ▲
   │                 _ctx.android.js: require.context('src/app', ...)
   │                 = [ _layout.tsx, index.tsx, explore.tsx ]
   │
   └─ renderRootComponent(App)
          └─ registerRootComponent(App)      (expo)
                 └─ AppRegistry.registerComponent('main', () => App)   (react-native)
                          │
                          ▼
                Native app asks for 'main' → renders App
                          │
                          ▼
        ExpoRoot renders src/app/_layout.tsx → <AppTabs/> → src/app/index.tsx
```

### Part 5 — Old way vs Expo Router way

**Before Expo Router** (classic React Native / old Expo projects):

```json
// package.json
"main": "index.js"
```

```js
// index.js  (you wrote this)
import { registerRootComponent } from 'expo';
import App from './App';
registerRootComponent(App);
```

```tsx
// App.tsx  (you wrote this — and ALL navigation by hand)
export default function App() {
  return (
    <NavigationContainer>
      <Tab.Navigator>
        <Tab.Screen name="Home" component={HomeScreen} />
        <Tab.Screen name="Explore" component={ExploreScreen} />
      </Tab.Navigator>
    </NavigationContainer>
  );
}
```

Every new screen = import it + register it manually + configure deep links manually.

**With Expo Router:**

```json
"main": "expo-router/entry"
```

…and that's it. Create `src/app/history.tsx` → route `/history` exists, deep link `pocketapi://history` works.

|                 | Old way                    | Expo Router                                                    |
| --------------- | -------------------------- | -------------------------------------------------------------- |
| Entry file      | You write `index.js`       | Provided by `expo-router/entry`                                |
| Root component  | You write `App.tsx`        | Generated from `src/app/`                                      |
| Adding a screen | Import + register manually | Create a file                                                  |
| Deep links      | Manual linking config      | Automatic from file paths                                      |
| Under the hood  | React Navigation           | **Still React Navigation** (Expo Router is built on top of it) |

### Part 6 — Practical consequences

1. **Don't create `App.tsx` or `index.js` at the project root** — they'd be ignored (not reachable from `main`).
2. **Your real "starting point" is `src/app/_layout.tsx`** — that's where app-wide setup goes (providers, theme, database init, splash hiding). In Phase 3–4 we'll put Zustand/DB setup there.
3. **Every file in `src/app/` becomes a route** (because `require.context` grabs the whole folder). So components/hooks/utils must live **outside** `src/app/`, or they'll turn into broken screens.
4. **If you change `main`**, Expo Router stops working. Only change it if you deliberately want a custom entry (rare — e.g., to register a background task before the app loads; even then you usually create your own entry file that does `import 'expo-router/entry'` at the end).

### Self-check

<details>
<summary><b>Q1. Where does Metro start bundling and why?</b></summary>

From the file in `package.json` → `main`. In this project that's `node_modules/expo-router/entry.js`. Metro follows imports from there to find every file in the app.
</details>

<details>
<summary><b>Q2. How does Expo Router know which screens exist without us importing them?</b></summary>

It uses Metro's `require.context(src/app, recursive, pattern)` to collect every matching file in the app folder into the bundle, then `ExpoRoot` builds the navigation tree from that list.
</details>

<details>
<summary><b>Q3. What does <code>registerRootComponent</code> do?</b></summary>

Registers the given component as the app's root (via `AppRegistry.registerComponent('main', ...)`) so the native side knows what to render at launch.
</details>

<details>
<summary><b>Q4. If you create <code>src/app/utils.ts</code> with helper functions, what goes wrong?</b></summary>

Expo Router treats it as a route (`/utils`). It has no default-exported component, so you get a warning/broken route. Helpers belong in `src/utils/` (outside `src/app/`).
</details>

<details>
<summary><b>Q5. Is Expo Router a replacement for React Navigation?</b></summary>

No — it's built on top of React Navigation. It generates the navigators from files and adds URL/deep-link support automatically.
</details>

---

## 0.21 Resetting the project (blank slate)

The template came with demo screens (Welcome to Expo, Explore). Before building our own app we cleared them with:

```bash
npm run reset-project      # = node ./scripts/reset-project.js
```

It asks: _"Move existing files to /example instead of deleting them? (Y/n)"_ → we answered **Y** (move, so nothing is lost).

### What it did

| Before                                        | After                                                 |
| --------------------------------------------- | ----------------------------------------------------- |
| `src/` (app, components, hooks, constants)    | moved to `example/src/`                               |
| `scripts/reset-project.js`                    | moved to `example/scripts/`                           |
| demo images (`expo-logo.png`, `tabIcons/`, …) | moved to `example/assets/images/`                     |
| —                                             | **new** `src/app/_layout.tsx` and `src/app/index.tsx` |

App icons and splash images (`icon.png`, `splash-icon.png`, `android-icon-*.png`, `favicon.png`) **stayed** in `assets/images/` because `app.json` still uses them.

### The new blank files

**`src/app/_layout.tsx`**

```tsx
import { Stack } from 'expo-router';

export default function RootLayout() {
  return <Stack />;
}
```

- The root layout is now a **Stack** navigator instead of tabs.
- **Stack** = screens pile on top of each other like cards: `router.push()` puts a new card on top, Back removes it. It also shows a **header bar** at the top with the screen name (that's why you'll see "index" as a title).
- We'll switch to **tabs** in Phase 1 (Request / Collections / History / Settings).

**`src/app/index.tsx`**

```tsx
import { Text, View, StyleSheet } from 'react-native';

export default function Index() {
  return (
    <View style={styles.container}>
      <Text>Edit src/app/index.tsx to edit this screen.</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1, // fill the whole screen
    alignItems: 'center', // center horizontally (cross axis, since column is default)
    justifyContent: 'center', // center vertically (main axis)
  },
});
```

The smallest possible screen: a `View` that fills the screen and centers one `Text`.

### Clean-up we did after the reset (and why)

1. **`tsconfig.json`** → added `"exclude": ["node_modules", "example"]`.
   _Why:_ `example/src/...` files still import `@/components/...`. But `@/` now points to the **new** `src/`, where those files don't exist → `tsc` would report errors for code we're not using.
2. **`eslint.config.js`** → added `'example/*'` to `ignores` (same reason, for lint).
3. **`.prettierignore`** → added `example` so `npm run format` doesn't touch it.
4. **`package.json`** → removed the `"reset-project"` script, since the script file moved to `example/scripts/` and would fail now.
5. Ran Prettier on the new files (the script writes double quotes `"`; our style is single quotes `'`).
6. ✅ `npm run typecheck` and `npm run lint` both pass.

### Note on `example/`

Metro **won't bundle** `example/` — nothing imports it, and it's not inside `src/app/` (remember 0.20: only files reachable from `main` end up in the app). It's just there for reference: we can copy ideas from `example/src/constants/theme.ts` or `themed-text.tsx` when we build our theme in Phase 5. Delete it when no longer useful.

---

## 0.22 Git & GitHub setup

### Git vs GitHub (simple)

- **Git** = a program on **your PC** that saves **snapshots** of your project (called **commits**). You can go back to any snapshot.
- **GitHub** = a **website** that stores a copy of your Git project online. Good for backup, sharing, and showing recruiters.

Analogy: Git is the **save button** in a game; GitHub is **cloud save**.

### What we did

1. Installed **Git** and the **GitHub CLI** (`gh`) with `winget` (Windows' package manager).
2. Logged in to GitHub with `gh auth login --web` (one-time code at github.com/login/device), then `gh auth setup-git` so Git can push using that login.
3. Set up the repo and pushed:

```bash
git init -b main                         # start a Git repo, main branch = "main"
git config user.name "Agam00"            # who made the commits (this repo only)
git config user.email "144566037+Agam00@users.noreply.github.com"
git add -A                               # stage ALL files for the next commit
git commit -m "chore: initial Expo project setup (SDK 58, TS strict, ESLint + Prettier)"
git remote add origin https://github.com/Agam00/Pocket-API.git   # link to GitHub
git push -u origin main                  # upload; -u remembers origin/main for next time
```

Repo: **https://github.com/Agam00/Pocket-API**

### Key ideas

| Term                  | Meaning                                                                                          |
| --------------------- | ------------------------------------------------------------------------------------------------ |
| **repository (repo)** | A project tracked by Git (the hidden `.git/` folder holds all history)                           |
| **commit**            | A saved snapshot + a message describing the change                                               |
| **stage (`git add`)** | Choose which changes go into the next commit                                                     |
| **branch**            | A separate line of work. `main` = the main one                                                   |
| **remote / origin**   | The online copy (GitHub). `origin` is just the default nickname                                  |
| **push / pull**       | Upload commits to GitHub / download commits from GitHub                                          |
| **`.gitignore`**      | Files Git must **not** track: `node_modules/`, `.expo/`, `example/`, `android/`, `ios/`, secrets |

### Why not `node_modules/` in Git?

It's huge (thousands of files) and can be rebuilt any time with `npm install` from `package.json` + `package-lock.json`. Always commit **`package-lock.json`** — it pins exact versions so everyone installs the same thing.

### Privacy: no-reply email

Every commit stores an **email**, and on a public repo anyone can see it. We used GitHub's private address `ID+username@users.noreply.github.com` instead of a real email. GitHub still links commits to the profile.

### Commit message style (Conventional Commits)

```
feat: add cURL import        ← new feature
fix: timeout not clearing    ← bug fix
chore: update dependencies   ← setup/maintenance
docs: add phase 1 notes      ← documentation
refactor: extract UrlBar     ← code change, same behavior
test: add buildUrl tests     ← tests
```

### Everyday commands

```bash
git status                  # what changed?
git add -A                  # stage everything
git commit -m "feat: ..."   # save a snapshot
git push                    # upload to GitHub
git log --oneline           # list commits
```

---

# Phase 1 — Static UI & Navigation

Goal of this phase: build the app's **screens and UI** (no real networking yet).
Branch: `feat/phase-1-tabs`

## 1.1 Bottom tabs with 4 screens

### What we built

```
src/app/
├── _layout.tsx            ← ROOT: a Stack (holds the tabs, later: modals)
└── (tabs)/
    ├── _layout.tsx        ← the bottom tab bar (4 tabs)
    ├── index.tsx          ← 🚀 Request    →  route "/"
    ├── collections.tsx    ← 📁 Collections →  route "/collections"
    ├── history.tsx        ← 🕘 History    →  route "/history"
    └── settings.tsx       ← ⚙️ Settings   →  route "/settings"
```

Installed: `@expo/vector-icons` (with `npx expo install`, so the version matches SDK 58). It contains icon sets like **Ionicons** — works in Expo Go, no setup.

### Idea 1 — Navigators inside navigators (Stack → Tabs)

```
Root Stack                         (src/app/_layout.tsx)
└── (tabs)  ← one "card" in the stack
    ├── Request
    ├── Collections
    ├── History
    └── Settings
(later) ├── Import cURL modal      ← opens ON TOP of the tabs
        └── Code snippet modal
```

**Why not just make tabs the root?** Because later we need screens that open **on top of** the tab bar (modals, "edit request" screens). A Stack can push those over the tabs. So: **Stack outside, Tabs inside.** This is the most common layout in real apps.

**Root layout:**

```tsx
export default function RootLayout() {
  return (
    <Stack>
      <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
    </Stack>
  );
}
```

- `<Stack.Screen name="(tabs)">` → configures the `(tabs)` folder as a screen of the stack.
- `headerShown: false` → hide the **stack's** header. Otherwise you'd get **two** headers (stack header + tab header) stacked on top of each other.

### Idea 2 — Groups: `(tabs)` folder

A folder name in **parentheses** is a **group**:

- It lets you put screens together and give them **their own `_layout.tsx`** (here: the tab bar).
- It does **not** appear in the URL. `src/app/(tabs)/history.tsx` is `/history`, not `/tabs/history`.

### Idea 3 — The tab layout

```tsx
<Tabs
  screenOptions={{ tabBarActiveTintColor: ACTIVE_COLOR, tabBarInactiveTintColor: INACTIVE_COLOR }}
>
  <Tabs.Screen
    name="index" // ← must match the FILE name: (tabs)/index.tsx
    options={{
      title: 'Request', // ← text in the tab bar AND the header
      tabBarIcon: ({ focused, size }) => (
        <TabIcon focused={focused} size={size} filled="rocket" outline="rocket-outline" />
      ),
    }}
  />
  ...
</Tabs>
```

| Piece           | Meaning                                                                                    |
| --------------- | ------------------------------------------------------------------------------------------ |
| `<Tabs>`        | A bottom-tab navigator. Each **file** in the folder becomes a tab.                         |
| `screenOptions` | Options for **all** tabs (shared colors)                                                   |
| `<Tabs.Screen>` | Options for **one** tab: its title, icon, order                                            |
| `name`          | The file name (without `.tsx`). Order of `<Tabs.Screen>` = order in the tab bar            |
| `title`         | Label under the icon + header title                                                        |
| `tabBarIcon`    | A **function** that returns the icon. The tab bar calls it with `{ focused, color, size }` |

**Why is `tabBarIcon` a function, not just an icon?** Because the icon must **change** depending on whether the tab is selected (`focused`). The tab bar calls our function again each time selection changes, passing the new `focused` value.

### Idea 4 — A small component: `TabIcon`

```tsx
const ACTIVE_COLOR = '#208AEF';
const INACTIVE_COLOR = '#8E8E93';

function TabIcon({ focused, size, filled, outline }: TabIconProps) {
  return (
    <Ionicons
      name={focused ? filled : outline}
      size={size}
      color={focused ? ACTIVE_COLOR : INACTIVE_COLOR}
    />
  );
}
```

- **Props**: data passed into a component, like function arguments. `TabIcon` receives 4 props.
- **Ternary** `condition ? a : b` → selected tab gets the **filled** blue icon, others the grey **outline**.
- **Constants** (`ACTIVE_COLOR`) instead of repeating `'#208AEF'` everywhere → change in one place. (These become proper theme tokens in Phase 5.)
- Icon names: browse at **https://icons.expo.fyi** (filter by Ionicons).

### Idea 5 — TypeScript bits used here

```tsx
import type { ComponentProps } from 'react';
type IconName = ComponentProps<typeof Ionicons>['name'];
```

- `ComponentProps<typeof Ionicons>` = "the type of all props Ionicons accepts".
- `['name']` = pick just the `name` prop's type → a union of **all valid icon names**.
- Result: `filled="rokcet"` (typo) is a **type error**. TypeScript protects us.
- `import type` = import only a type (removed when bundling, no runtime cost).

```tsx
type TabIconProps = { focused: boolean; size: number; filled: IconName; outline: IconName };
```

A **type** describing the props object. `{ focused, size, ... }: TabIconProps` = **destructuring**: take these fields out of the props object as separate variables.

### Problems we hit (and the lesson)

1. **TypeScript error: `color` type mismatch.** The tab bar passes `color` as `ColorValue` (can be a string, a number, or a platform color object). Ionicons only accepts a string or platform color → TS refused. **Fix:** choose the color ourselves from `focused`. **Lesson:** strict TypeScript catches mismatches between libraries _before_ they become runtime bugs.
2. **Lint error: `react/display-name`.** First version used a function that _returned_ an anonymous component (`tabIcon('rocket', ...)`). React DevTools can't show a name for those. **Fix:** a normal named component `TabIcon`. **Lesson:** prefer simple, named components.

### Screens (placeholders for now)

Each tab is a simple screen:

```tsx
export default function HistoryScreen() {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>History</Text>
      <Text style={styles.subtitle}>Every request you send will be listed here.</Text>
    </View>
  );
}
```

Remember: route files must **`export default`** a component.

### 🎤 Interview-ready

- **"How is navigation structured in your app?"** — "A root Stack from Expo Router that contains a bottom-tab group with four screens. Modals and detail screens are pushed on the root stack so they cover the tab bar. Routes are file-based, so every screen has a URL and supports deep links."
- **"What's a route group?"** — "A folder in parentheses. It shares a layout between screens without adding a segment to the URL."

### Self-check

<details>
<summary><b>1. How would you add a 5th tab called "Monitor"?</b></summary>

Create `src/app/(tabs)/monitor.tsx` (default-export a component), then add a `<Tabs.Screen name="monitor" options={{ title: 'Monitor', tabBarIcon: ... }} />` in `(tabs)/_layout.tsx`.

</details>

<details>
<summary><b>2. Why does the root layout set <code>headerShown: false</code> for <code>(tabs)</code>?</b></summary>

Both the Stack and the Tabs show a header. Hiding the Stack's header for the tabs screen avoids a double header.

</details>

<details>
<summary><b>3. What URL does <code>src/app/(tabs)/settings.tsx</code> have?</b></summary>

`/settings` — groups in parentheses don't add to the URL.

</details>

---

## 1.2 Reusable UI components + the top of the Request screen

Branch: `feat/phase-1-ui-components`

### What we built

```
src/
├── theme/tokens.ts            ← design tokens (colors, spacing, radius, font sizes)
├── types/http.ts              ← HttpMethod type + method colors
├── components/ui/
│   ├── Button.tsx             ← Send button (primary / secondary)
│   ├── Input.tsx              ← text field with blue border when focused
│   ├── Chip.tsx               ← small pill (GET, POST, ...)
│   └── SegmentedTabs.tsx      ← Params | Headers | Body | Auth switcher
└── app/(tabs)/index.tsx       ← Request screen now uses all of them
```

Request screen now looks like:

```
┌─────────────────────────────────────────┐
│ (GET) (POST) (PUT) (PATCH) (DELETE) →   │  ← chips, scroll sideways
│ [ https://api.example.com/users ] [Send]│  ← Input + Button
│ ┃ Params ┃ Headers ┃ Body ┃ Auth ┃      │  ← SegmentedTabs
│ ┌ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ┐   │
│   Query params editor goes here.        │  ← changes with the tab
│ └ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ┘   │
└─────────────────────────────────────────┘
```

### Idea 1 — Why reusable components?

Instead of styling every button by hand on every screen, we build **one** `Button` and reuse it.

- Change the look once → it changes everywhere.
- Screens stay short and readable.
- Accessibility (screen reader labels) is done once, correctly.

Rule from the blueprint: **one component per file, named exports** (`export function Button`), not `export default`. (Route files in `src/app/` are the exception: Expo Router **needs** `export default` there.)

### Idea 2 — Design tokens (`src/theme/tokens.ts`)

```ts
export const colors = { primary: '#208AEF', border: '#D0D5DD', text: '#101828', ... } as const;
export const spacing = { xs: 4, sm: 8, md: 12, lg: 16, xl: 24 } as const;
export const radius = { sm: 6, md: 10, full: 999 } as const;
```

- Components write `padding: spacing.md` instead of `padding: 12`.
- Consistent look: everything uses the same 5 spacing sizes.
- **`as const`** makes the values read-only and exact (`12`, not just `number`).
- `radius.full = 999` → so round it becomes a pill shape.
- Phase 5 adds dark colors with the same names.

### Idea 3 — `useState`: the screen remembers things

```tsx
const [method, setMethod] = useState<HttpMethod>('GET');
const [url, setUrl] = useState('');
const [editorTab, setEditorTab] = useState<EditorTab>('params');
```

`useState(initial)` returns **two things**:

1. the **current value** (`method`)
2. a **function to change it** (`setMethod`)

When you call `setMethod('POST')`, React **re-runs** the component function with the new value and updates the screen. You never change the screen directly — you change **state**, and the screen follows.

```
tap "POST" chip → setMethod('POST') → React re-renders → POST chip now selected
```

`useState<HttpMethod>(...)` — the `<HttpMethod>` tells TypeScript which values are allowed. `setMethod('BANANA')` → type error.

### Idea 4 — Controlled input

```tsx
<Input value={url} onChangeText={setUrl} />
```

- **`value={url}`** → the box always shows what's in state.
- **`onChangeText={setUrl}`** → every keystroke updates state.
- State is the single source of truth → we can use `url` anywhere, e.g. `disabled={url.trim() === ''}` (Send is greyed out until you type a URL).

### Idea 5 — Props & "lifting state up"

`Chip` and `SegmentedTabs` **don't keep their own selected state**. The **screen** owns it and passes it down:

```tsx
<Chip label="POST" selected={method === 'POST'} onPress={() => setMethod('POST')} />
<SegmentedTabs options={EDITOR_TABS} value={editorTab} onChange={setEditorTab} />
```

- **Data goes down** as props (`selected`, `value`).
- **Events go up** as callback props (`onPress`, `onChange`).

This is called **lifting state up**: the state lives in the nearest parent that needs it. Here the screen needs `method` (later, to send the request), so the screen owns it — not the chip.

### Idea 6 — Rendering a list with `.map()` and `key`

```tsx
{
  HTTP_METHODS.map((m) => (
    <Chip
      key={m}
      label={m}
      selected={m === method}
      color={METHOD_COLORS[m]}
      onPress={() => setMethod(m)}
    />
  ));
}
```

- `.map()` turns an array of data into an array of components.
- **`key`** — a unique, stable id per item. React uses it to know which item is which when the list changes. Use an id (here the method name), **not** the array index if items can be reordered/removed.

### Idea 7 — `Pressable` and the `pressed` state

```tsx
<Pressable
  onPress={onPress}
  style={({ pressed }) => [styles.base, styles.primary, pressed && styles.primaryPressed, disabled && styles.disabled]}
>
```

- `Pressable` = the modern way to make anything tappable (newer and more flexible than `TouchableOpacity`).
- `style` can be a **function** that receives `{ pressed }` → button turns darker while your finger is on it.
- **Style arrays**: later styles override earlier ones. `false` entries are ignored, so `pressed && styles.x` is a neat way to add a style conditionally.

### Idea 8 — Accessibility (screen readers)

Every pressable has:

```tsx
accessibilityRole="button"            // "this is a button"
accessibilityLabel="Send GET request" // what the screen reader says
accessibilityState={{ disabled }}     // "dimmed" / "selected"
```

Blind users use **TalkBack** (Android) / **VoiceOver** (iOS), which read these out loud. Blueprint rule: every `Pressable` gets a label and role. It's also how E2E tests (Maestro, Phase 9) find elements.

### Idea 9 — `Input`: wrapping a built-in component

```tsx
export function Input({ style, onFocus, onBlur, ...rest }: TextInputProps) {
  const [focused, setFocused] = useState(false);
  return (
    <TextInput
      autoCapitalize="none"
      autoCorrect={false}
      {...rest}
      onFocus={(e) => {
        setFocused(true);
        onFocus?.(e);
      }}
      onBlur={(e) => {
        setFocused(false);
        onBlur?.(e);
      }}
      style={[styles.input, focused && styles.focused, style]}
    />
  );
}
```

- **`TextInputProps`** → our `Input` accepts **every** prop a normal `TextInput` accepts.
- **`...rest`** (rest/spread) → "take all the other props and pass them through".
- Own state `focused` → blue border while typing. (Local UI state like this is fine inside the component — nobody else needs it.)
- `onFocus?.(e)` → **optional chaining call**: call the parent's `onFocus` only if one was given.
- `autoCapitalize="none"`, `autoCorrect={false}` → URLs and header names must not get auto-capitalised or "corrected".
- `style` comes **last** in the array, so a screen can override (`style={styles.urlInput}` adds `flex: 1`).

### Idea 10 — Generic component: `SegmentedTabs<T>`

```tsx
export function SegmentedTabs<T extends string>({ options, value, onChange }: SegmentedTabsProps<T>) { ... }
```

- `<T extends string>` = "T is some set of strings, decided by whoever uses me".
- Used with `EDITOR_TABS` → T becomes `'params' | 'headers' | 'body' | 'auth'`.
- So `onChange` gives back exactly that type, and `setEditorTab` accepts it — no casting.
- One component works for **any** set of tabs (we'll reuse it for Body | Headers in the response panel).

### Idea 11 — `HttpMethod` type from an array (`src/types/http.ts`)

```ts
export const HTTP_METHODS = ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'HEAD', 'OPTIONS'] as const;
export type HttpMethod = (typeof HTTP_METHODS)[number];
```

- The **array** is used at runtime (to draw the chips).
- The **type** is computed from the array → one list, no duplication.
- `Record<HttpMethod, string>` for `METHOD_COLORS` → TypeScript errors if a method is missing a color.

### Idea 12 — Layout tricks used

| Code                                  | Effect                                                       |
| ------------------------------------- | ------------------------------------------------------------ |
| `urlRow: { flexDirection: 'row' }`    | URL box and Send button side by side                         |
| `urlInput: { flex: 1 }`               | URL box takes all remaining width; button keeps its own size |
| `segment: { flex: 1 }`                | each tab gets an equal share                                 |
| `<ScrollView horizontal>`             | method chips scroll sideways if they don't fit               |
| `keyboardShouldPersistTaps="handled"` | taps on buttons work even while keyboard is open             |
| `gap: spacing.md`                     | space between children without margins on each one           |

### 🎤 Interview-ready

- **"Controlled vs uncontrolled input?"** — "Controlled: the value lives in React state and the input shows `value={state}`; every change goes through `onChangeText`. Uncontrolled: the input keeps its own value and you read it when needed. I use controlled inputs so other parts of the UI can react to the value, like disabling Send when the URL is empty."
- **"What does lifting state up mean?"** — "Moving state to the closest common parent of the components that need it, then passing the value down as props and changes up via callbacks."
- **"Why `key` in lists?"** — "So React can match items between renders and update only what changed. Keys must be unique and stable — not the index if items move."

### Self-check

<details>
<summary><b>1. Why doesn't <code>Chip</code> store whether it's selected?</b></summary>

Because only one method can be selected and the screen needs to know which one. If each chip had its own state, they couldn't coordinate. The parent owns `method` and tells each chip `selected={m === method}`.

</details>

<details>
<summary><b>2. What happens step by step when you type "h" in the URL box?</b></summary>

`onChangeText('h')` → `setUrl('h')` → React re-renders `RequestScreen` with `url = 'h'` → `Input` shows `h`, and `disabled={url.trim() === ''}` is now false so Send becomes active.

</details>

<details>
<summary><b>3. Why is <code>style</code> last in Input's style array?</b></summary>

Later styles override earlier ones, so a screen can customise the input (e.g. `flex: 1`) without changing the component.

</details>

---

## 1.3 Key-value editor, body editor & the keyboard

Branch: `feat/phase-1-key-value-editor`

### What we built

```
src/
├── utils/id.ts                          ← createId(): short random id
├── types/http.ts                        ← + KeyValue type, createKeyValue(), BodyType
├── components/request/
│   ├── KeyValueEditor.tsx               ← rows of [☑] [key] [value] [✕] + "+ Add"
│   └── BodyEditor.tsx                   ← None | JSON | Text | Form + editor
├── app/(tabs)/_layout.tsx               ← + tabBarHideOnKeyboard
└── app/(tabs)/index.tsx                 ← Params / Headers / Body tabs now work
```

```
 ┃ Params (2) ┃ Headers ┃ Body ┃ Auth ┃     ← count of rows that will be sent
 [☑] [ page    ] [ 2      ] [✕]
 [☐] [ debug   ] [ true   ] [✕]            ← unticked = greyed, won't be sent
 [         + Add          ]
```

### Idea 1 — The `KeyValue` data shape

```ts
export type KeyValue = { id: string; key: string; value: string; enabled: boolean };

export function createKeyValue(): KeyValue {
  return { id: createId(), key: '', value: '', enabled: true };
}
```

- Params, headers and form fields are all the **same shape** → **one** editor component handles all three.
- **`id`** is used as the React `key`. Why not the array index? If you delete row 1, every row after it shifts index → React would mix up which input is which (text appears in the wrong row, focus jumps). A stable id avoids that.
- **`enabled`** → like Postman's checkbox: keep a row but don't send it.

### Idea 2 — Immutable updates (THE most important idea here)

In React you **never change state in place**. You build a **new** array/object.

```tsx
// ❌ WRONG — mutates the existing array. React compares old vs new, sees the SAME array, doesn't re-render.
rows[0].key = 'page';
onChange(rows);

// ✅ RIGHT — new array, new object for the changed row.
onChange(rows.map((row) => (row.id === id ? { ...row, ...changes } : row)));
```

The 3 patterns you'll use forever:

| Action     | Code                                                    | Why                                              |
| ---------- | ------------------------------------------------------- | ------------------------------------------------ |
| **Add**    | `[...rows, newRow]`                                     | copy all rows + the new one at the end           |
| **Update** | `rows.map(r => r.id === id ? { ...r, ...changes } : r)` | new array; only the matching row is a new object |
| **Remove** | `rows.filter(r => r.id !== id)`                         | new array without that row                       |

- `...` (**spread**) copies: `[...rows]` copies an array, `{ ...row }` copies an object.
- `{ ...row, ...changes }` → copy the row, then overwrite with changes. E.g. `{ ...row, enabled: false }`.

**Why React wants this:** React decides whether to re-render by checking if the value is a **different object** (`old !== new`). A fast check — but it only works if you create new objects when something changes.

### Idea 3 — `Partial<Omit<KeyValue, 'id'>>`

```tsx
function updateRow(id: string, changes: Partial<Omit<KeyValue, 'id'>>) { ... }
updateRow(row.id, { key: 'page' });
updateRow(row.id, { enabled: false });
```

- `Omit<KeyValue, 'id'>` → `{ key, value, enabled }` (you're not allowed to change the id).
- `Partial<...>` → every field becomes optional, so you can pass just one.
- One function handles every kind of edit.

### Idea 4 — A "controlled" component with no state

`KeyValueEditor` has **no `useState`**. It receives `rows` and reports changes with `onChange(newRows)`. The **screen** owns the state:

```tsx
const [params, setParams] = useState<KeyValue[]>([]);
<KeyValueEditor rows={params} onChange={setParams} />;
```

Same idea as a controlled `<Input value onChangeText>`, but for a whole list. Benefits:

- The screen can **read** params anywhere (e.g. "Params (2)" count, and in Phase 2 to build the URL).
- Same component reused for headers and form fields — each with its own state in the screen.

### Idea 5 — Derived values: compute, don't store

```tsx
function countActive(rows: KeyValue[]) {
  return rows.filter((row) => row.enabled && row.key.trim() !== '').length;
}
// label: withCount('Params', countActive(params))  →  "Params (2)"
```

> Update (2.1): `countActive` was replaced by the shared `activeRows(rows).length` (now in `src/features/http/activeRows.ts`) — the same filter decides both the counter and what gets sent.

We **don't** keep a separate `paramsCount` state. It's calculated from `params` on every render. **Rule:** if something can be calculated from existing state, calculate it — storing it twice means they can get out of sync.

### Idea 6 — Conditional rendering

```tsx
{rows.length === 0 && <Text>No query params yet.</Text>}           // empty state
{editorTab === 'params' && <KeyValueEditor ... />}                   // show only the active tab
{(bodyType === 'json' || bodyType === 'raw') && <Input multiline />}
```

`condition && <X />` → renders `<X />` only when true.
⚠️ Careful with numbers: `{rows.length && <X />}` renders a **"0"** on screen when the list is empty! Always compare: `rows.length === 0`, `rows.length > 0`.

**Empty states** — the blueprint rule: an empty list should look intentional ("No query params yet."), not broken.

### Idea 7 — Body editor

- Chips choose the body type: **None / JSON / Text / Form** (`Record<BodyType, string>` maps each type to its label; TypeScript forces a label for every type).
- **JSON / Text** → multi-line `Input`:
  - `multiline` → many lines, Enter adds a new line.
  - `textAlignVertical="top"` → on Android, text starts at the top (default is centered).
  - Monospace font via `Platform.select({ ios: 'Menlo', default: 'monospace' })` → code-like look.
- **Form** (`x-www-form-urlencoded`) → reuses `KeyValueEditor`. Reuse paying off already.
- `flexWrap: 'wrap'` → chips go to the next line if they don't fit.

### Idea 8 — The keyboard problem

**Problem:** On a phone the keyboard slides up and **covers** the inputs at the bottom.

**Why it's tricky now:** Expo apps on Android are **edge-to-edge** (the app draws behind the status bar and navigation bar). In that mode Android **no longer shrinks the screen** when the keyboard opens — the app must handle it.

**Our fix** (recommended by the Expo docs for apps running in Expo Go):

```tsx
const headerHeight = useHeaderHeight(); // from 'expo-router/react-navigation'

<KeyboardAvoidingView style={{ flex: 1 }} behavior="padding" keyboardVerticalOffset={headerHeight}>
  <ScrollView keyboardShouldPersistTaps="handled"> ... </ScrollView>
</KeyboardAvoidingView>;
```

| Piece                                   | What it does                                                                                                  |
| --------------------------------------- | ------------------------------------------------------------------------------------------------------------- |
| `KeyboardAvoidingView`                  | Listens for the keyboard and changes its own size/padding so content isn't hidden                             |
| `behavior="padding"`                    | Adds bottom padding = keyboard height. Docs: set it on **both** platforms; `padding` usually works best       |
| `keyboardVerticalOffset={headerHeight}` | The view sits **below** the header; this tells it how far down it starts, so the math is right                |
| `ScrollView` inside                     | With the padding added, you can scroll the focused input into view                                            |
| `keyboardShouldPersistTaps="handled"`   | Tapping a button while the keyboard is open works on the first tap (otherwise first tap only closes keyboard) |
| `tabBarHideOnKeyboard: true`            | Hides the tab bar while typing, so it doesn't float above the keyboard                                        |

**Alternative (later):** `react-native-keyboard-controller` — more powerful (auto-scrolls to the focused input), but **not included in Expo Go**, needs a development build. We'll consider it when we move to a dev build.

### Idea 9 — Small touches

- **`hitSlop={8}`** on the checkbox and ✕ icons → the tappable area extends 8dp beyond the icon. Small icons are hard to hit with a finger.
- **`accessibilityRole="checkbox"`** + `accessibilityState={{ checked }}` → screen reader says "checkbox, checked".
- **Labels per row** (`Key, row 2`) → screen reader users know which row they're in.

### Idea 10 — `createId()`

```ts
export function createId(): string {
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}
```

Time (base-36) + a random part → e.g. `"lz4k8f2a-9x1c3"`. Unique enough for list keys. When we save to the database (Phase 4) we may switch to proper UUIDs (`expo-crypto`'s `randomUUID()`).

### Verification note

We checked Metro can bundle the app with `npx expo export --platform android --no-bytecode`. (Without `--no-bytecode`, the extra Hermes bytecode step failed on this PC with `spawn UNKNOWN` — Windows blocked the compiler program. It doesn't affect `npx expo start`.)

### 🎤 Interview-ready

- **"Why shouldn't you mutate state?"** — "React detects changes by reference. If I mutate an array and pass the same reference to setState, React sees no change and skips the render. Creating new arrays/objects with spread, map and filter makes changes detectable and keeps previous state intact."
- **"Why not use the index as a key?"** — "If items are inserted, removed or reordered, indexes shift and React reuses the wrong component instance — inputs show the wrong text or lose focus. A stable id per item avoids that."
- **"How do you handle the keyboard covering inputs?"** — "KeyboardAvoidingView with padding behavior and a header offset around a ScrollView, plus keyboardShouldPersistTaps. On Android edge-to-edge the window doesn't resize, so the app must handle it. For complex forms I'd use react-native-keyboard-controller in a dev build."

### Self-check

<details>
<summary><b>1. Write the code to toggle row "abc" off.</b></summary>

`onChange(rows.map((r) => (r.id === 'abc' ? { ...r, enabled: false } : r)))` — or with our helper: `updateRow('abc', { enabled: false })`.

</details>

<details>
<summary><b>2. Why does the Params tab label update by itself when you tick a row?</b></summary>

Ticking calls `setParams(newRows)` → the screen re-renders → `countActive(params)` is recalculated during render → the label shows the new number. No extra state needed.

</details>

<details>
<summary><b>3. What would <code>{rows.length && &lt;List /&gt;}</code> show for an empty list?</b></summary>

The number `0` as text — `0 && x` evaluates to `0`, and React renders numbers. Use `rows.length > 0 && ...`.

</details>

---

# Phase 2 — The Request Engine

Goal of this phase: the **Send** button really talks to servers. We use the built-in `fetch` — no library.

## 2.0 Before we started: API styles & data formats (Q&A)

Questions you asked before Phase 2, kept here for revision.

### What do we use to send requests?

**`fetch`** — built into React Native. One function handles every method and body type:

```ts
const response = await fetch(url, {
  method: 'POST', // the method chip
  headers: { Authorization: 'Bearer abc' }, // the Headers tab
  body: '{"name":"Pocket API"}', // the Body tab
  signal: controller.signal, // lets us cancel / time out
});
```

| Thing                            | Tool                                                                     | Phase |
| -------------------------------- | ------------------------------------------------------------------------ | ----- |
| REST (GET/POST/PUT/PATCH/DELETE) | `fetch`                                                                  | 2     |
| GraphQL                          | `fetch` (a POST with `{ query, variables }` JSON)                        | 8     |
| WebSocket (live two-way)         | built-in `WebSocket`                                                     | 8     |
| axios / curl                     | **not used to send** — the app only _generates_ snippets in those styles | 7     |

Why not axios? `fetch` is built in (no dependency, works in Expo Go) and teaches real HTTP. Axios hides details.

> **Expo SDK 58 detail:** on Android/iOS, the global `fetch` is actually **`expo/fetch`** — Expo's standards-compliant version (it also supports streaming). You write normal `fetch` code; Expo swaps the engine. Opt out with the env var `EXPO_PUBLIC_USE_RN_FETCH=1`. Expo also installs standard `URL`, `URLSearchParams`, `TextEncoder`/`TextDecoder`.

### Data formats (body formats)

The **body format** is the _shape_ of the data. The **`Content-Type` header** is the _label_ telling the other side which shape it is. Wrong label → many servers reject the request.

| Format              | Example                          | Content-Type                        | In app?                      |
| ------------------- | -------------------------------- | ----------------------------------- | ---------------------------- |
| JSON                | `{"name":"Agam"}`                | `application/json`                  | ✅ Body → JSON               |
| Plain text          | `hello`                          | `text/plain`                        | ✅ Body → Text               |
| Form URL-encoded    | `name=Agam&age=20`               | `application/x-www-form-urlencoded` | ✅ Body → Form               |
| Multipart form-data | fields + **files**               | `multipart/form-data`               | 🔜 Phase 7 (uploads)         |
| XML                 | `<user><name>Agam</name></user>` | `application/xml`                   | ✅ type in Text + set header |
| GraphQL             | `{"query":"{ users { name } }"}` | `application/json`                  | 🔜 Phase 8                   |
| Binary              | raw bytes                        | `application/octet-stream`          | ⭐ optional                  |
| Protobuf (gRPC)     | binary from a `.proto`           | `application/grpc(-web)`            | ⭐ stretch goal              |

Responses also have a `Content-Type`. We use it to decide how to show the body (pretty JSON, raw text, or "binary").

### gRPC (short)

- Google's RPC system: **Protobuf** binary data, a required **`.proto` contract**, **HTTP/2 only**, status sent in **trailers** (headers after the body). Calls feel like functions: `UserService.GetUser({ id: 1 })`.
- Mostly for **server-to-server** (microservices).
- Plain `fetch` (browser or React Native) **can't** do real gRPC — it can't read trailers. Workarounds: **gRPC-Web** (needs server support or a proxy like Envoy), **Connect** (`@connectrpc/connect`, works over fetch), or a **native module** (needs a dev build).
- For us: ⭐ possible stretch goal after Phase 8.

### SOAP (short)

- An **older, strict API style** (2000s), still used by banks, payments, airlines, government.
- **Always XML**, **always POST**, wrapped in an `<soap:Envelope>`, with a **WSDL** file describing every operation. Headers: `Content-Type: text/xml` + `SOAPAction`.
- **Our app needs nothing special:** pick POST, add the headers, paste the envelope in Body → Text. Just know what it is for interviews.

|             | REST                 | SOAP              | GraphQL                 | gRPC                |
| ----------- | -------------------- | ----------------- | ----------------------- | ------------------- |
| Format      | JSON (usually)       | XML               | JSON                    | Protobuf (binary)   |
| Methods     | GET/POST/…           | POST only         | POST (usually)          | function calls      |
| Contract    | optional (OpenAPI)   | required (WSDL)   | schema                  | required (`.proto`) |
| Typical use | public & mobile APIs | enterprise/legacy | flexible client queries | microservices       |

---

## 2.1 The request engine: `fetch`, `buildUrl`, timeout & cancel

### What we built

```
src/
├── features/http/
│   ├── types.ts             ← RequestConfig, HttpResponse, RequestError
│   ├── buildUrl.ts          ← URL + enabled params → final URL
│   ├── buildRequestInit.ts  ← headers + body (+ auto Content-Type, JSON check)
│   ├── sendRequest.ts       ← the engine: fetch + timeout + cancel + measure
│   └── useSendRequest.ts    ← custom hook: { send, cancel, loading, response, error }
├── components/response/
│   └── ResponseView.tsx     ← spinner / error card / status + time + size + body
└── utils/format.ts          ← formatBytes (2.0 KB), formatDuration (246 ms)
```

On the Request screen: **Send** now sends; while loading it becomes **Cancel**; the response appears below.

Why a `features/http/` folder? Everything about "doing HTTP" lives together, and **none of it imports React Native UI** — so it's easy to unit test (Phase 2 tests) and reuse.

### The journey of one request

```
Tap Send
  → handleSend() collects the screen state into a RequestConfig
  → useSendRequest.send(config)        sets loading = true
      → sendRequest(config)
          1. buildUrl()          "api.com/users" + [page=2] → "https://api.com/users?page=2"
          2. buildRequestInit()  headers + body, adds Content-Type, checks JSON
          3. fetch(url, {...})   ← the only line that touches the network
          4. read body bytes → size, text
          5. return HttpResponse   (or throw a RequestError)
  → hook stores response or error, loading = false
  → ResponseView re-renders with the result
```

### Idea 1 — HTTP in 60 seconds

A **request** = method + URL + headers + (optional) body. A **response** = status code + headers + body.

| Status     | Meaning                             | Examples                                                                               |
| ---------- | ----------------------------------- | -------------------------------------------------------------------------------------- |
| **2xx** ✅ | success                             | 200 OK, 201 Created, 204 No Content                                                    |
| **3xx** ↪️ | redirect (fetch follows it for you) | 301, 302, 304 Not Modified                                                             |
| **4xx** ⚠️ | **you** made a mistake              | 400 Bad Request, 401 Unauthorized, 403 Forbidden, 404 Not Found, 429 Too Many Requests |
| **5xx** 🔥 | **the server** broke                | 500 Internal Server Error, 502 Bad Gateway, 503 Unavailable                            |

Our badge colors: 2xx green, 3xx blue, 4xx orange, 5xx red.

Methods: **GET** read · **POST** create · **PUT** replace · **PATCH** change part · **DELETE** remove · **HEAD** like GET but headers only · **OPTIONS** "what's allowed here?".

### Idea 2 — `async` / `await` and Promises

A **Promise** is an "I'll give you the answer later" ticket. Network calls take time, so `fetch` returns a Promise.

```ts
async function load() {
  const response = await fetch(url); // pause here until the server answers (app stays responsive)
  const text = await response.text(); // reading the body is ALSO async
}
```

- `async` marks a function that can `await`. It always returns a Promise.
- `await` waits for a Promise. If it **rejects**, `await` **throws** → catch it with `try/catch`.
- `try { } catch { } finally { }` — `finally` runs **no matter what** (we use it to clear the timer).

### Idea 3 — ⭐ `fetch` does NOT throw on 404 or 500

The #1 fetch gotcha (common interview question).

| Situation                        | What fetch does                                  |
| -------------------------------- | ------------------------------------------------ |
| Server answers 200               | resolves ✅                                      |
| Server answers **404 / 500**     | **still resolves** ✅ — `response.ok` is `false` |
| No internet, bad domain, aborted | **rejects** ❌ (throws)                          |

Why? From fetch's point of view, a 404 is a **successful conversation** — the server answered. It only fails when there's **no answer at all**. So you must check `response.ok` (true for 200–299) or `response.status` yourself.

For an API client, this is perfect: we **show every status** as a normal response. Only "no response" cases become errors.

### Idea 4 — Two kinds of failure → `RequestError`

```ts
type RequestErrorKind = 'invalid-url' | 'invalid-json' | 'timeout' | 'cancelled' | 'network';
```

| Kind           | When                                    | Before or after sending?                                |
| -------------- | --------------------------------------- | ------------------------------------------------------- |
| `invalid-url`  | URL empty / not parseable / not http(s) | before                                                  |
| `invalid-json` | Body → JSON has a typo                  | before (blueprint: "validation error _before_ sending") |
| `timeout`      | no answer in 30 s                       | after                                                   |
| `cancelled`    | user tapped Cancel                      | after                                                   |
| `network`      | no internet, DNS fail, SSL problem      | after                                                   |

A custom error class (`class RequestError extends Error`) adds a `kind`, so the UI can show a nice title for each (`ERROR_TITLES[error.kind]`).

### Idea 5 — `buildUrl` with `URL` and `URLSearchParams`

```ts
const url = new URL('https://api.com/search');
url.searchParams.append('q', 'a b&c');
url.toString(); // "https://api.com/search?q=a+b%26c"
```

- **Never glue query strings by hand** (`url + '?q=' + text`). Special characters (`&`, `=`, space, `#`) would break the URL. `searchParams` **encodes** them for you.
- We add `https://` if the user typed just `api.com` (like a browser).
- Only **enabled rows with a key** are added (`activeRows()` — now shared by the screen's "Params (2)" counter too).
- `new URL('nonsense')` throws → we turn it into a friendly `invalid-url` error.

### Idea 6 — Headers & automatic `Content-Type`

```ts
if (body !== undefined && !userSetContentType) {
  headers['Content-Type'] = {
    json: 'application/json',
    raw: 'text/plain',
    'form-urlencoded': 'application/x-www-form-urlencoded',
  }[bodyType];
}
```

- Header names are **case-insensitive** (`content-type` = `Content-Type`), so we compare lowercase.
- The user's own header **wins** — e.g. for XML they set `Content-Type: application/xml` with the Text body.

### Idea 7 — Building the body

| Body type | What we send                                                   |
| --------- | -------------------------------------------------------------- |
| None      | nothing                                                        |
| JSON      | the text as typed, after `JSON.parse` checks it's valid        |
| Text      | the text as typed                                              |
| Form      | `URLSearchParams` from the rows → `name=Pocket+API&city=Delhi` |

**GET and HEAD never send a body** — `fetch` throws `"Body not allowed for GET or HEAD"`. We silently leave it out. (Switch the method to POST to send it.)

### Idea 8 — Timeout & cancel with `AbortController`

```ts
const controller = new AbortController();
fetch(url, { signal: controller.signal }); // fetch listens to the signal
controller.abort(); // → fetch stops and rejects
```

Think of it as a **remote control with one button: stop**. `controller` is the remote, `signal` is the receiver you plug into fetch.

We use **one** controller for two reasons to stop:

```ts
const timer = setTimeout(() => {
  timedOut = true;
  controller.abort();
}, 30_000); // timeout
signal?.addEventListener('abort', () => controller.abort()); // Cancel button
```

After the abort, `catch` checks **why**: `timedOut` → "timeout"; else `controller.signal.aborted` → "cancelled"; else → "network". (We check our own flags instead of `error.name === 'AbortError'`, because different fetch implementations name abort errors differently.)

`finally` always runs `clearTimeout(timer)` — otherwise a finished request's timer would still fire later.

### Idea 9 — Measuring time and size

```ts
const start = performance.now(); // high-precision clock in ms
// ... fetch + read body ...
const durationMs = performance.now() - start;
const buffer = await response.arrayBuffer(); // raw bytes
buffer.byteLength; // exact size in bytes
new TextDecoder().decode(buffer); // bytes → text (UTF-8)
```

- `performance.now()` is better than `Date.now()` for measuring: more precise and never jumps if the phone's clock changes.
- We read **bytes** first so the size is exact (a string's `.length` counts characters, not bytes — "é" is 1 character but 2 bytes).
- Binary types (images, PDFs) aren't decoded — we just show "Binary response, 12.3 KB". (`isTextContentType()` decides.)
- Response headers: `response.headers.forEach((value, name) => ...)` → a plain object.

### Idea 10 — A custom hook: `useSendRequest()`

A **custom hook** is just a function whose name starts with `use` and that calls other hooks. It moves logic **out of the screen**:

```tsx
const { send, cancel, loading, response, error } = useSendRequest();
```

The screen doesn't care about controllers or try/catch — it just calls `send()` and shows the state.

Inside:

- `useState` × 3 → `loading`, `response`, `error` (changing them redraws the screen).
- **`useRef`** → holds the current `AbortController`. A ref is a **box that survives re-renders but doesn't cause one** when you change it. Perfect for "behind the scenes" values like controllers and timers.
- **`useEffect` cleanup** → `return () => controllerRef.current?.abort()` runs when the screen **unmounts**, so a request never keeps running for a screen that's gone.
- **Race protection:** tapping Send twice aborts the first request; `if (controllerRef.current === controller)` makes sure only the **latest** request updates the state. An old, slow response can't overwrite a newer one.

| Hook        | Use for                                                              | Changing it re-renders? |
| ----------- | -------------------------------------------------------------------- | ----------------------- |
| `useState`  | values shown on screen                                               | ✅ yes                  |
| `useRef`    | values kept behind the scenes (controllers, timers, previous values) | ❌ no                   |
| `useEffect` | syncing with the outside world + cleanup                             | —                       |

### Idea 11 — `ResponseView`: 4 states of async UI

Every async screen has the same 4 states — design all of them:

1. **Idle** → "Send a request to see the response."
2. **Loading** → `ActivityIndicator` spinner + Send becomes **Cancel**
3. **Error** → red card with title + message (`accessibilityRole="alert"` so screen readers announce it)
4. **Success** → status badge, time, size, body (JSON pretty-printed with `JSON.stringify(data, null, 2)`, `selectable` so you can copy)

Huge bodies are cut at 50,000 characters — a giant `<Text>` would freeze the UI. (A virtualized viewer can come later.)

### Verification

Tested the engine against real servers (in Node, which has the same `fetch`/`URL`/`AbortController`):

```
GET 200 · PUT 200 · PATCH 200 · DELETE 200   (jsonplaceholder.typicode.com/posts/1)
POST /posts/1 → 404, ok=false   (correct! POST goes to /posts) → shown as a response, not an error
Form → httpbin.org/post received {"name": "Pocket API"}
bad JSON → invalid-json · bad URL → invalid-url · 1 s timeout → timeout · bad domain → network · abort → cancelled
```

Plus `tsc`, `expo lint`, Prettier and an Android bundle all pass.

### 🎤 Interview-ready

- **"Does fetch throw on a 404?"** — "No. fetch only rejects on network failure or abort. HTTP errors resolve normally with `response.ok === false`, so you check `ok` or `status` yourself."
- **"How do you cancel or time out a fetch?"** — "Pass an AbortController's signal to fetch and call `abort()`. For a timeout, call abort from a setTimeout, and clear the timer in `finally`."
- **"useRef vs useState?"** — "useState triggers a re-render and is for values you display. useRef persists across renders without re-rendering — for things like an AbortController, timers or DOM/component refs."
- **"How do you avoid race conditions with multiple requests?"** — "Abort the previous request and only apply results if they belong to the latest request — I compare the controller stored in a ref."
- **"Why use URLSearchParams?"** — "It handles percent-encoding of special characters, so query strings can't break."

### Self-check

<details>
<summary><b>1. A server returns 500. Does our code go into <code>catch</code>?</b></summary>

No. fetch resolves, we return an `HttpResponse` with `status: 500, ok: false`, and the UI shows a red 500 badge. `catch` is only for no-response cases.

</details>

<details>
<summary><b>2. Why is the controller stored in <code>useRef</code> and not <code>useState</code>?</b></summary>

It's never displayed, and changing it shouldn't redraw the screen. A ref keeps it between renders so `cancel()` can reach the same controller that `send()` created.

</details>

<details>
<summary><b>3. What does <code>url.searchParams.append('q', 'a&b')</code> produce?</b></summary>

`?q=a%26b` — the `&` is encoded so it isn't read as a separator between two params.

</details>

<details>
<summary><b>4. You set Body → JSON with text, but the method is GET. What's sent?</b></summary>

No body — fetch doesn't allow a body on GET/HEAD, so `buildRequestInit` leaves it out (and doesn't add Content-Type).

</details>

<details>
<summary><b>5. Why do we need <code>finally { clearTimeout(timer) }</code>?</b></summary>

Without it, the 30-second timer keeps running after a fast request finishes and would later call `abort()` for nothing. `finally` runs on success and on failure.

</details>

---

## 2.2 Response panel + params ↔ URL sync

### What we built

```
src/features/http/
  activeRows.ts     ← moved here (shared by buildUrl, buildRequestInit, urlParams, screen)
  urlParams.ts      ← splitUrl, parseQuery, paramsFromUrl, urlWithParams
src/components/response/ResponseView.tsx
                    ← now: status · time · size · Copy, final URL, Body | Headers (n) tabs
```

- Type `?page=2&q=hi` in the URL → **Params tab fills itself**. Edit/tick/delete a row → **URL updates itself**. (Postman does this.)
- Response has **Body** and **Headers** tabs, and a **Copy** button (copies whatever tab is open → shows "Copied ✓" for 1.5 s).
- Body tab on GET/HEAD shows an orange warning that the body won't be sent.
- New package: **`expo-clipboard`** (installed with `npx expo install` → SDK-matched version; included in Expo Go).

### Idea 1 — Two-way sync: "one change, update the other"

Two pieces of state describe the same thing (the URL's query and the Params rows). Rule: **every edit goes through a handler that updates both**.

```tsx
function handleUrlChange(text: string) {
  setUrl(text);
  setParams(paramsFromUrl(text, params)); // URL → rows
}

function handleParamsChange(rows: KeyValue[]) {
  setParams(rows);
  setUrl(urlWithParams(url, rows)); // rows → URL
}
```

No `useEffect` needed! A common beginner mistake is `useEffect(() => setParams(...), [url])` + `useEffect(() => setUrl(...), [params])` → the two effects trigger each other in a **loop**, and the screen renders extra times. **Update related state together, inside the event handler.**

> React rule of thumb: _"If you can calculate it during render or update it in the event handler, you don't need an effect."_ Effects are for syncing with things **outside** React (network, timers, subscriptions).

### Idea 2 — The pieces of a URL

```
https://api.com/users?page=2&q=hi#top
└──── base ─────────┘└── query ──┘└hash┘
```

`splitUrl()` cuts it with plain string methods (`indexOf`, `slice`) — the URL bar can contain half-typed text that `new URL()` would reject, so we can't rely on it while the user types.

- **Query** = `key=value` pairs joined by `&`.
- **Hash** (`#top`) = for the browser only. **It's never sent to the server**, so `buildUrl` drops it.

### Idea 3 — Encoding: readable in the app, safe on the network

| Where                       | Example value `x y&z`                                                   |
| --------------------------- | ----------------------------------------------------------------------- |
| Params row                  | `x y&z` (readable)                                                      |
| URL bar                     | `q=x y%26z` — only the 5 "dangerous" characters `% & = # +` are escaped |
| Sent to server (`buildUrl`) | `q=x+y%26z` — fully encoded by `URLSearchParams`                        |

Why escape `&` in the URL bar? Otherwise `q=x y&z` would be read back as **two** params (`q=x y` and `z`). Escaping keeps the round trip exact: rows → URL → rows gives the same rows.

`decodeURIComponent('%')` throws (a lone `%` is invalid). While typing, that happens — so `decodePart` catches it and keeps the text as typed.

### Idea 4 — One source of truth when sending

The query is now in **two** places (URL bar and rows). If `buildUrl` used both, params would be sent **twice**. So `buildUrl` **drops the URL's `?...`** and rebuilds it from the rows. Since they're always in sync, nothing is lost — and unticked rows are correctly left out.

### Idea 5 — Keeping ids stable

When the URL changes, `paramsFromUrl` **reuses the existing row ids by position**:

```ts
...(enabledRows[index] ?? createKeyValue()), key: pair.key, value: pair.value
```

Same id → same React `key` → React keeps the **same input** on screen. New ids every keystroke would remount the rows (flicker, lost focus). Unticked rows aren't in the URL, so they're kept and added at the end.

### Idea 6 — A child component with its own state + the `key` reset trick

`ResponseView` now renders `<ResponsePanel key={...} response={response} />`. The panel has its own state (`tab`, `copied`).

**Changing a component's `key` makes React throw it away and create a new one** — so every new response starts on the Body tab with "Copy" (not "Copied ✓"). This is the official way to **reset state when a prop changes** (instead of a `useEffect` that resets it).

### Idea 7 — Copy to clipboard (`expo-clipboard`)

```ts
import * as Clipboard from 'expo-clipboard';
await Clipboard.setStringAsync(text); // async: talks to the native clipboard
```

Feedback pattern: set `copied = true`, start a 1.5 s timer to set it back. The timer lives in a **`useRef`** (behind-the-scenes value), and a `useEffect` cleanup clears it if the panel disappears — no "set state after unmount" leftovers.

### Idea 8 — Rendering an object as a list

```ts
const headerEntries = Object.entries(response.headers); // [['content-type', 'application/json'], ...]
headerEntries.map(([name, value]) => <View key={name}>...</View>);
```

`Object.entries` turns an object into `[key, value]` pairs so you can `.map()` it. Header names are unique, so the name is a fine `key`.

### Verification

Node round-trip tests: `?page=2&q=a%26b&flag` → 3 rows; editing keeps ids; value `x y&z=1+2%` → URL `q=x y%26z%3D1%2B2%25` → back to the same rows → sent as `q=x+y%26z%3D1%2B2%25`; unticked row left out; `#top` kept in the bar but not sent. Plus `tsc`, lint, Prettier, Android bundle ✅.

### 🎤 Interview-ready

- **"How do you keep two pieces of state in sync?"** — "Prefer deriving one from the other. If both must be editable, update both in the same event handler — not with chained useEffects, which cause extra renders or loops."
- **"How do you reset a component's state when a prop changes?"** — "Give it a `key` based on that prop. A new key remounts the component with fresh state."
- **"What's the difference between `encodeURIComponent` and `URLSearchParams`?"** — "Both percent-encode, but URLSearchParams uses form encoding (space → `+`) and builds the whole `a=1&b=2` string for you."
- **"Is the URL hash sent to the server?"** — "No, the fragment stays in the client."

### Self-check

<details>
<summary><b>1. Why not use two <code>useEffect</code>s to sync URL and params?</b></summary>

Effect A (on url) sets params → effect B (on params) sets url → effect A runs again… extra renders and possible infinite loops. Updating both in the event handler is simpler and runs once.

</details>

<details>
<summary><b>2. A row has value <code>a&b</code>. What does the URL bar show, and why?</b></summary>

`a%26b`. A raw `&` would split it into two params when the URL is read back.

</details>

<details>
<summary><b>3. URL bar is <code>api.com/x?a=1</code> and you untick row <code>a</code>. What's sent?</b></summary>

The URL bar becomes `api.com/x` (unticked rows aren't in the URL) and the request goes to `https://api.com/x` — no `a`.

</details>

<details>
<summary><b>4. How does the response panel go back to the Body tab on each new response?</b></summary>

`ResponsePanel` gets a new `key` for every response, so React creates a fresh instance with fresh state.

</details>

---

## 2.3 Unit tests with Jest

### What we built

```
src/features/http/
├── __fixtures__/requests.ts        ← test builders: row(), makeConfig()
└── __tests__/
    ├── buildUrl.test.ts            ← 9 tests
    ├── urlParams.test.ts           ← 12 tests
    ├── buildRequestInit.test.ts    ← 8 tests
    └── sendRequest.test.ts         ← 16 tests (fetch is faked)
```

**45 tests, all passing, in under 1 second.** Run with `npm test` (once) or `npm run test:watch` (re-runs on save).

Setup (from the Expo SDK 58 unit-testing guide):

```bash
npx expo install jest-expo jest @types/jest -- --dev   # Jest 30 is required for SDK 58
```

```json
// package.json
"scripts": { "test": "jest", "test:watch": "jest --watchAll" },
"jest": { "preset": "jest-expo" }
```

```json
// tsconfig.json → compilerOptions
"types": ["jest"]   // so TypeScript knows describe/it/expect
```

> ⚠️ On this PC, `--dev` didn't take effect through `npx expo install` and the packages landed in `dependencies`. Fixed with `npm install -D <same versions>`. **Always check `package.json` after installing.**
>
> TypeScript 6 no longer auto-loads every `@types/*` package, which is why `"types": ["jest"]` is needed.

### Idea 1 — Why test? And what to test first

A test is **code that checks your code**. Run it after every change → you instantly know if you broke something.

**Test pyramid:**

```
        /\        E2E (Maestro)          few, slow, whole app on a device
       /  \       Component (RNTL)       some, render a component and tap it
      /____\      Unit (Jest)            many, fast, one function at a time  ← today
```

We tested **pure logic first** — `buildUrl`, `urlParams`, `buildRequestInit`, `sendRequest`. That's why we kept them in `features/http/` with **no UI code**: a pure function (same input → same output, no screen) is the easiest thing to test.

### Idea 2 — Anatomy of a Jest test

```ts
describe('buildUrl', () => {
  // a group
  it('adds https:// when the scheme is missing', () => {
    // one test: a sentence
    expect(buildUrl('api.example.com/users', [])) // actual
      .toBe('https://api.example.com/users'); // expected
  });
});
```

Pattern: **Arrange → Act → Assert** (set up input → call the function → check the result).

Matchers we used:

| Matcher                                                           | Checks                                                     |
| ----------------------------------------------------------------- | ---------------------------------------------------------- |
| `toBe(x)`                                                         | exactly equal (`===`) — strings, numbers                   |
| `toEqual(obj)`                                                    | same **contents** (deep compare) — objects, arrays         |
| `toMatchObject(obj)`                                              | contains **at least** these fields                         |
| `toThrow('msg')` / `toThrow(expect.objectContaining({ kind }))`   | function throws                                            |
| `rejects.toMatchObject(...)`                                      | Promise rejects with… (`await expect(promise).rejects...`) |
| `toHaveBeenCalledTimes(1)` / `not.toHaveBeenCalled()`             | a mock was called                                          |
| `toBeUndefined()`, `toHaveLength(n)`, `toBeGreaterThanOrEqual(n)` | the obvious                                                |

`it.each([...])` runs the same test with a table of inputs (used for `isTextContentType` and GET/HEAD).

### Idea 3 — Mocking `fetch`

We don't want tests to hit the real internet (slow, flaky, needs Wi-Fi). So we **replace `fetch` with a fake**:

```ts
const fetchMock = jest.fn();
beforeEach(() => {
  fetchMock.mockReset(); // clean slate per test
  globalThis.fetch = fetchMock as unknown as typeof fetch;
});

fetchMock.mockResolvedValue(fakeResponse(200, '{"id":1}')); // fetch "succeeds"
fetchMock.mockRejectedValue(new TypeError('Network request failed')); // fetch "fails"
fetchMock.mock.calls[0]; // what was it called with?
```

- `jest.fn()` = a fake function that **records its calls** and returns whatever you tell it.
- `fakeResponse()` builds an object with just what `sendRequest` reads (`status`, `ok`, `headers.get/forEach`, `arrayBuffer`). **Fake only what the code uses.**
- `beforeEach` / `afterEach` run before/after every test → tests don't leak into each other.

### Idea 4 — Testing timeouts with fake timers

Waiting 30 real seconds in a test? No. **Fake timers** let the test move the clock:

```ts
jest.useFakeTimers();
const promise = sendRequest(config, { timeoutMs: 5000 });
jest.advanceTimersByTime(5000); // "5 seconds pass" instantly
await expect(promise).rejects.toMatchObject({ kind: 'timeout' });
```

`hangingFetch` is a fake fetch that **never answers** — it only rejects when its signal is aborted, just like real fetch. That's how we prove the timeout and Cancel paths work.

### Idea 5 — What makes a good test

- **Name = a sentence describing behavior:** "returns a 404 as a normal response, not an error". The test list reads like documentation.
- **Test behavior, not implementation** — we check _what comes out_, not _which lines ran_.
- **Cover the edges:** empty input, special characters (`&`, `%`, `é`), disabled rows, GET with a body, lone `%` while typing.
- **One reason to fail per test** — when it fails, you know exactly what broke.
- **Builders** (`row()`, `makeConfig()` in `__fixtures__/`) keep tests short: each test only spells out what matters to it.

> Gotcha: jest-expo treats **every file inside `__tests__/`** as a test file, so the helpers had to move to `__fixtures__/`.

### Idea 6 — Prove the tests can fail

A test that can never fail is useless. We **broke the code on purpose** (let GET send a body) → **2 tests failed** → restored → 45 pass. This is a mini version of _mutation testing_.

### 🎤 Interview-ready

- **"How do you test code that calls an API?"** — "Keep the HTTP logic in pure functions and mock fetch with `jest.fn()`, returning fake responses or rejections. Then I test success, HTTP errors, network failures, timeouts (with fake timers) and cancellation."
- **"Unit vs integration vs E2E?"** — "Unit tests one function in isolation and is fast; integration tests pieces together; E2E drives the real app like a user (Maestro/Detox/Playwright). Many unit, fewer E2E."
- **"`toBe` vs `toEqual`?"** — "`toBe` is strict identity, `toEqual` compares contents recursively — use it for objects and arrays."
- **"How do you test a timeout without waiting?"** — "Jest fake timers: `useFakeTimers()` then `advanceTimersByTime()`."

### Self-check

<details>
<summary><b>1. Why mock fetch instead of calling jsonplaceholder in tests?</b></summary>

Real network calls are slow, flaky (Wi-Fi, server down) and can't easily produce errors like timeouts. Mocks are fast, always give the same result, and can simulate any case.

</details>

<details>
<summary><b>2. What does <code>fetchMock.mockReset()</code> in <code>beforeEach</code> prevent?</b></summary>

One test's fake responses and recorded calls leaking into the next test. Each test starts clean.

</details>

<details>
<summary><b>3. <code>expect({ a: 1 }).toBe({ a: 1 })</code> — pass or fail?</b></summary>

Fail. They're two different objects (`===` is false). Use `toEqual`.

</details>

<details>
<summary><b>4. Which test proves we validate JSON <i>before</i> sending?</b></summary>

"does not call fetch when the input is invalid" — it expects an `invalid-json` rejection **and** `expect(fetchMock).not.toHaveBeenCalled()`.

</details>

---

## ✅ Phase 2 status

| Done when (blueprint)                                       | Status                       |
| ----------------------------------------------------------- | ---------------------------- |
| GET, POST, PUT, PATCH, DELETE work against jsonplaceholder  | ✅ tested on phone + in Node |
| Cancel button actually aborts                               | ✅                           |
| Timeout shows a friendly error                              | ✅ (unit test; 30 s default) |
| Invalid JSON body shows a validation error _before_ sending | ✅                           |
| Unit tests for `buildUrl` and `sendRequest` (mock `fetch`)  | ✅ 45 tests                  |

Not yet: a **timeout setting** in Settings (fixed 30 s for now) and image previews — both later.

---

# Phase 3 — State Management

Goal: the request you're editing lives in **global state**, so any screen can read it or replace it (History and Collections need this in Phase 4).

## 3.1 Zustand: a global request store

### What we built

```
src/store/
├── requestStore.ts      ← the open request + actions (setUrl, setParams, loadRequest, reset…)
├── settingsStore.ts     ← timeoutMs (10 / 30 / 60 s), chosen on the Settings tab
└── __tests__/requestStore.test.ts   ← 6 tests (51 total now)
src/components/request/
├── RequestBar.tsx       ← method chips + URL + Send/Cancel
└── RequestEditor.tsx    ← Params | Headers | Body | Auth (ParamsPanel, HeadersPanel, BodyPanel)
src/app/(tabs)/index.tsx ← now tiny: puts the pieces together and sends
src/app/(tabs)/settings.tsx ← Request timeout chips
```

New package: **`zustand`** (v5, pure JavaScript, so it works in Expo Go).

### Idea 1 — Local vs global state

| Local state (`useState`)                                   | Global state (store)                                 |
| ---------------------------------------------------------- | ---------------------------------------------------- |
| Lives **inside one component**                             | Lives **outside** all components                     |
| Gone when the component unmounts                           | Survives while the app runs                          |
| Only that component (and children via props) can use it    | **Any** component, on any screen, can read/change it |
| Example: which editor tab is open, "Copied ✓", input focus | Example: the open request, settings, logged-in user  |

**Rule:** start local. Move to global **only when you feel the pain**: two distant screens need the same data, or you'd pass props through many layers ("prop drilling").

Our pain: **History** (another tab) must be able to say "load this request into the Request tab". With `useState` inside the Request screen, other screens can't reach it.

What stayed local: the editor tab (`useState` in `RequestEditor`), the response and loading (`useSendRequest` in the screen), "Copied ✓" in the response panel.

### Idea 2 — A Zustand store in 10 lines

```ts
import { create } from 'zustand';

type CounterState = { count: number; increment: () => void };

export const useCounterStore = create<CounterState>()((set) => ({
  count: 0, // data
  increment: () => set((state) => ({ count: state.count + 1 })), // action
}));
```

- `create` returns a **hook** (`useCounterStore`).
- `set({ ... })` **merges** the new values into the state (like a shallow `setState`).
- `set((state) => ({ ... }))` when the new value depends on the old one.
- Data and the functions that change it live **together** in the store.

Our `requestStore` = all fields of a `RequestConfig` + actions. The **params ↔ URL sync moved into the store**:

```ts
setUrl: (url) => set((state) => ({ url, params: paramsFromUrl(url, state.params) })),
setParams: (params) => set((state) => ({ params, url: urlWithParams(state.url, params) })),
```

Now _any_ screen that changes the URL gets the sync for free.

### Idea 3 — Selectors: only re-render for what you use

```ts
const url = useRequestStore((state) => state.url); // ✅ re-renders only when url changes
const everything = useRequestStore(); // ❌ re-renders on ANY change in the store
```

A **selector** is a small function that picks a piece of the state. Zustand compares the selector's result with the previous one (`Object.is`). **Same result → no re-render.**

That's why we split the screen into components that each select only what they show:

| Component       | Selects                            | Re-renders when…                    |
| --------------- | ---------------------------------- | ----------------------------------- |
| `RequestBar`    | method, url                        | you change the method or URL        |
| `RequestEditor` | **counts** of params/headers       | the _number_ of active rows changes |
| `ParamsPanel`   | params                             | params change                       |
| `HeadersPanel`  | headers                            | headers change                      |
| `BodyPanel`     | method, bodyType, body, formFields | body stuff changes                  |
| `RequestScreen` | nothing from the store             | never because of typing             |

Selectors can **compute**: `useRequestStore((s) => activeRows(s.params).length)` returns a number → typing a header _value_ doesn't change the count → no re-render.

⚠️ **Gotcha:** a selector that builds a **new object/array every time** — `useRequestStore((s) => ({ url: s.url, method: s.method }))` — returns a different object on every check, so Zustand v5 thinks it changed **every time** (and can loop). Either select fields one by one (what we did), or wrap with `useShallow` from `zustand/react/shallow`.

### Idea 4 — `getState()`: read without subscribing

```ts
function handleSend() {
  send(getRequestSnapshot(), { timeoutMs: useSettingsStore.getState().timeoutMs });
}
```

Inside an **event handler** you just need the current value **once**, at the moment of the tap. `useStore.getState()` reads it **without subscribing** → the Request screen never re-renders while you type. Rule:

- Value shown on screen → **selector hook** (`useStore((s) => s.x)`)
- Value needed only inside a function (send, save) → **`getState()`**

`getRequestSnapshot()` copies just the data fields — no action functions — so it's safe to send or save to the database later.

### Idea 5 — Stores are easy to test

A Zustand store is plain JavaScript. Tests call actions and read results — no rendering:

```ts
useRequestStore.getState().setUrl('api.com/x?a=1&a=2');
expect(useRequestStore.getState().params.map((r) => [r.key, r.value])).toEqual([
  ['a', '1'],
  ['a', '2'],
]);
```

`beforeEach(() => store().reset())` — the store is global, so each test resets it (otherwise one test's state leaks into the next).

### Idea 6 — Component splitting

`index.tsx` went from ~170 lines to ~50. Each piece has **one job**: `RequestBar` (what & where), `RequestEditor` (details), `ResponseView` (result). Smaller components = easier to read, test, and re-render less.

### Idea 7 — What about React Hook Form + Zod? (blueprint item — skipped on purpose)

The blueprint suggests refactoring the editor to **React Hook Form + Zod**. We skipped it:

- RHF shines for **submit-style forms** (sign-up, checkout) with field validation and error messages.
- Our editor is a **live document** that other screens load and replace, and validation already happens at send time (`buildUrl`, JSON check) with friendly errors.
- Adding RHF would mean two sources of truth (form state + store).

**Know it for interviews:** RHF keeps inputs _uncontrolled_ (fewer re-renders) and Zod describes data shapes and validates them (`z.object({ url: z.string().url() })`). We may use Zod later to validate **imported** data (cURL/Postman import).

### Idea 8 — Seeing re-renders yourself (React DevTools)

1. `npx expo start`, open the app, press **`j`** in the terminal → React DevTools opens.
2. Settings (gear) → **"Highlight updates when components render."**
3. Type in the URL → only `RequestBar` (and params) flash, not the whole screen.

Also: this project has the **React Compiler** enabled — it auto-memoizes components, so a parent re-render doesn't re-render children whose props didn't change. Selectors + compiler together keep typing smooth.

### 🎤 Interview-ready

- **"When do you use global state?"** — "When several distant components or screens need the same data, or to avoid prop drilling. UI-only state like an open tab stays local."
- **"Why Zustand over Redux or Context?"** — "Tiny API, no providers or boilerplate, and selector-based subscriptions so components re-render only for the data they use. Context re-renders every consumer when its value changes. Redux Toolkit is great for big teams but heavier."
- **"How do you prevent unnecessary re-renders with Zustand?"** — "Select the smallest piece of state, return primitives or use `useShallow` for objects, and use `getState()` inside event handlers."
- **"Context vs Zustand?"** — "Context is for rarely-changing values like theme or locale (and dependency injection). For frequently changing app state, a store with selectors scales better."

### Self-check

<details>
<summary><b>1. Should "which editor tab is open" be in the global store? Why?</b></summary>

No. Only `RequestEditor` uses it, and it's pure UI. Keep it local with `useState`.

</details>

<details>
<summary><b>2. Why does <code>handleSend</code> use <code>getState()</code> instead of a selector?</b></summary>

It only needs the values once, at the moment of the tap. A selector would subscribe the screen and re-render it on every keystroke for nothing.

</details>

<details>
<summary><b>3. What's wrong with <code>useRequestStore((s) => ({ url: s.url }))</code>?</b></summary>

It returns a new object every time, so Zustand thinks the value always changed → re-renders (or loops). Select `s.url` directly, or use `useShallow`.

</details>

<details>
<summary><b>4. You type a header value. Which components re-render?</b></summary>

`HeadersPanel` (its rows changed). Not `RequestBar`, not `RequestScreen`. `RequestEditor` only if the active header _count_ changed.

</details>

---

# Phase 4 — Persistence: History & Collections

Goal: data **survives closing the app**. Until now, everything lived in memory (RAM) and vanished on restart.

## 4.1 SQLite + auto-saved history

### What we built

```
src/db/migrations.ts                 ← table definitions + migrateDb() (runs on app start)
src/app/_layout.tsx                  ← <SQLiteProvider> opens the database for the whole app
src/features/history/historyRepo.ts  ← all history SQL: addHistory, listHistory, deleteHistory, clearHistory
src/app/(tabs)/history.tsx           ← History screen (FlashList, tap to open, long-press to delete, Clear all)
src/components/history/HistoryItem.tsx
src/features/http/statusColor.ts     ← shared by the response panel and History
src/store/settingsStore.ts           ← now persisted (timeout survives restart)
src/utils/format.ts                  ← + formatTimeAgo ("5 min ago")
tests: historyRepo.test.ts, format.test.ts → 69 tests total
```

New packages: **`expo-sqlite`** (database, in Expo Go) and **`@shopify/flash-list`** (fast lists). `npx expo install expo-sqlite` also added `"expo-sqlite"` to the `plugins` list in `app.json` automatically.

### Idea 1 — Where can a mobile app store data?

| Storage                                              | What it is                        | Good for                                   | Not for                            |
| ---------------------------------------------------- | --------------------------------- | ------------------------------------------ | ---------------------------------- |
| **Memory** (`useState`, Zustand)                     | RAM                               | the current screen state                   | anything that must survive restart |
| **Key-value** (`expo-sqlite/kv-store`, AsyncStorage) | a dictionary of strings           | small settings (`timeout`, `theme`)        | lists you search/sort/filter       |
| **SQLite** (`expo-sqlite`)                           | a real database file on the phone | **lists of records**: history, collections | secrets                            |
| **SecureStore** (`expo-secure-store`)                | encrypted Keychain/Keystore       | tokens, passwords (Phase 5)                | big data                           |

SQLite and kv-store are **not encrypted** — anyone with the phone's files could read them. Secrets go in SecureStore (Phase 5).

### Idea 2 — SQL basics (the 5 statements you need)

A **table** is like a spreadsheet: **columns** (fields with types) and **rows** (records).

```sql
CREATE TABLE history (
  id         INTEGER PRIMARY KEY AUTOINCREMENT,  -- unique number, SQLite fills it in
  method     TEXT    NOT NULL,                   -- NOT NULL = required
  status     INTEGER,                            -- may be NULL (no response)
  created_at INTEGER NOT NULL
);

INSERT INTO history (method, status, created_at) VALUES (?, ?, ?);   -- add a row
SELECT * FROM history ORDER BY created_at DESC LIMIT 500;            -- read rows
UPDATE history SET status = ? WHERE id = ?;                          -- change rows
DELETE FROM history WHERE id = ?;                                    -- remove rows
```

- **PRIMARY KEY** = the unique id of each row.
- **NULL** = "no value" (different from `0` or `''`).
- **ORDER BY … DESC** = newest first. **LIMIT** = at most N rows.
- SQLite types are simple: `INTEGER`, `REAL` (decimals), `TEXT`, `BLOB` (bytes). No boolean (use 0/1), no JSON type (store JSON as TEXT).

### Idea 3 — ⭐ Never build SQL with string glue (SQL injection)

```ts
// ❌ DANGER: a URL like  x'); DROP TABLE history; --  becomes part of the SQL
db.execAsync(`INSERT INTO history (url) VALUES ('${url}')`);

// ✅ SAFE: "?" placeholders — SQLite treats the values as data, never as SQL
db.runAsync('INSERT INTO history (url) VALUES (?)', url);
```

**Bound parameters** (`?`) are the #1 database security rule (classic interview question). Our test proves a URL with a quote (`it's`) is stored correctly.

### Idea 4 — Migrations: how a database schema changes over time

Your app ships v1 with a `history` table. In v2 you add `collections`. Phones that already have v1 data must **upgrade without losing it**.

```ts
export const MIGRATIONS = [
  `CREATE TABLE history (...)`, // version 1
  // `CREATE TABLE collections (...)` // version 2 (coming in 4.2)
];
```

`migrateDb` on every app start:

1. Read `PRAGMA user_version` — a number SQLite keeps inside the file ("which migrations already ran"). New database = 0.
2. Run only the **missing** migrations, in order.
3. Set `user_version` to the latest.
4. All in **one transaction** → if anything fails, nothing is half-applied.

**Golden rule:** never edit a migration that already shipped (phones already ran it). Always **add** a new one.

Also on start: `PRAGMA journal_mode = WAL` (faster, safer writes) and `PRAGMA foreign_keys = ON` (we'll need it for collections).

### Idea 5 — Transactions: all or nothing

```ts
await db.withTransactionAsync(async () => {
  await db.runAsync('INSERT ...');
  await db.runAsync('DELETE ... old rows');
});
```

Either **both** happen, or (if one throws) **neither** does — SQLite rolls back. Like a bank transfer: money leaves one account _and_ arrives in the other, or nothing moves.

### Idea 6 — Indexes: the book's index

```sql
CREATE INDEX idx_history_created_at ON history (created_at DESC);
```

Without an index, `ORDER BY created_at` reads **every row** and sorts. With it, SQLite jumps straight to the newest rows — like using a book's index instead of reading every page. We checked with `EXPLAIN QUERY PLAN` → `SCAN history USING INDEX idx_history_created_at` ✅.

Trade-off: indexes make **reads** faster but **writes** a bit slower and use space. Index the columns you **sort or filter** by.

### Idea 7 — Don't grow forever: trimming

After every insert:

```sql
DELETE FROM history WHERE id NOT IN (SELECT id FROM history ORDER BY created_at DESC LIMIT 500);
```

Keeps the newest 500 → the database (and the History list) can't grow without limit. Tested: 520 inserts → 500 rows, oldest ones removed.

We also **don't store response bodies** in history (they can be megabytes). We store the request + small facts (status, time, size). Rule: **be careful what you store; truncate or skip large data**.

### Idea 8 — The repository pattern

`historyRepo.ts` is the **only** file with history SQL. Screens call `listHistory(db)`, `addHistory(...)` — they never see SQL.

- Change the database later (e.g. to Drizzle)? Only the repo changes.
- `rowToEntry()` converts a **database row** (`snake_case`, `request_json` text) into an **app object** (`camelCase`, parsed `request`). Keeps database details out of the UI.
- Easy to test: we pass a **fake db** that records the SQL and values.

### Idea 9 — `SQLiteProvider` + `useSQLiteContext()`

```tsx
// _layout.tsx — once, at the top of the app
<SQLiteProvider databaseName="pocket-api.db" onInit={migrateDb}>
  <Stack>...</Stack>
</SQLiteProvider>;

// any screen
const db = useSQLiteContext();
```

- Opens **one** database connection for the whole app (like Context).
- `onInit` (our migrations) **finishes before any screen renders** → tables always exist.

### Idea 10 — Auto-save after Send

`send()` now **returns the outcome** (`{ response }` or `{ error }`, or `null` if a newer Send replaced it). The screen then saves:

```ts
const outcome = await send(request, { timeoutMs });
if (outcome && shouldSaveToHistory(outcome)) {
  try {
    await addHistory(db, request, outcome);
  } catch (e) {
    console.warn('Could not save to history', e);
  } // never break sending
}
```

What's saved: every **response** (even 404/500), **timeouts** and **network errors**. Not saved: invalid URL/JSON (never left the phone) and **cancelled**.

### Idea 11 — Loading data on screen focus

Tabs **stay mounted** when you switch away, so `useEffect(..., [])` would load History only **once** — new requests wouldn't appear. `useFocusEffect` (from `expo-router`) runs **every time the tab comes into view**:

```ts
useFocusEffect(
  useCallback(() => {
    let active = true;
    load(() => active);
    return () => {
      active = false;
    }; // left the tab → ignore a late result
  }, [load]),
);
```

The `active` flag avoids setting state from an old, slow load (same race idea as `useSendRequest`).

**4 states of async data:** error (with "Try again") → loading (spinner) → **empty** ("No requests yet" + icon, looks intentional) → list.

### Idea 12 — FlashList: fast long lists

`ScrollView` + `.map()` renders **every** item at once — 500 rows = slow. **FlashList** (like `FlatList`, but faster) renders only what's on screen and **recycles** row views as you scroll.

```tsx
<FlashList
  data={entries}
  keyExtractor={(entry) => String(entry.id)}   // stable key per row
  renderItem={({ item }) => <HistoryItem entry={item} ... />}
  ListHeaderComponent={...}                     // "12 requests · Clear all"
/>
```

This is called **virtualization**. FlashList v2 measures rows itself (no size hints needed).

### Idea 13 — Persisting a Zustand store

```ts
create<SettingsState>()(
  persist((set) => ({ timeoutMs: 30_000, setTimeoutMs: ... }), {
    name: 'settings',
    storage: createJSONStorage(() => Storage),   // expo-sqlite/kv-store
    partialize: (state) => ({ timeoutMs: state.timeoutMs }), // save data only
  }),
);
```

`persist` saves on every change and **rehydrates** (loads back) on app start. Settings = small → key-value store, not a table.

### Idea 14 — Why raw SQL and not Drizzle (blueprint said Drizzle)

**Drizzle** is an ORM: you describe tables in TypeScript and get typed queries + generated migrations. Great for bigger apps. We skipped it for now because:

- It needs extra setup (drizzle-kit, Babel + Metro config for `.sql` files).
- Writing SQL yourself teaches what an ORM does underneath — that's what interviews ask about.
- Our repo pattern means switching to Drizzle later only touches the repo files.

### Debug tip

In the Expo terminal press **Shift + M** → **Open expo-sqlite** → browse the tables and run queries on the app's real database.

### Verification

- Real SQLite run (Node's built-in `node:sqlite`): migration applies once and a second run is a no-op; insert/list/delete/clear work; a URL with `'` is stored safely; 520 inserts → 500 kept; `EXPLAIN QUERY PLAN` uses the index.
- 69 Jest tests, `tsc`, lint, Prettier, Android bundle ✅.

### 🎤 Interview-ready

- **"How do you store data locally in React Native?"** — "Key-value storage for small settings, SQLite for structured lists I query and sort, and SecureStore (Keychain/Keystore) for secrets. Memory state is only for the current session."
- **"What is SQL injection and how do you prevent it?"** — "Building SQL by concatenating user input lets input change the query. Always use parameterized queries so values are bound as data."
- **"How do you handle schema changes in a mobile database?"** — "Versioned, append-only migrations tracked with `PRAGMA user_version`, run inside a transaction at startup, never editing shipped migrations."
- **"FlatList vs ScrollView?"** — "ScrollView renders everything; FlatList/FlashList virtualize — render only visible rows and recycle them — so long lists stay smooth."
- **"What's an index and its cost?"** — "A lookup structure that speeds up filtering/sorting on a column; costs storage and slower writes."

### Self-check

<details>
<summary><b>1. Why does <code>history</code> have <code>request_json TEXT</code> instead of columns for every header and param?</b></summary>

The request has nested lists (params, headers, form fields). We never search inside them, so storing the whole request as one JSON text is simpler. We keep separate columns only for what we show or sort (method, url, status, created_at).

</details>

<details>
<summary><b>2. You need a new column <code>name</code> in history. What do you do?</b></summary>

Add a **new** migration at the end: `ALTER TABLE history ADD COLUMN name TEXT;`. Never edit migration 1.

</details>

<details>
<summary><b>3. Why <code>useFocusEffect</code> and not <code>useEffect</code> on the History tab?</b></summary>

Tabs stay mounted, so `useEffect([])` runs once. `useFocusEffect` re-runs each time the tab is shown, so new requests appear.

</details>

<details>
<summary><b>4. Where should an API token be stored?</b></summary>

SecureStore (encrypted Keychain/Keystore) — not SQLite, not kv-store, not AsyncStorage.

</details>

---

## 4.2 Collections: foreign keys, JOINs, dynamic routes & dialogs

### What we built

```
src/db/migrations.ts                       ← migration 2: collections + saved_requests tables
src/features/collections/collectionsRepo.ts ← all collections SQL + validateName, defaultRequestName
src/app/(tabs)/collections.tsx             ← list of collections, + New, long-press → Rename/Delete
src/app/collection/[id].tsx                ← NEW dynamic route: the requests inside one collection
src/components/request/SaveRequestDialog.tsx ← bookmark button → name + pick/create collection → save
src/components/ui/Dialog.tsx               ← reusable modal card
src/components/ui/TextPromptDialog.tsx     ← "type a name" dialog (create / rename)
src/components/ui/ScreenStates.tsx         ← LoadingState, ErrorState, EmptyState (shared)
src/hooks/useFocusData.ts                  ← reusable "load on focus" hook (History now uses it too)
tests: collectionsRepo.test.ts → 80 tests total
```

**Flow:** Request tab → 🔖 (top right) → name it ("GET /posts/1" by default) → pick a collection or "+ New" → Save. Collections tab → tap a collection → tap a request → it opens in the Request tab.

### Idea 1 — Relationships between tables: foreign keys

One collection **has many** saved requests ("one-to-many"). The child row stores the parent's id:

```sql
CREATE TABLE saved_requests (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  collection_id INTEGER NOT NULL REFERENCES collections (id) ON DELETE CASCADE,
  ...
);
```

- **`REFERENCES collections (id)`** = a **foreign key**: `collection_id` must match an existing collection. SQLite refuses orphans — we tested: saving into collection 999 → `FOREIGN KEY constraint failed`.
- SQLite only checks foreign keys if **`PRAGMA foreign_keys = ON`** — set on every connection in `migrateDb` (that's why we added it in 4.1).

### Idea 2 — `ON DELETE CASCADE`

Delete a collection → SQLite **automatically deletes its saved requests**. No extra code, no leftovers.

| Option               | When the parent is deleted…                       |
| -------------------- | ------------------------------------------------- |
| `CASCADE`            | children are deleted too (our choice)             |
| `SET NULL`           | children stay, their `collection_id` becomes NULL |
| `RESTRICT` / default | the delete is **refused** while children exist    |

The UI warns first: _"Its 3 saved requests will be deleted too."_ Tested: delete collection → `saved_requests` count 0 ✅ (blueprint "done when": _Deleting a collection deletes its requests_).

### Idea 3 — `JOIN` + `GROUP BY` + `COUNT`

To show "Work · 3 requests" we combine two tables:

```sql
SELECT c.id, c.name, c.created_at, COUNT(r.id) AS request_count
FROM collections c
LEFT JOIN saved_requests r ON r.collection_id = c.id
GROUP BY c.id
ORDER BY c.name COLLATE NOCASE;
```

- **JOIN** = glue rows from two tables where the condition matches.
- **LEFT JOIN** = keep **every** collection, even with no requests (an INNER JOIN would drop empty collections).
- **GROUP BY c.id** + **COUNT(r.id)** = one row per collection with the number of matches (0 for empty ones, because `COUNT` skips NULLs).
- **`COLLATE NOCASE`** = sort "apple" and "Banana" alphabetically, ignoring upper/lower case.

One query instead of "load collections, then count each one" (that would be the **N+1 query problem**: 1 query + N more).

### Idea 4 — Schema upgrade on real phones

Phones that ran 4.1 have `user_version = 1`. On next launch `migrateDb` runs **only migration 2** → history is kept. Tested with real SQLite: v1 database with a history row → upgrade → version 2, history still there ✅. This is exactly why migrations are append-only.

### Idea 5 — Dynamic routes: `[id].tsx`

```
src/app/collection/[id].tsx   →   /collection/1, /collection/2, ...
```

Square brackets = a **URL parameter**. One file serves every collection.

```ts
// go there
router.push({ pathname: '/collection/[id]', params: { id: String(collection.id) } });

// inside the screen
const { id } = useLocalSearchParams<{ id: string }>(); // always a string → Number(id)
```

- It's outside `(tabs)/`, so it opens **on top of the tabs** in the root Stack (with a back button), not as a 5th tab.
- `<Stack.Screen options={{ title: collection.name }} />` **inside the screen** sets its header title from data.
- **Typed routes** (`experiments.typedRoutes`): TypeScript knows every valid route and catches typos. After adding a route file, the route types are regenerated when `npx expo start` runs — until then `tsc` complains that `/collection/[id]` doesn't exist.

### Idea 6 — `router.push` vs `router.navigate`

|                         | Does                                                                                                |
| ----------------------- | --------------------------------------------------------------------------------------------------- |
| `router.push(path)`     | always adds a new screen on top (back goes to where you were)                                       |
| `router.navigate(path)` | goes to that route; if it already exists in history, **goes back to it** instead of stacking a copy |
| `router.back()`         | one step back                                                                                       |

We `push` to open a collection, and `navigate('/')` to return to the Request tab after loading a request.

### Idea 7 — A reusable custom hook: `useFocusData`

History and two new screens all needed: load on focus + ignore late results + loading/error state + retry. Instead of copying that 3 times:

```ts
const fetchHistory = useCallback(() => listHistory(db), [db]);
const { data, setData, error, reload } = useFocusData(fetchHistory);
```

- **Generic** `useFocusData<T>` works for any data type.
- The fetcher must be wrapped in **`useCallback`**: otherwise it's a new function every render → the hook would reload forever.
- **DRY** (don't repeat yourself): fix a bug once, all screens get it.

Same idea for the UI: `LoadingState`, `ErrorState`, `EmptyState` in `ScreenStates.tsx`.

### Idea 8 — Modals & our own dialogs

`Alert.alert` is great for confirmations (we use it for delete), but **`Alert.prompt` (text input) is iOS-only**. So we built:

- **`Dialog`** = React Native `<Modal transparent>` + dimmed backdrop (tap to close) + card. `onRequestClose` handles the **Android back button**. A `KeyboardAvoidingView` inside keeps inputs above the keyboard.
- **`TextPromptDialog`** = Dialog + Input + validation + Cancel/Confirm.
- Parent shows it with `{prompt && <TextPromptDialog ... />}` → **mounted only while open**, so its state starts fresh each time (no stale text from last time).

A small **discriminated union** describes which dialog is open:

```ts
type Prompt = { mode: 'create' } | { mode: 'rename'; collection: Collection } | null;
```

TypeScript knows `prompt.collection` exists **only** when `mode === 'rename'`.

### Idea 9 — Header buttons with `navigation.setOptions`

```tsx
const navigation = useNavigation();
useLayoutEffect(() => {
  navigation.setOptions({
    headerRight: () => <Pressable onPress={() => setSaveOpen(true)}>…</Pressable>,
  });
}, [navigation]);
```

A screen can configure its own navigator header. `useLayoutEffect` runs **before paint**, so the button doesn't flicker in.

### Idea 10 — Validation in pure functions

`validateName()` (required, max 60 chars) and `defaultRequestName()` ("GET /posts/1") are **pure** → unit tested with tables of inputs. The dialogs just call them and show the message.

`useState(getRequestSnapshot)` — passing the **function** (not calling it) = **lazy initial state**: runs once when the dialog opens, so we save exactly the request you saw.

### Not built (on purpose)

- **Nested folders** (blueprint): would need a `parent_id` column pointing to `collections` (a self-referencing foreign key) and recursive UI. Flat collections cover the real need; nesting can come later.
- **Update a saved request in place**: for now "save" always creates a new entry.

### 🎤 Interview-ready

- **"What's a foreign key and ON DELETE CASCADE?"** — "A column that must reference an existing row in another table, enforcing integrity. CASCADE deletes child rows automatically when the parent is deleted. In SQLite you must enable `PRAGMA foreign_keys`."
- **"INNER vs LEFT JOIN?"** — "INNER returns only matching rows; LEFT keeps every row from the left table and fills NULLs where there's no match — e.g. collections with zero requests."
- **"What's the N+1 problem?"** — "Running one query for a list and then one more per item. Fix it with a JOIN/aggregation or batching."
- **"How do dynamic routes work in Expo Router?"** — "A file like `[id].tsx` matches any segment; read it with `useLocalSearchParams`. Navigate with `router.push({ pathname, params })`."
- **"How do you avoid duplicated data-loading logic?"** — "Extract a custom hook (generic over the data type) that handles loading, errors, cancellation and refresh."

### Self-check

<details>
<summary><b>1. Why <code>LEFT JOIN</code> and not <code>JOIN</code> for the collections list?</b></summary>

An inner JOIN only returns collections that have at least one request, so new empty collections would disappear from the list.

</details>

<details>
<summary><b>2. What happens without <code>PRAGMA foreign_keys = ON</code>?</b></summary>

SQLite ignores the `REFERENCES` rule: orphan requests could be saved, and deleting a collection would leave its requests behind (no cascade).

</details>

<details>
<summary><b>3. You open <code>/collection/5</code>. What is <code>id</code>, and what type?</b></summary>

`"5"` — a **string**. URL params are always strings, so we use `Number(id)`.

</details>

<details>
<summary><b>4. Why must the fetcher passed to <code>useFocusData</code> be wrapped in <code>useCallback</code>?</b></summary>

The hook's effect depends on it. A new function every render would re-run the effect every render → endless reloading.

</details>

---

## 4.3 "Type less": making the app easy to use on a phone

Typing on a phone keyboard is the #1 pain of a mobile API client. Goal: **less typing, more tapping.** (Researched what other mobile API apps do: they push "paste instead of type", one-tap headers, header autocomplete.)

### What we built

| Feature                | Where                                    | How it saves effort                                                                            |
| ---------------------- | ---------------------------------------- | ---------------------------------------------------------------------------------------------- |
| **URL suggestions**    | under the URL field                      | type `jso` → tap `https://jsonplaceholder.typicode.com/posts/1` (from History)                 |
| **URL quick keys**     | row under the URL while typing           | `Paste` `https://` `/` `?` `&` `=` `.com` `localhost:`                                         |
| **Paste**              | first quick key                          | puts a copied URL in the field (checks it looks like a URL)                                    |
| **Curly-quote fix**    | JSON body (as you type + before sending) | `“ ”` → `"` so JSON doesn't break for no visible reason                                        |
| **Format** button      | JSON body                                | re-indents JSON, or says why it's invalid                                                      |
| **JSON quick keys**    | under the body while typing              | `{ }` `[ ]` `"` `:` `,` `true` `false` `null` (brackets insert in pairs, cursor in the middle) |
| **Header suggestions** | header key field                         | type `con` → tap `Content-Type`                                                                |
| **Header presets**     | top of Headers tab                       | `+ JSON`, `+ Bearer token`, `+ API key`, `+ No cache`                                          |
| **New request** (⊕)    | Request header, next to 🔖               | clears everything in one tap (asks first if there's something to lose)                         |
| **Auto-scroll**        | after Send                               | jumps to the response                                                                          |
| **Send from keyboard** | URL field                                | the keyboard's "Send" key sends the request                                                    |

```
src/features/typing/textHelpers.ts    ← insertAtSelection, applyUrlKey, looksLikeUrl,
                                         normalizeSmartQuotes, formatJson, suggestUrls
src/features/typing/headerPresets.ts  ← COMMON_HEADERS, HEADER_PRESETS, suggestHeaderNames, applyHeaderPreset
src/hooks/useCursorInsert.ts          ← remembers the cursor so keys insert at the right spot
src/components/ui/QuickKeys.tsx       ← the row of key buttons
historyRepo.listRecentUrls()          ← distinct URLs, most recent first
tests → 108 total
```

### Idea 1 — Product thinking: find the friction

Before coding, list what's **tedious** for the user, then fix the biggest pains with the smallest changes. Each fix here is small, but together the app feels much faster. Interviewers love hearing _"I noticed users struggle with X, so I did Y"_.

### Idea 2 — Suggestions are **derived**, not stored

```ts
const suggestions = focused ? suggestUrls(url, recentUrls) : [];
```

No `suggestions` state — computed during render from what you typed + recent URLs (same "compute, don't store" rule as 1.3). `suggestUrls` ranks "starts with" before "contains", ignores `http(s)://` and case.

The recent URLs come from SQL: `SELECT url, MAX(created_at) ... GROUP BY url ORDER BY ... DESC` = each URL once, most recently used first. Loaded when the field gets focus.

### Idea 3 — Inserting at the cursor (`onSelectionChange`)

To insert `?` where the cursor is (not always at the end), we must **know** where the cursor is:

```ts
<TextInput onSelectionChange={(e) => (selectionRef.current = e.nativeEvent.selection)} />
// { start: 7, end: 7 }  → cursor at position 7. start ≠ end → some text is selected.
```

- Stored in a **ref** (changes constantly, nothing on screen depends on it → no re-renders).
- After inserting, we set the cursor **once** with the `selection` prop, then hand control back (`undefined`). Controlling the cursor all the time makes typing jumpy on Android.
- The text math is a **pure function** (`insertAtSelection`) → unit tested, including "replace the selected text" and "stale cursor past the end".

### Idea 4 — Taps that don't close the keyboard

Tapping a quick key or suggestion must **not** dismiss the keyboard. `keyboardShouldPersistTaps="handled"` on the screen's ScrollView (and `"always"` on the QuickKeys row) lets the tap reach the button while the input keeps focus.

### Idea 5 — Smart quotes (a real mobile bug)

iOS (and some Android keyboards) auto-replace `"` with `“` / `”`. JSON only accepts straight quotes → `JSON.parse` fails and the user can't _see_ why. We fix it **twice**:

1. As you type in JSON mode (`normalizeSmartQuotes` in `onChangeText`).
2. Again in `buildRequestInit` before validating/sending (covers bodies saved earlier).

### Idea 6 — Clipboard

```ts
const text = (await Clipboard.getStringAsync()).trim();
if (looksLikeUrl(text)) setUrl(text);
```

Reading the clipboard only when the user taps **Paste** respects privacy (iOS shows a "pasted from…" notice). `looksLikeUrl` = no spaces + a scheme or a `host.tld` / `localhost` shape.

### Idea 7 — Presets merge, they don't duplicate

`applyHeaderPreset` adds headers, but if `content-type` (any case) already exists it **updates** that row instead of adding a second `Content-Type`. Empty placeholder rows are dropped first. Pure function → tested.

### Idea 8 — `useCallback` for functions used in effects

The ⊕ button's handler is used inside `useLayoutEffect` (to put it in the header). A plain function is new every render → the effect would re-run every render. `useCallback(fn, [reset])` keeps the **same function** until `reset` changes. (The lint rule `react-hooks/exhaustive-deps` pointed this out.)

### Idea 9 — Scroll to a position: `ref` + `onLayout`

```tsx
<Text onLayout={(e) => (responseY.current = e.nativeEvent.layout.y)}>Response</Text>;
scrollRef.current?.scrollTo({ y: responseY.current, animated: true });
```

`onLayout` reports where a view ended up after layout; the ScrollView ref lets us scroll there after Send.

### 🎤 Interview-ready

- **"How would you improve UX of text-heavy mobile forms?"** — "Reduce typing: autocomplete from history, quick-insert keys, paste detection, presets, input normalization (smart quotes), sensible keyboard types and return-key actions, and auto-scrolling to results."
- **"How do you insert text at the cursor in a TextInput?"** — "Track the selection with `onSelectionChange` in a ref, compute the new text with a pure function, then set `selection` once to place the cursor."
- **"Why do JSON bodies typed on iPhones fail?"** — "Smart punctuation turns quotes into curly quotes; normalize them before parsing."

### Self-check

<details>
<summary><b>1. Why is the cursor position kept in a ref, not state?</b></summary>

It changes on every keystroke and tap, but nothing on screen shows it. A ref avoids pointless re-renders.

</details>

<details>
<summary><b>2. You type <code>h</code>. Which comes first: <code>httpbin.org/json</code> or <code>api.github.com</code>?</b></summary>

`httpbin.org/json` — it _starts with_ "h" (ignoring `https://`), while github only _contains_ an "h".

</details>

<details>
<summary><b>3. Headers already have <code>content-type: text/plain</code>. You tap "+ JSON". Result?</b></summary>

That row becomes `Content-Type: application/json` (no duplicate), and `Accept: application/json` is added.

</details>

---

# Phase 5 — Environments, Auth & Security

## 5.1 Environments and `{{variables}}`

### What we built

- **Environments**: named sets of variables, e.g. **Dev** (`baseUrl = https://dev.api.com`) and **Production** (`baseUrl = https://api.com`).
- Write **`{{baseUrl}}/users`** or **`Bearer {{token}}`** anywhere: URL, params, headers, body, form fields.
- **🌐 picker** at the top of the Request tab → switch environment in one tap. Remembered after restart.
- **Live preview** under the URL: `→ https://dev.api.com/users`, or an orange warning `⚠ No value for {{token}}`.
- Sending with an unknown variable is **blocked with a clear error** (instead of sending `https://{{baseUrl}}/...`).
- **Manage**: Settings → Environments (or "Manage environments" in the picker) → list with a radio button for the active one → tap to edit name + variables.
- URL quick keys now include `{{` and `}}`.

```
src/features/environments/variables.ts         ← findVariables, resolveText, resolveRequest, variablesFromRows
src/features/environments/environmentsRepo.ts  ← SQL for environments
src/db/migrations.ts                           ← migration 3: environments table
src/store/environmentStore.ts                  ← the active environment, in memory
src/store/settingsStore.ts                     ← + activeEnvironmentId (persisted)
src/components/environments/ActiveEnvironmentLoader.tsx ← loads the active env at startup / on switch
src/components/environments/EnvironmentPicker.tsx       ← 🌐 pill + chooser dialog
src/app/environments/index.tsx, [id].tsx       ← list + editor screens
tests → 121 total
```

### Idea 1 — Why environments?

Real APIs have several copies: **local**, **dev/staging**, **production**. Same endpoints, different base URLs and tokens. Without variables you'd edit every saved request when switching. With them: **change one dropdown**.

It's also the **#1 typing saver**: type the base URL and token **once**, reuse forever.

### Idea 2 — Templates + regex replace

```ts
const VARIABLE = /\{\{\s*([\w.-]+)\s*\}\}/g;
'{{baseUrl}}/users'.replace(VARIABLE, (whole, name) => variables[name] ?? whole);
```

- `\{\{` … `\}\}` = literal braces (escaped, because `{` means something in regex).
- `\s*` = optional spaces, so `{{ baseUrl }}` works.
- `([\w.-]+)` = **capture group**: the name (letters, digits, `_`, `.`, `-`).
- `g` = replace **all** matches.
- `replace` with a **function** decides each replacement: known → value, unknown → keep `{{name}}` and record it as missing.
- `Object.prototype.hasOwnProperty.call(variables, name)` instead of `variables[name]`: plain objects inherit things like `toString`, and `{{toString}}` must NOT resolve to a function. (Tested.)

### Idea 3 — Resolve at the last moment, keep the template

```
Request in the editor:   {{baseUrl}}/users   ← saved in History & Collections like this
             │ resolveRequest(request, variables)   (inside sendRequest, just before fetch)
             ▼
Sent:                    https://dev.api.com/users
```

- The **template** is stored, not the resolved values → switching to Production makes the same saved request hit production. And tokens don't get copied into History.
- `resolveRequest` returns a **new** object (immutability again) — the editor's request is never modified. Tested.
- **Disabled rows** are skipped: their variables don't need values.

### Idea 4 — Fail early with a clear message

Postman sends `{{token}}` literally if it's undefined → confusing 401 errors. We **block** and explain:

> **Unknown variable** — `{{token}} has no value. Add it to the active environment.`

New error kind `'unknown-variable'`. Because `ERROR_TITLES` is a `Record<RequestErrorKind, string>`, TypeScript **forced** us to add its title — adding a union member makes the compiler show every place that must handle it.

### Idea 5 — Storing a list as JSON in one column

```sql
CREATE TABLE environments (id ..., name TEXT, variables_json TEXT NOT NULL DEFAULT '[]', created_at ...);
```

vs a separate `environment_variables` table with a foreign key. We chose JSON because we **always load/save all variables together** and **never search inside them**. Rule of thumb:

- Need to query/filter/join on the items? → **separate table**.
- Always used as a whole? → **JSON column** is simpler.

`DEFAULT '[]'` = if an insert doesn't give a value, SQLite uses an empty list.

### Idea 6 — Three places for three kinds of state

| What                                         | Where                                  | Why                                                   |
| -------------------------------------------- | -------------------------------------- | ----------------------------------------------------- |
| The environments + their variables           | **SQLite**                             | a list of records that must survive restart           |
| **Which** one is active (an id)              | **settingsStore** (persisted kv-store) | a tiny preference                                     |
| The active one's **variables, ready to use** | **environmentStore** (memory)          | instant access while typing (URL preview) and on Send |

`ActiveEnvironmentLoader` connects them: a component that **renders nothing**, watches `activeEnvironmentId`, loads that environment from SQLite, and puts it in `environmentStore`. It sits in the root layout, inside `SQLiteProvider` (it needs the database).

A component that renders `null` but runs effects is a common pattern for "background sync" logic.

### Idea 7 — Edit locally, save explicitly

The environment editor copies the environment into **local `useState`**, you edit freely, and only **Save** writes to SQLite (and refreshes `environmentStore` if it's the active one). **Back** without saving = nothing changed. Compare: the Request tab edits the store directly (it's a live document).

### Idea 8 — Derived UI: the URL preview

```ts
const preview = findVariables(url).length > 0 ? resolveText(url, variables) : null;
```

Computed during render from `url` + `variables` — no extra state. RequestBar subscribes to `environmentStore.variables`, so switching environment updates the preview instantly.

### 🎤 Interview-ready

- **"How would you support multiple API environments?"** — "Named sets of variables with `{{name}}` templates in requests, resolved right before sending. Requests store the template, so switching environment changes the target without editing requests, and secrets aren't duplicated."
- **"How do you safely look up a key in a JS object?"** — "Use `Object.hasOwn` / `hasOwnProperty`, or a `Map`, so inherited properties like `toString` don't match."
- **"Separate table or JSON column?"** — "Separate table if I need to query, index or join on the items; JSON column if the list is always read and written as a whole."
- **"What does a component that returns null do?"** — "It can still run hooks and effects — useful for background sync like loading data into a store."

### Self-check

<details>
<summary><b>1. A saved request has URL <code>{{baseUrl}}/users</code>. You switch from Dev to Production. What changes?</b></summary>

Nothing in the saved request. Next Send resolves `{{baseUrl}}` with Production's value, so it hits production.

</details>

<details>
<summary><b>2. Header row <code>X-Debug: {{debug}}</code> is unticked, and <code>debug</code> isn't defined. Does Send work?</b></summary>

Yes. Disabled rows aren't sent, so their variables aren't required.

</details>

<details>
<summary><b>3. Why keep the active id in settingsStore but the variables in environmentStore?</b></summary>

The id is a tiny preference that must persist (kv-store). The variables live in SQLite and are loaded into memory for instant use; persisting them twice would risk them getting out of sync.

</details>

---

## 5.2 Auth tab + encrypted secrets

**Goal:** stop typing `Authorization: Bearer eyJhbGci…` by hand, and stop leaving tokens in a plain file.

**What we built**

- **Auth tab** with 4 choices: No auth · Bearer token · Basic · API key (in a header **or** a query param).
- **Secrets 🔒** section in each environment. Values there are **encrypted** with `expo-secure-store` and never go into SQLite.
- Secrets show as `•••` in the URL preview, with a **Show values** button in the editor.
- A note when the Auth tab **replaces** a header you added yourself, and a tip when you type a raw token instead of `{{token}}`.

| File                                       | Job                                                          |
| ------------------------------------------ | ------------------------------------------------------------ |
| `src/types/http.ts`                        | `Auth` type + `NO_AUTH`                                      |
| `src/features/http/applyAuth.ts`           | Auth → a header/param (`authEntry`, `applyAuth`, `toBase64`) |
| `src/features/http/defaults.ts`            | `EMPTY_REQUEST`, `normalizeRequest` for old saved data       |
| `src/features/environments/secretsRepo.ts` | Read/write secrets in SecureStore                            |
| `src/components/request/AuthPanel.tsx`     | The Auth tab UI                                              |
| `src/app/environments/[id].tsx`            | New Secrets section                                          |

---

### Idea 1 — The 3 common auth styles (all are "just a header")

Servers need to know **who** is calling. Analogy: a club entrance.

| Type        | What's sent                          | Analogy                                                                                                    |
| ----------- | ------------------------------------ | ---------------------------------------------------------------------------------------------------------- |
| **Bearer**  | `Authorization: Bearer abc123`       | A wristband: "whoever _bears_ (holds) it gets in". The token usually came from a login call (often a JWT). |
| **Basic**   | `Authorization: Basic dXNlcjpwYXNz`  | Saying your name + password at the door every time.                                                        |
| **API key** | `x-api-key: k1` **or** `?api_key=k1` | A membership card number. Common for public APIs (weather, maps).                                          |

So the Auth tab adds **no new networking**. It's a form that writes one header (or param) for you at Send time:

```ts
// applyAuth.ts (simplified)
case 'bearer':  return { in: 'header', key: 'Authorization', value: `Bearer ${auth.token}` };
case 'basic':   return { in: 'header', key: 'Authorization', value: `Basic ${toBase64(`${user}:${pass}`)}` };
case 'api-key': return { in: auth.keyIn, key: auth.keyName, value: auth.keyValue };
```

> ⚠ API key in a **query param** ends up in server logs and browser history (URLs get logged everywhere). Prefer a header when the API allows it.

### Idea 2 — Base64 is encoding, NOT encryption

`dXNlcjpwYXNz` looks scrambled, but anyone can decode it back to `user:pass` in one line. Base64 only turns any bytes into safe letters for a header. **Basic auth is only safe over `https`**, which encrypts the whole request.

|                                         | Reversible by anyone? | Needs a key? | Purpose                                                 |
| --------------------------------------- | --------------------- | ------------ | ------------------------------------------------------- |
| Encoding (base64, URL encoding)         | ✅ yes                | no           | Make data fit a format                                  |
| Encryption (AES, what SecureStore uses) | ❌ only with the key  | yes          | Keep data secret                                        |
| Hashing (SHA-256, bcrypt)               | ❌ never (one-way)    | no           | Check a value without storing it (passwords on servers) |

**The UTF-8 trap.** `btoa()` only accepts characters 0–255. `btoa('pässwörd€')` **throws**. So we first turn the text into UTF-8 **bytes**, then base64 the bytes:

```ts
export function toBase64(text: string): string {
  const bytes = new TextEncoder().encode(text); // "€" → 3 bytes: E2 82 AC
  let binary = '';
  for (const byte of bytes) binary += String.fromCharCode(byte); // each byte → a 0–255 char
  return btoa(binary);
}
```

### Idea 3 — Order of steps at Send time

```
request (with {{token}})
  → resolveRequest   fill {{variables}}, including auth fields   (5.1)
  → applyAuth        auth → Authorization header / ?api_key       (new)
  → buildUrl + buildRequestInit                                   (2.1)
  → fetch
```

- **Resolve first**, so `Bearer {{token}}` becomes `Bearer abc123` _before_ the header is built.
- Only the **selected** auth type is resolved. A stale `{{pw}}` in the Basic fields doesn't block a Bearer request (same idea as disabled rows in 5.1).
- `applyAuth` returns a **new** request. The stored one still says `{{token}}`.

**Conflict rule:** if Headers already has an enabled `Authorization` (any case: `authorization` too), the Auth tab **wins** and that row is dropped. The panel tells you this happens, so it's never a surprise. Query params are compared **case-sensitively**, because `?Key` and `?key` are different params, while header names are case-insensitive.

### Idea 4 — Where should a token live? SQLite vs SecureStore

|                                         | SQLite (`pocket-api.db`) | SecureStore                                                                                       |
| --------------------------------------- | ------------------------ | ------------------------------------------------------------------------------------------------- |
| What it is                              | A normal file            | OS vault: **Android Keystore** / **iOS Keychain**                                                 |
| Readable from a backup or rooted phone? | Yes, plain text          | Bytes are encrypted; the key never leaves the OS vault                                            |
| Good for                                | Lots of data, queries    | Small secrets (tokens, passwords)                                                                 |
| Limits                                  | Big                      | Small values (some iOS versions refused > ~2 KB), async calls, key names only `A-Z a-z 0-9 . - _` |
| Uninstall                               | Deleted                  | Deleted on Android; iOS _may_ keep it (don't rely on it)                                          |

Analogy: SQLite is your **notebook**, and SecureStore is the **bank locker**. You don't keep a whole notebook in a locker, and you don't write your PIN in the notebook.

**Our design:**

- Each environment has normal **Variables** (in SQLite) and **Secrets** (in SecureStore).
- All secrets of one environment are stored as **one** encrypted JSON entry, under the key `env-secrets.<id>`.
- When the environment loads, both are merged. On the same name, the secret wins:

```ts
variables: { ...variablesFromRows(environment.variables), ...secretVariables }, // later spread wins
```

- The request (and therefore History and Collections) stores only `{{token}}`. **The token value is never written to SQLite.** That meets the blueprint's goal: "Tokens are not visible in the SQLite file".

⚠ If you type the real token straight into the Auth tab, it _does_ get saved in History. That's why the panel shows the 🔒 tip.

**Save order matters.** In the environment editor we save secrets **first**, then SQLite. If SecureStore refuses (for example, a value too big), we show the error and nothing is half-saved.

### Idea 5 — Adding a field without a migration (`normalizeRequest`)

History and Collections store the request as **JSON** (`request_json`). Rows saved before today have **no `auth` key**. Options:

1. A SQL migration that rewrites every row: heavy, risky.
2. **Fill defaults when reading** ✅:

```ts
export function normalizeRequest(stored: Partial<RequestConfig>): RequestConfig {
  return { ...EMPTY_REQUEST, ...stored, auth: { ...NO_AUTH, ...stored.auth } };
}
```

Used in `rowToEntry`, `rowToSavedRequest` and `loadRequest`. This is called **schema evolution** or "defaults on read". It's the same trick mobile apps use for persisted state (zustand's `persist` has `version` + `migrate` for this). Rule of thumb: **new optional fields → defaults on read; renamed or removed columns → real migration.**

### Idea 6 — Keeping every field when switching type

`Auth` keeps **all** fields (token, username, password, keyName…), not only the selected type's. Switch Bearer → Basic → Bearer and your token is still there. Only the selected type is **sent**. `setAuth` takes a **partial** update:

```ts
setAuth: (changes) => set((state) => ({ auth: { ...state.auth, ...changes } })),
// setAuth({ token: 'x' }) changes only the token
```

### Idea 7 — Masking on screen

- `secureTextEntry` on a `TextInput` shows dots, with a **Show/Hide** toggle for checking typos.
- `maskSecrets(variables, secretNames)` swaps secret values for `•••` **only for display** (the URL preview). Sending uses the real values. Screen-sharing or a person behind you shouldn't see a token.

### Idea 8 — Testing native modules with `jest.mock`

SecureStore is native code that doesn't exist in Node. `jest.mock('expo-secure-store', …)` replaces it with an in-memory `Map`, so `secretsRepo` logic (dropping empty rows, deleting when empty) is still tested. Pure functions (`toBase64`, `authEntry`, `applyAuth`) need no mocks at all, which is why the logic lives in them and not in components.

Tests now: **153** (+32).

### 🎤 Interview-ready

- **"Bearer vs Basic vs API key?"** All three are credentials in a header. Basic sends base64 `user:pass` on every request. Bearer sends a token obtained from a login, and it can expire or be revoked without changing the password. An API key identifies the calling app, not a user.
- **"Is base64 secure?"** No. It's encoding, reversible by anyone. Security comes from HTTPS (encryption in transit).
- **"Where do you store tokens in React Native?"** Keychain/Keystore via `expo-secure-store` or `react-native-keychain`. Never AsyncStorage or SQLite in plain text. Keep values small; store references (`{{token}}`) elsewhere.
- **"How do you add a field to persisted data without breaking old users?"** Make it optional and fill a default on read (or version + migrate). Never assume old data has the new shape.

### Self-check

<details>
<summary><b>1. A Basic auth password is <code>pässwörd</code>. Why can't we just call <code>btoa('user:pässwörd')</code>?</b></summary>

`btoa` only accepts characters with code 0–255. Characters outside that (like `€`) throw an error, and others encode as Latin-1 rather than the UTF-8 servers expect. Encode to UTF-8 bytes with `TextEncoder` first, then base64.

</details>

<details>
<summary><b>2. Headers tab has <code>authorization: Bearer old</code> and the Auth tab has Bearer <code>new</code>. What is sent?</b></summary>

Only `Authorization: Bearer new`. The Auth tab wins (case-insensitive match), and the panel warns you.

</details>

<details>
<summary><b>3. You put <code>token</code> in Secrets and use <code>{{token}}</code> in the Auth tab. What's in the History row in SQLite?</b></summary>

`"token":"{{token}}"`, only the placeholder. The real value exists only in SecureStore (encrypted) and in memory while sending.

</details>

<details>
<summary><b>4. Why does an old History item (from before Auth existed) still open fine?</b></summary>

`parseStoredRequest` → `normalizeRequest` fills the missing `auth` with `NO_AUTH` when reading.

</details>

---

## 6.1 cURL import & export

**Goal:** never retype a request that already exists somewhere. API docs, browser DevTools, Postman and teammates all share requests as **curl commands**.

**What we built**

- **Import:** paste a `curl …` command into the URL field, or tap the **Paste** key. Method, URL, params, headers, body and auth all fill in, and the screen shows "✓ Imported from cURL".
- **Export:** the new **>_** button in the header is **Copy as cURL**. If the request uses `{{variables}}`, you choose **Keep {{variables}}** (to share) or **Fill in values** (to run it).
- Anything that can't be imported (file uploads, `-F` multipart) shows a **note** instead of failing silently.

| File                                  | Job                                                             |
| ------------------------------------- | --------------------------------------------------------------- |
| `src/features/curl/tokenize.ts`       | Split a shell command into words (quotes, escapes, line breaks) |
| `src/features/curl/parseCurl.ts`      | Words → `RequestConfig` (+ warnings)                            |
| `src/features/curl/toCurl.ts`         | `RequestConfig` → curl command                                  |
| `RequestBar.tsx` / `(tabs)/index.tsx` | Paste detection, Copy button                                    |

---

### Idea 1 — What curl is

`curl` is a command-line program that sends one HTTP request. It is the **universal language** for describing a request:

```bash
curl -X POST 'https://api.dev/users' \
  -H 'Content-Type: application/json' \
  -d '{"name":"Ana"}'
```

| Flag                                  | Meaning                               | Becomes in our app      |
| ------------------------------------- | ------------------------------------- | ----------------------- |
| `-X POST` / `--request`               | Method                                | Method chip             |
| `-H 'Name: value'`                    | Header                                | Headers row             |
| `-d` / `--data-raw` / `--data-binary` | Body                                  | Body tab                |
| `--json '{…}'`                        | JSON body + JSON headers              | Body (json) + 2 headers |
| `-u user:pass`                        | Basic auth                            | Auth tab → Basic        |
| `-G`                                  | Put the `-d` data in the URL instead  | Params                  |
| `-I` / `--head`                       | HEAD request                          | Method HEAD             |
| `-A`, `-e`, `-b`                      | User-Agent, Referer, Cookie           | Headers                 |
| `-s -L -k -v --compressed`            | Change how _the curl program_ behaves | Ignored                 |

**curl's defaults** (it's easy to get these wrong):

- No `-X` but there is `-d` → **POST**.
- `-d` with no Content-Type → curl sends it as a **form** (`application/x-www-form-urlencoded`). We import it as form fields. If the text is valid JSON we pick JSON, because the user clearly meant it.
- Several `-d` → joined with `&`.

### Idea 2 — A parser in two stages: tokenizer → interpreter

Analogy: reading a sentence. First you split it into **words** (tokenizer). Then you understand what the words **mean** (interpreter). Mixing both in one loop gets messy fast.

```
"curl -H 'Accept: json' https://x.dev"
        │  tokenize (knows about quotes, nothing about curl)
        ▼
['curl', '-H', 'Accept: json', 'https://x.dev']
        │  parseCurl (knows curl flags, nothing about quotes)
        ▼
{ method: 'GET', url: 'https://x.dev', headers: [Accept: json], … }
```

This is how compilers and SQL engines work too: **lexer → parser**. Each part is small and tested on its own.

### Idea 3 — Shell quoting rules (the tokenizer)

Why not `text.split(' ')`? Because `-H 'Accept: json'` has a space **inside** quotes. The rules we follow (same as bash):

| Syntax                  | Meaning                            | Example → word                               |
| ----------------------- | ---------------------------------- | -------------------------------------------- |
| `'…'`                   | Everything literal                 | `'$HOME "x"'` → `$HOME "x"`                  |
| `"…"`                   | Literal, except `\"` `\\` `\$`     | `"say \"hi\""` → `say "hi"`                  |
| `$'…'`                  | Supports `\n` `\t` `\'`            | `$'a\nb'` → a, newline, b. Chrome uses this! |
| `\x`                    | One escaped character              | `a\ b` → `a b`                               |
| `\` + newline           | Line continues                     | Multi-line commands                          |
| `^` / `` ` `` + newline | Same, for Windows cmd / PowerShell |                                              |

The tokenizer is a **state machine**: one loop over the characters, and the current "mode" (outside, in single quotes, in double quotes…) decides what each character means. Unclosed quote? We throw a `CurlParseError` with a clear message instead of guessing.

**Real-world gotchas we handle:**

- **Smart quotes:** chat apps turn `'` into `’`, so we normalize first (same helper as 4.3).
- **Pasting into a one-line input** may turn newlines into spaces, so `\ ` at the start of a word is also treated as a line continuation.
- **Short flags:** `-XPOST` (value attached), `-sSL` (three flags in one word), `--request=PATCH` (`=` form).
- **Flags we ignore but that take a value** (`-o file`, `-m 10`) must still **skip** their value. Otherwise `file` would be read as the URL!

### Idea 4 — Export: build it exactly like Send does

`toCurl` reuses the **same functions** as sending: `resolveRequest` → `applyAuth` → `buildUrl` → `buildRequestInit`. So the exported command equals what Send would send, including the default Content-Type and the Auth header. One source of truth means no "it works in the app but not in curl" bugs.

**Quoting for the shell** (the reverse of the tokenizer):

```ts
export function shellQuote(word: string): string {
  if (/^[\w@%+=:,./-]+$/.test(word)) return word; // safe as-is
  return `'${word.replace(/'/g, `'\\''`)}'`;
}
```

Inside `'…'` nothing is special except `'` itself. The trick `'\''` means: close the quote, add an escaped `'`, open the quote again. So `it's` → `'it'\''s'`.

**Round-trip test:** `parseCurl(toCurl(request))` must give back the same request. This one test checks both directions at once, and it's a great testing pattern for any encoder/decoder pair (JSON, URL encoding, base64…).

We also ran the exported commands with the **real curl** against httpbin.org: the `ä`/`ö` Basic auth, the quotes and `$HOME` in headers, and the form body all reached the server exactly right.

### Idea 5 — Variables when exporting

- **Keep `{{variables}}`:** safe to share (no secrets), but it won't run as-is.
- **Fill in values:** runs immediately, but ⚠ **it includes secret values** in the clipboard.

So we ask, and only when the request actually uses variables. A URL that still contains `{{…}}` skips URL validation, which would otherwise add `https://` and lowercase `{{baseUrl}}`.

### Idea 6 — Detect intent from input

No "Import" screen: if the text typed or pasted into the URL field starts with `curl `, we import it. One field, two behaviours, chosen by **what the user gave us**. Postman does the same. The check is strict (`/^\s*curl(\.exe)?\s/i`) so a URL like `https://curl.se` doesn't trigger it.

### Self-check

<details>
<summary><b>1. <code>curl https://a.dev -d 'x=1'</code>: which method and body type?</b></summary>

POST (data with no `-X`), form-urlencoded with field `x=1` (curl's default for `-d`).

</details>

<details>
<summary><b>2. Why does the parser need to know that <code>-o</code> takes a value even though we ignore it?</b></summary>

So it skips the value. Otherwise in `curl -o out.json https://a.dev` the word `out.json` would be taken as the URL.

</details>

<details>
<summary><b>3. How do you put <code>it's</code> inside a single-quoted shell string?</b></summary>

`'it'\''s'`: close the quote, add an escaped quote, reopen.

</details>

<details>
<summary><b>4. Why reuse buildUrl/buildRequestInit in toCurl instead of writing the command directly from the fields?</b></summary>

So the export matches exactly what Send sends (default Content-Type, Auth header, params encoding). One code path means the two can't drift apart.

</details>

---

## 6.2 Search in History and Collections

**Goal:** find an old request in two seconds instead of scrolling through 500.

**What we built**

- **History:** a search bar (method, URL, status code, "timeout"…) plus **All / Success / Errors** chips. The header shows "3 of 120 requests".
- **Collections:** a search bar that looks through saved requests in **every** collection (name, URL, method, collection name). Tap a result to open it in the Request tab.
- Several words must **all** match, in any order: `post users 422`.

| File                                                       | Job                                                                      |
| ---------------------------------------------------------- | ------------------------------------------------------------------------ |
| `src/features/search/search.ts`                            | Pure helpers: `searchWords`, `filterHistory`, `escapeLike`, `likeClause` |
| `src/hooks/useDebouncedValue.ts`                           | Wait until typing pauses                                                 |
| `collectionsRepo.searchSavedRequests`                      | The SQL search                                                           |
| `src/components/ui/SearchBar.tsx`                          | 🔍 input with a ✕ clear button                                           |
| `src/components/collections/SavedRequestSearchResults.tsx` | Results list                                                             |

---

### Idea 1 — Search in memory or in the database?

Two screens, **two different answers**, on purpose:

|                      | History                        | Collections                   |
| -------------------- | ------------------------------ | ----------------------------- |
| Data already loaded? | Yes, the whole list (max 500)  | No, only the collection names |
| Where we search      | **In memory** (`Array.filter`) | **In SQLite** (`LIKE`)        |
| Cost per keystroke   | Microseconds                   | One query, so we **debounce** |

Rule of thumb: **if the data is already in memory and small (hundreds or a few thousand items), filter in JS.** If it isn't loaded, or it's large, let the database do it (and add an index or full-text search when it gets big).

History's filtered list is **derived during render**, not stored in state:

```ts
const visible = filterHistory(entries, query, filter); // recomputed each render, nothing to sync
```

Storing `visible` in `useState` would mean keeping two copies in sync, which is a classic source of bugs. Derived data should be **calculated, not stored**.

### Idea 2 — Word-by-word matching

```ts
searchWords('  POST  users '); // → ['post', 'users']
matchesWords('POST https://api.dev/users 422', ['users', 'post']); // → true
```

Every word must appear somewhere, in any order. That's how most app search boxes behave, and it's more forgiving than matching the whole phrase.

### Idea 3 — SQL `LIKE`, and why it needs escaping

`LIKE` is SQL's simple pattern match. It's case-insensitive for English letters in SQLite.

| Pattern     | Means                              |
| ----------- | ---------------------------------- |
| `%`         | Any text (zero or more characters) |
| `_`         | Exactly one character              |
| `'%users%'` | Contains "users"                   |

The trap: a user searching for `user_id` gets `_` treated as a wildcard, so `userXid` matches too. And `50%` would match "50 anything". Fix: **escape** the special characters and tell SQLite which escape character we use:

```ts
escapeLike('user_id'); // → 'user\_id'
// SQL:  name LIKE ? ESCAPE '\'
```

We tested this on a real SQLite database: `user_id` finds only `user_id`, not `userXid`.

⚠ Escaping for LIKE is a **different** problem from SQL injection. The search text still goes in as a `?` parameter (4.1), never glued into the SQL string. Only the column names and `LIKE ? ESCAPE '\'` pieces are built in code.

### Idea 4 — `json_extract`: reading inside a JSON column

Saved requests are stored as one JSON text (`request_json`). SQLite can still read a field out of it:

```sql
SELECT r.*, c.name AS collection_name
FROM saved_requests r
JOIN collections c ON c.id = r.collection_id      -- to show and search the collection name
WHERE (r.name LIKE ? ESCAPE '\'
    OR json_extract(r.request_json, '$.url') LIKE ? ESCAPE '\'
    OR json_extract(r.request_json, '$.method') LIKE ? ESCAPE '\'
    OR c.name LIKE ? ESCAPE '\')
  AND (...same for the next word...)
ORDER BY r.created_at DESC
LIMIT 50
```

This is the trade-off from 5.1 (JSON column vs table) again. `json_extract` makes the JSON column searchable, but it can't use a normal index, so it reads every row. That's fine for hundreds of saved requests. For tens of thousands we'd add an extracted `url` column with an index, or SQLite **FTS5** (full-text search).

`LIMIT 50`: never load more than the screen can usefully show.

### Idea 5 — Debounce

Typing "users" fires 5 changes in about a second. Without a debounce that's 5 database queries, and 4 of them are wasted.

```ts
export function useDebouncedValue<T>(value: T, delayMs = 250): T {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delayMs);
    return () => clearTimeout(timer); // a new keystroke cancels the pending update
  }, [value, delayMs]);
  return debounced;
}
```

Analogy: a lift door. It waits until people **stop** walking in before it closes; each new person restarts the wait.

**Debounce vs throttle:**

- **Debounce** runs once, after the activity stops. Good for search.
- **Throttle** runs at most once per X ms during the activity. Good for scroll or resize handlers.

**Debounce vs React's `useDeferredValue`:** `useDeferredValue` delays a slow **render** so typing stays smooth, but it doesn't reduce how many async calls you make. For database or network calls, debounce is the right tool.

### Idea 6 — Race conditions in search

Search "us" (slow query), then "users" (fast query). If "us" finishes **last**, the screen would show results for the old text. The `active` flag in the effect cleanup prevents it:

```ts
useEffect(() => {
  let active = true;
  searchSavedRequests(db, debouncedQuery).then((m) => active && setResults(m));
  return () => {
    active = false;
  }; // this query is now outdated: ignore its result
}, [db, debouncedQuery]);
```

This is the same pattern as `useFocusData` (4.2). For fetch calls you'd also **abort** the old request with an AbortController (2.1).

### Idea 7 — Search bar outside the list

The `SearchBar` sits **above** the `FlashList`, not inside `ListHeaderComponent`. In the header it would scroll away, and it could lose focus when the list re-renders. We also set:

- `keyboardShouldPersistTaps="handled"`: the first tap on a result opens it, instead of only closing the keyboard.
- `keyboardDismissMode="on-drag"`: scrolling the results hides the keyboard.

### Idea 8 — Testing hooks with React Native Testing Library

We added `@testing-library/react-native`, the standard way to test RN components and hooks. `renderHook` runs a hook inside a tiny test component. Fake timers let us "fast-forward" the debounce:

```ts
const { result, rerender } = await renderHook(({ value }) => useDebouncedValue(value, 250), {
  initialProps: { value: 'u' },
});
await rerender({ value: 'use' });
await act(async () => jest.advanceTimersByTime(250));
expect(result.current).toBe('use');
```

In **v14** `renderHook`, `rerender` and `act` are **async** (React 19 renders concurrently), so we `await` them.

Tests now: **203** (+14).

### 🎤 Interview-ready

- **"How would you implement search in a list?"** For small, loaded data, filter in memory and derive it during render. For larger data, query the database with parameters plus LIMIT, debounce the input, and ignore stale responses. At scale, add an index or full-text search.
- **"Debounce vs throttle?"** Debounce waits for a pause, then runs once (search). Throttle runs at most every N ms (scroll).
- **"What's wrong with `LIKE '%' + input + '%'`?"** Two things. Injection, if the input is concatenated into the SQL, so use parameters. And wildcards: `%` and `_` in the input act as patterns, so escape them with `ESCAPE`.

### Self-check

<details>
<summary><b>1. Why does History filter in memory but Collections search in SQL?</b></summary>

History already has every entry loaded (max 500), so a JS filter is instant. Collections only loads collection names, so finding requests inside them needs a query.

</details>

<details>
<summary><b>2. Without <code>escapeLike</code>, what would searching for <code>user_id</code> also match?</b></summary>

Any text with `user` + any one character + `id`, like `userXid`, because `_` is a single-character wildcard in LIKE.

</details>

<details>
<summary><b>3. Why not keep the filtered History list in <code>useState</code>?</b></summary>

It's derived from `entries` + `query` + `filter`. Storing it would create a second copy that must be kept in sync by hand. Computing it during render is always correct.

</details>

<details>
<summary><b>4. You type "us", pause, then "users". What stops the "us" results from replacing the "users" results?</b></summary>

The effect cleanup sets `active = false` for the "us" query when the input changes, so its late result is ignored.

</details>

---

## 6.3 Checks (assertions) + E2E tests with Maestro

**Goal:** stop _reading_ every response to see if it's right. Write the rule once, and the app tells you ✅ or ❌ after every Send. Then, test the app itself on a real phone automatically.

**What we built**

- A **Checks** tab in the request editor, with one-tap presets: _Status is 200_, _Time < 1 s_, _JSON field exists_, _Body contains_.
- Five targets: **Status**, **Time (ms)**, **Header**, **Body**, **JSON path** (`data.items[0].id`).
- Operators per target: equals, not equals, contains, <, >, exists.
- The response shows **✓ 2/2** (green) or **✗ 1/2** (red), and a **Checks** tab with the reason for each failure ("got 404"). It **opens by itself when something fails**.
- `{{variables}}` work in checks too.
- **Maestro E2E tests** in `.maestro/`, run on the real phone over Wi-Fi with `npm run e2e`.

| File                                     | Job                                                    |
| ---------------------------------------- | ------------------------------------------------------ |
| `src/types/http.ts`                      | `Check` type, `createCheck`                            |
| `src/features/checks/runChecks.ts`       | Pure logic: JSON paths, comparing, describing, running |
| `src/components/request/ChecksPanel.tsx` | The editor                                             |
| `ResponseView.tsx`                       | Summary + Checks tab                                   |
| `.maestro/*.yaml`                        | End-to-end test flows                                  |

---

### Idea 1 — What an assertion is

An **assertion** is a statement that must be true, checked by a machine. You already know it from Jest: `expect(status).toBe(200)`. Postman calls them "Tests". We call them **Checks** because it's friendlier.

Anatomy of one check, with the same parts as any assertion library:

```
target      property          operator   expected
JSON        data.items[0].id  equals     7
  └─ what to look at ─┘       └─ how ─┘  └─ against what ─┘
```

Analogy: a checklist a pilot runs before take-off. You don't trust your eyes each time, you trust the list.

### Idea 2 — Data, not code (why no JavaScript scripts)

Postman lets you write JavaScript tests (`pm.expect(...)`). We chose **declarative rules** (data) instead:

|             | Scripts (Postman)                 | Rules (ours)            |
| ----------- | --------------------------------- | ----------------------- |
| Power       | Anything                          | The common 90%          |
| Safety      | Running user code needs a sandbox | Nothing to execute      |
| On a phone  | Typing code is painful            | Tap chips, type a value |
| Store/share | Code strings                      | Plain JSON              |

A check is just an object, `{ target, property, operator, expected }`, saved inside the request JSON like headers are. That's also why old saved requests needed no migration (`normalizeRequest` from 5.2 fills `checks: []`).

### Idea 3 — A tiny JSON path reader

`"data.items[0].id"` → split into steps `['data', 'items', '0', 'id']` → walk into the object one step at a time:

```ts
export function parsePath(path: string): string[] {
  const clean = path.trim().replace(/^\$\.?/, ''); // accept "$.data" too
  return [...clean.matchAll(/[^.[\]]+/g)].map((m) => m[0]);
}
```

- Each step uses `hasOwnProperty`, so `toString` or `constructor` are never "found" (same safety idea as variables in 5.1).
- An array's own `length` **is** allowed: `items.length > 0` means "the list isn't empty". A failing test showed us this, and we made it a documented feature instead of a surprise.
- `found: false` is different from `value: null`. `{"x": null}` → `x exists` ✅. Missing `x` → ❌.

### Idea 4 — Comparing values typed as text

Everything you type is a string ("200", "true", "7"). JSON values can be numbers, booleans, null, objects. Rule: **convert the actual value to text, then compare.**

```ts
asText(7) → "7"   asText(true) → "true"   asText(null) → "null"   asText({a:1}) → '{"a":1}'
```

- `<` / `>` convert both sides with `Number()`. If either isn't a number (`"fast"`), the check **fails** instead of guessing. `Number("")` is 0, so empty text is rejected explicitly.
- `contains` on an **array** means "has this item" (`tags contains b`); on text it means substring.
- Header names are compared **case-insensitively**, like HTTP itself.
- The JSON body is parsed **once** for all JSON checks, not once per check.

### Idea 5 — Results belong to the Send, not to the editor

Checks run in `handleSend` with a **snapshot** of the request taken when Send was tapped:

```ts
if (outcome && 'response' in outcome) {
  setCheckResults(runChecks(resolveChecks(request.checks, variables), outcome.response));
}
```

If results were computed live from the editor, editing a check after Send would silently change the verdict for a response that was judged with different rules. **A test result must describe exactly what was tested.**

UX detail: if anything failed, the response panel opens on the **Checks** tab. Bad news first.

### Idea 6 — E2E testing with Maestro (on a real phone)

| Test type                 | Checks                           | Speed           | Our example              |
| ------------------------- | -------------------------------- | --------------- | ------------------------ |
| **Unit** (Jest)           | One function                     | ms              | `runChecks`, `parseCurl` |
| **Hook/component** (RNTL) | A hook or component in isolation | ms              | `useDebouncedValue`      |
| **End-to-end** (Maestro)  | The whole app, like a user       | seconds–minutes | Send → History search    |

This is the **testing pyramid**: many fast unit tests at the bottom, a few slow E2E tests at the top that prove the pieces work together.

A Maestro flow is YAML. It finds elements by their **visible text or accessibility label**, never by screen coordinates:

```yaml
- tapOn: 'Request URL' # our accessibilityLabel
- inputText: 'https://jsonplaceholder.typicode.com/posts/1'
- tapOn: 'Send GET request'
- extendedWaitUntil:
    visible: '2 of 2 checks passed' # waits up to 20 s for the network
    timeout: 20000
```

**How it reaches the phone (no Android Studio):**

```
Maestro (PC) → adb over Wi-Fi (Wireless debugging) → helper app on the phone → taps & reads Expo Go
```

**Problems we hit, and the lessons:**

| Problem                                                                           | Lesson                                                                                                            |
| --------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------- |
| Pairing failed                                                                    | Wireless debugging uses **two ports** (pair vs connect). `adb mdns services` lists both                           |
| `INSTALL_FAILED_USER_RESTRICTED`, `INJECT_EVENTS`                                 | Xiaomi needs **Install via USB** + **USB debugging (Security settings)**. Phone vendors add their own locks       |
| 2nd run failed: keyboard hid the tab bar                                          | **Test isolation:** each flow starts with `stopApp` + `openLink`, never from the last flow's leftovers            |
| A result row couldn't be found                                                    | A real **accessibility bug**: the row needed `accessible` so it's read as one sentence. Fix the app, not the test |
| Run failed while the phone was in Settings                                        | E2E tests need the device to themselves. Flaky ≠ broken: read the failure screenshot first                        |
| Xiaomi asked "Install?" before every run                                          | `--no-reinstall-driver` (in `npm run e2e`) keeps Maestro's helper app installed                                   |
| Expo Go ignored the link and stayed on its Home screen                            | Shared start sub-flow: if "Development servers" is visible, tap our server, like a person would                   |
| Expo Go's "This is the developer menu → Continue" sheet, then the dev menu itself | Dismiss both in the sub-flow (`Continue`, then Back). Expo Go only, never in the real app                         |
| It passed once: done?                                                             | Run it **twice in a row**. One green run of a once-flaky test proves little                                       |

**Shared start (`.maestro/subflows/open-app.yaml`):** every flow begins with `runFlow: subflows/open-app.yaml`. One place handles all of Expo Go's start-up surprises, so each test stays short (the **DRY** idea, for tests). It lives in a subfolder so Maestro doesn't run it as a test by itself.

**Rule:** when a test fails, look at the screenshot and decide: is the **app** wrong, the **test** wrong, or the **environment** wrong? We had all three today.

### Idea 7 — Accessibility labels serve two users

`accessibilityLabel="Send GET request"` is read aloud by **TalkBack** for blind users, _and_ it's the stable handle tests use. Good accessibility makes apps more testable, and testing finds accessibility bugs (like the check row). On Android, a container's label is only exposed when the view is marked `accessible`, which also groups its children into one spoken item. Don't do that on a container with inputs inside, or those inputs become unreachable (that's why the editor card has no label).

Tests now: **228** unit/hook tests + **2** E2E flows.

### 🎤 Interview-ready

- **"What's an assertion?"** A machine-checked statement about a result: target, operator, expected value. A good failure message shows the actual value ("expected 200, got 404").
- **"Unit vs E2E tests?"** Unit tests are fast, isolated and many; they pinpoint bugs. E2E tests are slow, realistic and few; they prove the pieces work together. That's the pyramid.
- **"How do you keep E2E tests from being flaky?"** Start every test from a known state. Select by text or accessibility label, not coordinates. Wait for conditions instead of fixed sleeps. Read failure artifacts before changing anything.
- **"Why declarative rules instead of scripts?"** Safer (no code execution), easier on mobile, and serializable. They cover the common cases.

### Self-check

<details>
<summary><b>1. The body is <code>{"x": null}</code>. Do "JSON x exists" and "JSON y exists" pass?</b></summary>

`x exists` passes (the key is there, its value is null). `y exists` fails (the key is missing).

</details>

<details>
<summary><b>2. Why are check results computed in <code>handleSend</code> and stored, instead of computed from the editor during render?</b></summary>

So the verdict always matches the rules the response was actually judged with. Editing a check after Send must not rewrite the past result.

</details>

<details>
<summary><b>3. "Time &lt; fast": pass or fail, and why?</b></summary>

Fail. `Number("fast")` is NaN, and we never guess, so a non-number comparison fails.

</details>

<details>
<summary><b>4. Your E2E test fails with "Request is not visible". What do you do first?</b></summary>

Open the failure screenshot. Then decide if the app, the test, or the environment is at fault. For us: a leftover keyboard (test → `stopApp`), and once, the phone was showing Settings (environment).

</details>

---

# Phase 7 — Polish & Release

## 7.1 App identity: icon, splash, app ID, health check

**Goal:** make it look and behave like a real app before it goes to the Play Store.

**What we did**

- **App name** "Pocket API" (was "pocket-api") and a permanent **Android app ID** `com.agam00.pocketapi`.
- Our own **icon**: a white `< >` with an orange `/` on blue, drawn with code (no fonts or stock art).
- A matching **adaptive icon** (foreground + background colour + monochrome) and **splash screen**.
- Settings: replaced "coming in later phases" with an **About** section (version from `app.json` + GitHub link).
- `userInterfaceStyle: "light"`: the app only has a light theme so far, so don't let the system pretend otherwise.
- **expo-doctor**: fixed 12 outdated packages → 20/20 checks pass.
- A third Maestro flow: `settings-about.yaml`.

---

### Idea 1 — The app ID is forever

`android.package` (e.g. `com.agam00.pocketapi`) is how Google Play and Android identify the app. **It can never change after the first upload.** A new ID = a brand-new app with no reviews, no installs, no updates for existing users. It's written in reverse-domain style (`com.<you>.<app>`) so it's unique worldwide.

Related numbers in `app.json`:

| Key                       | Who sees it            | Rule                                      |
| ------------------------- | ---------------------- | ----------------------------------------- |
| `version` ("1.0.0")       | Users ("version name") | Any text; use semantic versioning         |
| `android.versionCode` (1) | Play Store only        | Integer, **must go up** with every upload |

### Idea 2 — App icons on Android: one icon, many shapes

Different phones crop icons into circles, squircles, teardrops… Android solves this with **adaptive icons**: two layers the system combines and masks.

| Layer                 | Our file / value                                   | Rule                                                                          |
| --------------------- | -------------------------------------------------- | ----------------------------------------------------------------------------- |
| Background            | `backgroundColor: "#208AEF"`                       | Fills the whole shape                                                         |
| Foreground            | `android-icon-foreground.png` (1024², transparent) | Keep the drawing inside the central **safe zone** (~66%), or it gets cut off  |
| Monochrome            | `android-icon-monochrome.png`                      | One colour only; Android 13+ tints it to match the wallpaper ("themed icons") |
| Legacy / iOS / stores | `icon.png` (1024², **no transparency**)            | Full square; the OS rounds the corners                                        |

We checked the result by rendering a **circle-cropped preview** before using it. The first draft had bulgy line ends (a drawing bug: diagonal lines came out thinner than asked) and an orange dot touching the `>`. Always look at a preview at real size.

### Idea 3 — Splash screen

The splash is shown **while the JavaScript loads**. It's configured with the `expo-splash-screen` **config plugin** in `app.json` (`image`, `imageWidth`, `backgroundColor`, optional `dark`). Important: **Expo Go can't show your real splash or icon.** You only see them in a real build (next step: EAS).

### Idea 4 — Config plugins and CNG

Plugins like `expo-splash-screen` don't run in the app. They run **at build time** and write the native Android/iOS files for you (Continuous Native Generation, 0.5). That's why we never edit `android/` by hand: change `app.json`, rebuild.

### Idea 5 — Read values instead of copying them

```ts
const APP_VERSION = Constants.expoConfig?.version ?? '?'; // from app.json
```

Hard-coding "1.0.0" in the screen would silently go stale at the next release. **One source of truth** (the same idea as the Send code being reused by cURL export).

### Idea 6 — expo-doctor and patch updates

`npx expo-doctor` checks the project for known problems. It found 12 packages a few **patch versions** behind (e.g. `58.0.30 → 58.0.34`): bug fixes inside the same SDK. `npx expo install --fix` updates them to the versions Expo tested together. Run doctor before every release build.

**Lesson learned the hard way:** we updated packages **while `npx expo start` was running**, and the app showed "Something went wrong". The code was fine (`expo export` worked); the dev server was stale. **After changing dependencies, restart the dev server with `npx expo start -c`** (clear cache).

### Idea 7 — E2E: two more environment lessons

- The phone **fell asleep** → black screenshot. Fix: Developer options → **Stay awake** + charger during test runs.
- A tap right after a fresh load did nothing → `retryTapIfNoChange: true` + `extendedWaitUntil` instead of an instant assert. **Wait for conditions; don't assume timing.**

### Self-check

<details>
<summary><b>1. You uploaded with <code>com.agam00.pocketapi</code>. Can you rename it to <code>com.agam.pocket</code> later?</b></summary>

No. A different package name is a different app on Google Play. You can change the display name freely, but not the ID.

</details>

<details>
<summary><b>2. Why must the adaptive icon's foreground stay inside the centre?</b></summary>

Launchers crop the icon into different shapes (circle, squircle…). Only the central safe zone is guaranteed to be visible.

</details>

<details>
<summary><b>3. You changed the splash colour but Expo Go still shows the old screen. Bug?</b></summary>

No. Expo Go can't show your splash or icon. They're baked in at build time by the config plugin, so you see them only in a real build.

</details>

<details>
<summary><b>4. After <code>npx expo install --fix</code> the app shows "Something went wrong". First thing to try?</b></summary>

Restart the dev server with a clean cache: `npx expo start -c`. If `npx expo export` succeeds, the code itself is fine.

</details>

---

# Phase 8 — v1.1 "Everyday comfort"

## 8.1 Copy as code (cURL, JS fetch, JS axios, Python)

**Goal:** a request that works in Pocket API should be **one tap** away from working in your code.

**What we built**

- The `</>` button (top right) opens **Copy as code**: pick **cURL**, **JS fetch**, **JS axios** or **Python (requests)**, see the code instantly, tap **Copy**.
- If the request uses `{{variables}}`: **Keep {{variables}}** (safe to share) or **Fill in values** (runnable, with a warning that secrets are included).

| File                                          | Job                                                                             |
| --------------------------------------------- | ------------------------------------------------------------------------------- |
| `src/features/codegen/prepareExport.ts`       | Step 1: the exact request Send would make (variables, auth, URL, headers, body) |
| `src/features/codegen/generators.ts`          | Step 2: print it as fetch / axios / Python                                      |
| `src/features/curl/toCurl.ts`                 | Now uses step 1 too (refactored)                                                |
| `src/components/request/CodeExportDialog.tsx` | The dialog                                                                      |

---

### Idea 1 — Two steps: prepare, then print

```
RequestConfig ──prepareExport──▶ PreparedRequest ──▶ toCurl / toFetch / toAxios / toPython
 (editor data)    (shared: vars,     { method, url,      (one small "printer" per language)
                   auth, URL, body)    headers, body, json }
```

Analogy: a translator first understands the sentence (one step for every language), then writes it in French, Hindi or Spanish. Compilers work the same way: a **front end** builds one middle representation, many **back ends** print it for different targets.

Why it matters:

- A bug fixed in `prepareExport` (e.g. auth headers) is fixed for **every** language at once.
- Adding a language later (Go, Java…) = one new small function, nothing else changes.

### Idea 2 — Refactoring with a safety net

We moved code out of `toCurl` into `prepareExport`. **Before** writing anything new, the 36 existing cURL tests had to pass again. They did, so the refactor changed nothing visible. That's what tests are for: **changing code without fear**.

### Idea 3 — Generating code safely: escaping

The URL, headers and body can contain `"`, `'`, `\`, new lines, `ä`… Gluing them into code text would break it (or worse, change what it does). Trick: **`JSON.stringify(text)` makes a string literal that is valid in both JavaScript and Python**:

```ts
JSON.stringify(`it's "7"`); // → "it's \"7\""   ✓ JS   ✓ Python
```

This is the same family of problem as SQL injection (4.1) and shell quoting (6.1): **data placed inside code must be escaped for that language.**

### Idea 4 — JSON vs Python literals (recursion)

JSON and Python dicts look almost the same, except `true/false/null` → `True/False/None`. `pythonLiteral` walks the value **recursively**: for an object it calls itself for each value, for an array for each item, building indentation as it goes. Recursion is the natural tool for nested data (same as a JSON tree viewer, F4).

### Idea 5 — Test that generated code really works

Comparing text only proves the text looks right. We went further:

- **JavaScript:** the tests **run** the generated code with a fake `fetch`/`axios` (`new Function(...)`) and check the exact call: URL, method, headers, body.
- **Python:** we ran the generated file with the **real Python** interpreter and a fake `requests` module that prints what it receives. Every value (False/None/True, quotes, `ä`, Basic auth) was correct.

Gotcha: Jest compiles `async` functions in **test files** into plain functions, so `Object.getPrototypeOf(async () => {}).constructor` didn't give an async function. Writing the async wrapper **inside the code string** avoided it.

### Idea 6 — UI details

- The code is **derived during render** from (language, request, toggle): switching languages is instant, nothing to sync.
- The request is **snapshotted once** when the dialog opens (`useState(getRequestSnapshot)`, with a function so it runs only on the first render).
- **Safe default:** variables stay as `{{name}}` unless you choose "Fill in values". Secrets never reach the clipboard by accident.
- Code doesn't wrap: a horizontal `ScrollView` inside a vertical one, like a code editor.

Tests now: **238** (+10) and **4** E2E flows (`.maestro/code-export.yaml`).

### Self-check

<details>
<summary><b>1. You fix a bug in how the Auth header is built for export. How many languages does it fix?</b></summary>

All of them: every generator gets its headers from the same `prepareExport`.

</details>

<details>
<summary><b>2. Why not build the code with <code>`"${url}"`</code>?</b></summary>

If the URL contains `"` or `\`, the generated code breaks or means something else. `JSON.stringify(url)` escapes it correctly for JS and Python.

</details>

<details>
<summary><b>3. What does Python need instead of JSON's <code>true</code>, <code>false</code>, <code>null</code>?</b></summary>

`True`, `False`, `None`.

</details>

---

## 8.2 Rename, duplicate and move saved requests (+ tests on a real database)

**Goal:** organise saved requests without deleting and re-creating them.

**What we built**

- Each saved request in a collection has a **⋮** button (and long press does the same) → menu: **Rename · Duplicate · Move to… · Delete**.
- **Duplicate** names copies smartly: `Login` → `Login (copy)` → `Login (copy 2)`…
- **Move to…** lists your other collections with their request counts.
- Repo tests now run against a **real SQLite database** inside Jest.

| File                                               | Job                                                                           |
| -------------------------------------------------- | ----------------------------------------------------------------------------- |
| `collectionsRepo.ts`                               | `renameSavedRequest`, `copyName`, `duplicateSavedRequest`, `moveSavedRequest` |
| `src/db/__fixtures__/testDb.ts`                    | Real in-memory SQLite for Jest (Node's `node:sqlite`)                         |
| `src/components/ui/ActionMenuDialog.tsx`           | Reusable menu dialog                                                          |
| `src/components/collections/MoveRequestDialog.tsx` | Pick a target collection                                                      |
| `src/app/collection/[id].tsx`                      | ⋮ button + the three dialogs                                                  |

---

### Idea 1 — UPDATE and INSERT … SELECT

```sql
-- rename / move: change columns of one row
UPDATE saved_requests SET name = ? WHERE id = ?;
UPDATE saved_requests SET collection_id = ? WHERE id = ?;

-- duplicate: copy a row INSIDE SQLite, no round trip of the JSON through JavaScript
INSERT INTO saved_requests (collection_id, name, request_json, created_at)
SELECT collection_id, ?, request_json, ? FROM saved_requests WHERE id = ?;
```

`INSERT … SELECT` = "insert the rows this SELECT returns". The big `request_json` never leaves the database.

### Idea 2 — The foreign key protects "move"

`collection_id` REFERENCES `collections(id)` (4.2). Moving a request to a collection that doesn't exist is **refused by SQLite itself** (`FOREIGN KEY constraint failed`), so a request can never end up in no collection. And `ON DELETE CASCADE` follows the request: after a move, deleting the **old** collection keeps it; deleting the **new** one removes it. Our tests check both.

### Idea 3 — Fake database vs real database in tests

|                                  | Fake (`jest.fn` records SQL) | Real (`node:sqlite` in memory)                      |
| -------------------------------- | ---------------------------- | --------------------------------------------------- |
| Proves                           | "We sent this SQL text"      | "The SQL **works**": results, constraints, cascades |
| Catches a typo in a column name? | ❌                           | ✅                                                  |
| Speed                            | Instant                      | Still milliseconds (in memory)                      |

Our repos only use 5 expo-sqlite methods (`execAsync`, `runAsync`, `getFirstAsync`, `getAllAsync`, `withTransactionAsync`), so a ~40-line **adapter** makes Node's SQLite look like expo-sqlite. The repo code runs **unchanged**, and the test runs the **real migrations** first. This is the **adapter pattern**: make one interface look like another.

Why only declare a few types for `node:sqlite` (in `node-sqlite.d.ts`) instead of installing all of `@types/node`? Because app code runs on a phone: with Node's types loaded, `Buffer` or `fs` would type-check in app code and then crash on the device.

### Idea 4 — Pure helper for the tricky part

`copyName` is a pure function with a regex: `^(.*) \(copy(?: (\d+))?\)$` captures the base name and an optional number. Edge cases are tested: copies of copies, `(copy 9)` → `(copy 10)`, and names at the 60-character limit (the base is shortened, the suffix is kept).

### Idea 5 — UI patterns

- **Discoverable actions:** long press is invisible, so we also show a **⋮** button. Both open the same menu.
- **Android's Alert has at most 3 buttons**, so a 4-action menu needs its own `ActionMenuDialog` (reusable later).
- **One dialog state:** `{ mode: 'menu' | 'rename' | 'move', saved }`. Only one dialog can be open, and the menu hands over to the next dialog by changing `mode`.
- **Refresh without flicker:** after an action we reload the list with `setData(await fetchCollection())` instead of `reload()`, which would show the spinner again.

### Idea 6 — E2E: unique data and clean-up

The Maestro flow (`.maestro/request-actions.yaml`) creates collections named with a **random number** (`evalScript: ${output.run = ...}`) so leftovers from earlier runs can never match, and it **deletes them at the end**. Tests should leave the app as they found it.

**Environment lesson #N:** a floating video-call window covered the save button, so the test tapped the call. E2E tests need the screen to themselves.

**Two more lessons from the real runs:**

- **Pre-filled fields:** the "New collection name" field starts with "My requests", and the test typed _after_ it ("My requestsSource 153950"). Fix: `eraseText` before `inputText`. Always clear a field before typing in a test.
- **Clean-up must survive failures:** that failed run stopped before its clean-up steps and left two junk collections on the phone. Fix: Maestro's `onFlowComplete` hook runs a clean-up sub-flow (`subflows/delete-test-collections.yaml`) **whether the test passed or failed**, and each step only runs if its collection exists. Same idea as `finally` in code or `afterEach` in Jest.

Tests now: **251** (+13, all repo tests on a real database).

### Self-check

<details>
<summary><b>1. Why use <code>INSERT … SELECT</code> to duplicate instead of reading the row in JS and inserting it?</b></summary>

One statement inside SQLite: the (possibly large) request JSON never travels to JavaScript and back, and there's no gap between the read and the write.

</details>

<details>
<summary><b>2. What stops "move to collection 999" when it doesn't exist?</b></summary>

The foreign key on `collection_id`: SQLite rejects the UPDATE with "FOREIGN KEY constraint failed" (foreign keys are ON in `migrateDb`).

</details>

<details>
<summary><b>3. A fake database test passes, but the app crashes with "no such column". How?</b></summary>

The fake only records SQL text; it never runs it. A real (in-memory) database would have failed the test.

</details>

---

## 8.3 Update a saved request in place

**Goal:** open "Login" from a collection, change it, tap 🔖 → **update "Login"**, instead of creating a second "Login".

**What we built**

- A banner above the URL: **📁 Work › Login**, plus **• edited** once you change anything, and ✕ to detach (keep editing as a new request).
- 🔖 on an opened saved request offers **Update "Login"** first, then **Save as new** (pre-named "Login (copy)", same collection pre-selected).
- After any save, the editor is linked to that saved request, so the next 🔖 can Update it.
- If the saved request was deleted meanwhile, Update explains it and falls back to Save as new.

| File                        | Job                                                                                        |
| --------------------------- | ------------------------------------------------------------------------------------------ |
| `src/store/requestStore.ts` | `source` (where it came from), `requestKey`, `selectIsEdited`, `markSaved`, `forgetSource` |
| `collectionsRepo.ts`        | `updateSavedRequest` (returns false if the row is gone)                                    |
| `RequestSourceBanner.tsx`   | The 📁 … › … • edited ✕ line                                                               |
| `SaveRequestDialog.tsx`     | Update / Save as new                                                                       |

---

### Idea 1 — Remember the origin

When a request is opened **from a collection**, the store keeps a small note:

```ts
source: { savedRequestId: 7, name: 'Login', collectionId: 2, collectionName: 'Work', savedJson: '...' }
```

Everything else that loads a request (History, cURL paste, New request) passes **no** origin, so the note is cleared automatically:

```ts
loadRequest: (request, origin) =>
  set({ ...normalized, source: origin ? { ...origin, savedJson: requestKey(normalized) } : null }),
```

Design choice: the origin is an **optional parameter of the same action**, not a separate "setSource" call. Callers can't forget to clear it, because not passing it _is_ clearing it.

### Idea 2 — Dirty state ("edited")

"Edited" = the request now is different from the version that was saved. We keep the saved version as **text** (`savedJson`) and compare:

```ts
export function selectIsEdited(state: RequestState): boolean {
  return state.source !== null && requestKey(state) !== state.source.savedJson;
}
```

- `requestKey` turns only the **saved fields** into JSON (not the actions, not `source`).
- Change the URL back to what it was → **not edited** again. Comparing values beats a simple "touched" flag.
- It's a **selector returning a boolean**: the banner re-renders only when edited flips true ↔ false, not on every keystroke (same idea as the tab counts in 3.1).
- After saving, `markSaved` stores the current version as the new `savedJson`.

Analogy: the "unsaved changes" dot on a document tab in VS Code.

### Idea 3 — UPDATE … WHERE id, and "it's gone"

```sql
UPDATE saved_requests SET request_json = ? WHERE id = ?
```

`runAsync` returns `changes` = how many rows were touched. **0 means the row doesn't exist any more** (deleted in another screen). Instead of silently doing nothing, we tell the user and offer Save as new. Always handle the "the thing I'm editing disappeared" case.

### Idea 4 — A new feature changed an old test

After the first save in the rename/move test, the editor is now linked to that request, so the save dialog says **"Save as new"** instead of "Save". The E2E suite caught this immediately. Running the **whole** suite after a feature isn't optional: features interact.

### Idea 5 — E2E lesson: don't edit long text in tests

`tapOn` the URL field puts the cursor **where the tap lands** (often the middle), and `eraseText` deletes backwards from there, so the result was `…/users/2pi…`. Fix: make the change with something unambiguous (tap **PUT**) and assert on that. Prefer taps over typing when the test is about something else.

Tests now: **257** (+6) and **6** E2E flows (`.maestro/update-in-place.yaml`).

### Self-check

<details>
<summary><b>1. You open "Login", change the URL, then change it back. Is it "edited"?</b></summary>

No. Edited compares the current request with the saved version (`savedJson`), not "was anything touched".

</details>

<details>
<summary><b>2. You open "Login" from a collection, then tap a History item. What happens to the banner?</b></summary>

It disappears. History calls `loadRequest(request)` with no origin, which sets `source` to null.

</details>

<details>
<summary><b>3. How does the app know an Update failed because the request was deleted?</b></summary>

The UPDATE reports `changes = 0`: no row matched the id.

</details>

---

## 8.4 Dark mode

**Goal:** the app follows the phone's light/dark setting, with a manual override.

**What we built**

- **Settings → Appearance: System · Light · Dark** (remembered, like the timeout).
- A dark palette for every screen, header, tab bar, dialog, input and keyboard (iOS).
- Status bar icons and the window background switch too (no white flash).
- `app.json`: `"userInterfaceStyle": "automatic"`, so the phone tells the app its theme (Android needs `expo-system-ui`, already installed).

| File                         | Job                                                                   |
| ---------------------------- | --------------------------------------------------------------------- |
| `src/theme/tokens.ts`        | `Colors` type + `lightColors` + `darkColors` (same names)             |
| `src/theme/useTheme.ts`      | `useTheme()` (which palette) + `makeStyles()` (themed, cached styles) |
| `src/store/settingsStore.ts` | `themePreference` (persisted)                                         |
| `src/app/_layout.tsx`        | Navigation theme, status bar, window background                       |
| 31 component/screen files    | `StyleSheet.create` → `makeStyles`                                    |

---

### Idea 1 — Why the old styles couldn't switch

```ts
const styles = StyleSheet.create({ title: { color: colors.text } }); // module level
```

This line runs **once, when the file is first imported**. The color is copied into the style object and frozen there. Changing a theme later can't reach it. So styles must be created **from the current theme**, which means from a hook.

### Idea 2 — `makeStyles`: themed styles as a hook

```ts
const useStyles = makeStyles((colors) => ({ title: { color: colors.text } }));

function Title() {
  const styles = useStyles(); // the right styles for the current theme
  ...
}
```

Inside, `makeStyles` keeps a small **cache: one style object per palette**. So:

- Switching theme = pick the other cached object (cheap).
- Every render gets the **same object** for the same theme, so children receiving `styles.x` don't see a "new" prop each time (no needless re-renders). We test this (`toBe` = same object).

Typing detail: inside a function, TypeScript widens `'row'` to `string`, which style types reject. `StyleSheet.create` avoids it with `S & StyleSheetInput`; we copied the trick. (React Native 0.88 doesn't export its style type by name, so we take it from `Parameters<typeof StyleSheet.create>[0]`.)

### Idea 3 — Where the theme comes from

```ts
const system = useColorScheme(); // what the phone says
const preference = useSettingsStore((s) => s.themePreference); // 'system' | 'light' | 'dark'
const scheme = preference === 'system' ? (system === 'dark' ? 'dark' : 'light') : preference;
```

No React Context needed: the phone setting comes from a React Native hook, the preference from Zustand. Both re-render subscribers when they change.

### Idea 4 — A dark palette is not "inverted colors"

|                            | Light      | Dark                                 | Why                                                        |
| -------------------------- | ---------- | ------------------------------------ | ---------------------------------------------------------- |
| Background                 | white      | very dark grey `#0C111D`             | Pure black is harsh and smears on some screens             |
| Text                       | near-black | off-white `#F5F5F6`                  | Pure white on dark is too bright                           |
| Accents (primary, danger…) | normal     | a bit **lighter**                    | Saturated dark colors are hard to read on dark backgrounds |
| Surfaces (cards, chips)    | light grey | slightly lighter than the background | Layers are shown by lightness, not shadows                 |

### Idea 5 — Everything outside our screens

- **Navigation:** headers, tab bar and screen backgrounds come from React Navigation's **theme**. We build it from our palette in the root layout (`ThemeProvider` from expo-router).
- **Status bar:** dark icons on a light app, light icons on a dark app (`expo-status-bar`).
- **Window background:** `expo-system-ui` sets the color _behind_ the app, otherwise screen transitions flash white.
- **Keyboard (iOS):** `keyboardAppearance={scheme}` on inputs.

### Idea 6 — Big refactor, safely

31 files changed the same way. Instead of editing by hand:

1. A **script** did the mechanical change (and reported anything unusual instead of guessing).
2. We **removed the old `colors` export**, so any place the script missed became a **TypeScript error**. The compiler listed every leftover for us (Chip's default parameter, `statusColor`).
3. **Lint** caught hook rules and a missing effect dependency (the header buttons must re-render when the theme changes).
4. Tests + the full E2E suite on the phone checked nothing else broke.

Lesson: for large refactors, make the old way **impossible to compile**, then let the tools find every place.

### Idea 7 — Testing something you can only _see_

Maestro can't assert colors. The `dark-mode.yaml` flow switches themes and **takes screenshots of every main screen** for a human (or Claude) to review. That's visual verification. Its `onFlowComplete` puts the setting back to System.

**Safety lesson (a real one):** during a full run the phone was picked up and another app was opened. The clean-up step then tapped a "Collections" button **inside that other app**. Fix: the clean-up sub-flow now has a **guard**: it only acts when text that only Pocket API shows is on screen (e.g. "Search saved requests"); otherwise it does nothing. Rule: **automation must check where it is before it acts**, and do nothing when unsure.

Tests now: **263** (+6 theme tests) and **7** E2E flows.

### Self-check

<details>
<summary><b>1. Why can't <code>StyleSheet.create</code> at the top of a file follow the theme?</b></summary>

It runs once when the module loads, copying the color values into the style object. Later theme changes can't update it.

</details>

<details>
<summary><b>2. Why does <code>makeStyles</code> cache one object per palette?</b></summary>

So switching is cheap and each render gets the same style object for the same theme, avoiding needless re-renders of children.

</details>

<details>
<summary><b>3. You removed the old <code>colors</code> export. Why is that a good refactoring move?</b></summary>

Every forgotten usage becomes a compile error, so TypeScript finds all the places to fix, nothing slips through silently.

</details>

---

# Phase 9 — v1.6 "Phone-native & speed"

## 9.1 Request templates + auto-clean old history

**What we built**

- **Templates (F25):** while the URL is empty, the Request screen shows **"Start from a template"**: GET JSON · Query params · POST JSON · Bearer token · Form login · GraphQL. One tap fills a complete, **working** request (free public test APIs) **with its own Checks**.
- **Auto-clean (F33):** Settings → **Keep history: Forever · 90 days · 30 days · 7 days**. Older entries are deleted when the app starts and when you change the setting.

| File                                          | Job                                         |
| --------------------------------------------- | ------------------------------------------- |
| `src/features/templates/templates.ts`         | The template list (`build()` functions)     |
| `src/components/request/TemplatePicker.tsx`   | Chips, only while the URL is empty          |
| `historyRepo.ts`                              | `retentionCutoff`, `deleteHistoryOlderThan` |
| `src/components/history/HistoryAutoClean.tsx` | Runs the clean-up (renders nothing)         |
| `settingsStore.ts`                            | `historyRetentionDays` (persisted)          |

---

### Idea 1 — Templates are functions, not objects

```ts
build: () => ({ ...EMPTY_REQUEST, method: 'POST', formFields: [row('username', 'demo')] });
```

Each use calls `build()` and gets **fresh row ids**. If templates were plain objects, two requests made from the same template would **share the same rows** (same ids, same object), and editing one could affect the other. A test checks the ids differ each time.

### Idea 2 — "Data-driven" UI

The picker doesn't know any template: it just maps over `REQUEST_TEMPLATES`. Adding a template = adding one object to the list, with no UI change. Same idea as `CODE_LANGUAGES` (8.1) and `PRESETS` (6.3).

### Idea 3 — Show helpers only when they help

`TemplatePicker` returns `null` once the URL has text. The selector returns a **boolean** (`url.trim() === ''`), so the picker re-renders only when that flips, not on every keystroke.

### Idea 4 — Verify templates against the REAL APIs

Unit tests proved each template builds a valid request. Then we **exported every template as curl** (our own 6.1 feature) and ran it for real, evaluating its checks: **6/6 passed live** (including GraphQL → "India"). Jest can't do this (its `fetch` is a fake), so a small script outside Jest did it. Tests that only check the _shape_ can't tell you an external API changed; a live smoke check can.

### Idea 5 — Deleting by date in SQL

```sql
DELETE FROM history WHERE created_at < ?   -- ? = now − days × 24h, in milliseconds
```

- `created_at` already has an **index** (4.1), so this is fast even with many rows.
- The cutoff is a **pure function** (`retentionCutoff(days, now)`) and tests pass a fixed `now`, so they never depend on the real clock (a classic source of flaky tests).
- It's **idempotent**: running it twice deletes nothing the second time. Safe to run on every app start.

### Idea 6 — A component that does work and renders nothing

`HistoryAutoClean` (like `ActiveEnvironmentLoader`, 5.1) lives in the root layout and runs an effect when the setting changes. It's a clean place for "background-ish" app logic that needs hooks (database context, store).

### E2E lesson: check the phone before taking it over

The phone had YouTube open when the flow started, and `launchApp` switched to Pocket API: the test **interrupted the user**. Rule: before running tests on a personal device, check what's in front (`dumpsys activity activities | grep topResumedActivity`) and **ask** if it isn't the app under test.

Tests now: **276** (+13) and **8** E2E flows (`templates-and-autoclean.yaml`).

### Self-check

<details>
<summary><b>1. Why is each template a <code>build()</code> function?</b></summary>

So every use gets new row objects with new ids; requests made from the same template never share rows.

</details>

<details>
<summary><b>2. Why does the auto-clean test pass a fixed <code>now</code>?</b></summary>

So the result never depends on when the test runs. Real clocks make date tests flaky.

</details>

---

## 9.2 Bulk edit (headers, params, form fields, variables)

**What we built**

Every key-value list has a **Bulk edit** switch (top right). Bulk mode is one text box:

```
Accept: application/json
Authorization: Bearer {{token}}
# X-Debug: 1          ← "#" (or "//") = a disabled row
```

Switch back with **Key-value edit**. Not offered for **secrets** (the text box would show them in plain view).

| File                              | Job                               |
| --------------------------------- | --------------------------------- |
| `src/features/typing/bulkEdit.ts` | `rowsToText`, `textToRows` (pure) |
| `KeyValueEditor.tsx`              | The mode switch + text box        |

---

### Idea 1 — Two views of the same data

Rows and text are **two representations of one list**. Converting between them is two pure functions, and the most important test is the **round trip**:

```ts
textToRows(rowsToText(rows), rows); // must equal rows
```

Same pattern as cURL import/export (6.1): if A → B → A gives A back, both directions are right.

### Idea 2 — Parsing rules (and their edge cases)

- Split at the **first** `:` so values can contain colons: `Authorization: Bearer a:b`, `Referer: https://x.dev`.
- No `:`? Use `=` instead (`page=2`), handy when pasting query params.
- `#` or `//` at the start = disabled row. Blank lines are skipped. `\r\n` (Windows) works too.
- **Row ids are reused by position**, so React keeps the same row components when you switch back (no flicker, no lost focus).

### Idea 3 — Keep the text while typing

While you type, the text box keeps **its own text** in local state; it is **not** rebuilt from the rows on every keystroke. If it were, typing a blank line (which the parser drops) would make it vanish instantly and the cursor would jump. The rows are updated on every change, the text only when you enter bulk mode. Rule: **don't round-trip the field the user is typing in.**

### Idea 4 — Security wins over convenience

`secureValues` editors (environment **Secrets**) don't show the bulk switch at all: a plain text box would reveal every secret at once. A small decision, but it's the kind interviewers ask about: "where did you choose security over convenience?"

### E2E check

`bulk-edit.yaml` types two lines (one disabled), switches back (Headers (1)), sends to **httpbin.org/headers**, which **echoes** the headers it received, and asserts that only the enabled one arrived. Echo endpoints are great for testing what a client really sends.

Tests now: **286** (+10) and **9** E2E flows.

---

## 9.3 Search inside a response

**What we built**

The response **Body** tab has a **"Search in body"** box. While you search, the body shows **only the matching lines** (like `grep`), with **line numbers**, the matches **highlighted**, and a counter: "10 matches in 10 lines". Clear it (✕) and the full body is back.

| File                                | Job                                                        |
| ----------------------------------- | ---------------------------------------------------------- |
| `src/features/search/searchText.ts` | `searchText` (lines + segments), `escapeRegExp`            |
| `ResponseView.tsx`                  | `BodyWithSearch`: search box + filtered, highlighted lines |
| `tokens.ts`                         | New `highlight` color (light + dark)                       |

---

### Idea 1 — Pick the design that fits the screen

"Highlight everything and scroll to each match" is fiddly on a phone (measuring where a word sits inside one huge `<Text>`, scrolling the parent screen…). **Showing only the matching lines** is simpler to build, faster for big responses, and easier to read on a small screen. A good design decision is often the one that removes the hard part.

### Idea 2 — Lines and segments

```
"  "email": "leanne@x.dev","  →  [ { "  \"", false }, { "email", true }, { "\": \"leanne@x.dev\",", false } ]
```

Each matching line becomes a list of **segments** (text + is-it-a-match). The UI renders them as nested `<Text>`: highlighted segments get a background color. Splitting is pure logic, tested without any UI.

### Idea 3 — Search plain text safely with a RegExp

- The query is **text, not a pattern**: `a.b(` must find exactly `a.b(`. `escapeRegExp` puts a `\` before every special character first (the same "escape data before putting it in code" lesson as SQL, shell quotes, and code generation).
- **Case-insensitive with the `i` flag**, not by comparing `toLowerCase()` copies: lower-casing can change a string's **length** (`"İ".toLowerCase()` is 2 characters), which would put highlights in the wrong place. A test covers it.

### Idea 4 — Count everything, show a little

At most **200 lines** are rendered (React Native gets slow with thousands of `<Text>` elements), but the counter still counts **all** matches and says "(showing the first 200)". Be honest in the UI about what was cut.

### Idea 5 — Derived, not stored

The results are computed during render from `body` + `query`. Searching 50 KB with a RegExp takes far less than a millisecond, so there's no need for state, effects or a debounce here (unlike the database search in 6.2).

Tests now: **294** (+8) and **10** E2E flows (`response-search.yaml`).

---

## 9.4 Pretty XML/HTML + hex view for binary responses

**What we built**

- **XML / HTML responses are indented** like JSON: one tag per line, nested tags 2 spaces deeper, short `<tag>text</tag>` on one line. Comments, CDATA, `<?xml ?>` and `<!DOCTYPE>` are kept whole; `<script>`/`<style>` contents are left untouched.
- **Binary responses** (images, PDFs, zips) show **"Looks like a PNG image"** (from the file's magic bytes) and a **hex dump** of the first 512 bytes.

| File                                  | Job                                     |
| ------------------------------------- | --------------------------------------- |
| `src/features/format/formatMarkup.ts` | `tokenizeMarkup` + `formatMarkup`       |
| `src/features/format/hexDump.ts`      | `hexDump`, `detectFileType`             |
| `sendRequest.ts`                      | Keeps `binaryPreview` (first 512 bytes) |
| `ResponseView.tsx`                    | Formats XML/HTML; `BinaryBody`          |

---

### Idea 1 — Tokenizer + printer, again

Same two-step shape as the cURL parser (6.1):

```
"<a><b>1</b></a>"  →  tokenize →  [open a] [open b] [text 1] [close b] [close a]
                   →  print    →  <a>\n  <b>1</b>\n</a>
```

The **tokenizer** knows where things start and end; the **printer** only tracks depth (+1 on open, −1 on close). The tricky parts all live in the tokenizer:

| Case                                    | Why it's tricky              | How                                               |
| --------------------------------------- | ---------------------------- | ------------------------------------------------- |
| `<!-- a > b -->`, `<![CDATA[ 1 > 0 ]]>` | Contain `>`                  | Read until their own end marker (`-->`, `]]>`)    |
| `<br>`, `<img>`, `<meta>`               | HTML "void" tags never close | A set of known void tags = self-closing           |
| `<script>if (a < b)…</script>`          | Code contains `<`            | Everything up to `</script>` is raw text          |
| Broken markup                           | Real servers send it         | Never throw: unknown bits are printed as they are |

Plus the **idempotence** test: formatting already-formatted XML must not change it.

### Idea 2 — Magic bytes

Most file formats start with a fixed **signature**:

| Bytes (hex)                 | As text     | Format                        |
| --------------------------- | ----------- | ----------------------------- |
| `89 50 4E 47 0D 0A 1A 0A`   | `.PNG....`  | PNG                           |
| `FF D8 FF`                  |             | JPEG                          |
| `25 50 44 46`               | `%PDF`      | PDF                           |
| `50 4B 03 04`               | `PK..`      | ZIP (also .docx, .xlsx, .apk) |
| `52 49 46 46 … 57 45 42 50` | `RIFF…WEBP` | WebP                          |

The `Content-Type` header _says_ what the server claims; the magic bytes say what the file **really** is. Security tools and file uploaders check exactly this.

### Idea 3 — A hex dump

```
00000000  89 50 4e 47 0d 0a 1a 0a  .PNG....
offset    8 bytes in hex           printable characters (others as ".")
```

8 bytes per line fits a phone (desktop tools use 16). Each byte is 2 hex digits (`padStart(2, '0')`).

### Idea 4 — Keep only what you show

`sendRequest` stores just the **first 512 bytes** of a binary body (`buffer.slice(0, 512)`), not the whole file: a 20 MB image shouldn't sit in memory just to show 64 lines of hex. And huge XML (> 300 KB) is shown raw instead of formatted, so the screen never freezes.

### Verified on real data

- Real pages from httpbin and example.com formatted cleanly (one bug found and fixed: `<head>` with only blank space inside printed on two lines).
- On the phone: httpbin's XML slideshow indented; httpbin's PNG → "Looks like a PNG image." with `.PNG` and `IHDR` visible in the dump.

Tests now: **314** (+20) and **11** E2E flows (`xml-and-binary.yaml`).

---

## 9.5 Backup, restore and environment sharing

**What we built**

- **Settings → Backup → Back up to a file:** all collections (with their saved requests) and environments, as one JSON file, through Android's **share sheet** (Drive, Gmail, WhatsApp, Files…).
- **Settings → Backup → Import from a file:** pick a file → it's **checked** → "This adds 1 collection (1 request) and 1 environment. Nothing you have now is deleted" → Import.
- **Environment screen → Share:** one environment, same file format (so Import reads it too).
- **Secrets are never included.** They stay encrypted on the phone.

| File                                      | Job                                                         |
| ----------------------------------------- | ----------------------------------------------------------- |
| `src/features/backup/backupFormat.ts`     | File format, `createBackup`, strict `parseBackup`           |
| `src/features/backup/backupRepo.ts`       | `exportAll`, `importBackup` (one transaction), `uniqueName` |
| `src/features/backup/backupFile.ts`       | Share sheet + file picker (phone-only code)                 |
| `src/components/backup/BackupSection.tsx` | The Settings section                                        |

New libraries: `expo-sharing`, `expo-document-picker` (+ `expo-file-system`, already there). After installing them: **restart the dev server** (`npx expo start -c`).

---

### Idea 1 — A versioned file format

```json
{ "app": "pocket-api", "version": 1, "exportedAt": "…", "collections": [...], "environments": [...] }
```

- `app` = "is this even our file?"
- `version` = what shape the data has. A file from a **newer** version is refused with "update the app first"; **older** files must keep importing forever. It's the same idea as database migrations (4.1), for files.

### Idea 2 — An imported file is untrusted input

It may be hand-edited, broken, or from another app. So `parseBackup` never passes data straight to the database:

- Every field is checked and **rebuilt**: unknown method → request dropped; unknown body type / auth type / check operator → safe default; non-string values → empty strings.
- Rows get **new ids** (ids from a file could clash with yours).
- Unknown extra fields are ignored.

Same rule as SQL injection and shell quoting, at a bigger scale: **validate everything that comes from outside.** A test feeds it deliberately broken data.

### Idea 3 — Import adds, never overwrites; all or nothing

- Name clash → `"Dev (imported)"`, `"Dev (imported 2)"`… Nothing of yours is replaced or deleted.
- Everything happens in **one transaction**: if anything fails halfway, **nothing** is imported (no half-imported mess). A test forces a failure and checks the collection created before it was rolled back.
- The user sees **what will be added before** it's added.

### Idea 4 — Local date vs UTC

The first backup file was named `…-2026-12-07.json` on the 8th: `toISOString()` is **UTC**, and at 4:58 am in India it's still the previous day in UTC. File names (and anything a human reads) should use the **local** date (`getFullYear()`, `getMonth()`, `getDate()`). A test checks 1:30 am local time.

### Idea 5 — Expo Go is a sandbox (a real-device bug)

On the phone, import failed with **"Missing READ permission for accessing the file"**:

1. The picker copies the chosen file to `host.exp.exponent/cache/…`, **Expo Go's** cache.
2. Our project runs **inside** Expo Go and may only read **its own** sandbox folders, so both file-system readers refused it.
3. Without the copy (`content://` URI), Expo Go didn't come back to the project after picking.
4. **Fix:** keep the copy, and read it with a **list of readers** (File API → legacy API → `fetch`), using the first that works and reporting every failure otherwise. `fetch` goes through networking, not the file-system sandbox check, and it worked.

In a real installed app the cache folder is the app's own, so the first reader works there. Lessons: **test on a real device** (Jest could never find this), and **when something fails, collect every reason** before guessing.

### Idea 6 — Testing system screens

The share sheet and file picker are Android's own screens, different on every brand. We first ran an **exploratory** flow that only took screenshots, then scripted the real test. The picker's side menu was flaky to tap; its **search** (type the file name) was reliable. The test's input file is put on the phone with `adb push` before the run (documented at the top of `backup-restore.yaml`), and the clean-up removes whatever the import added, even on failure.

Tests now: **326** (+12) and **12** E2E flows (`backup-restore.yaml`).

---

## 9.6 Hide secrets from screenshots

**What we built**

- The **environment screen** (the only screen that shows Secrets) now **blocks screenshots and screen recording**. A screenshot of it comes out **black**, and it's also hidden in the "recent apps" preview.
- **Settings → Protect secrets from screenshots → On / Off.** On by default (the safe choice). Off is for when you really want to screenshot your variables.

| File                             | Job                                                    |
| -------------------------------- | ------------------------------------------------------ |
| `src/hooks/useProtectSecrets.ts` | Blocks capture while the screen is focused             |
| `src/store/settingsStore.ts`     | New saved setting `protectSecrets` (default `true`)    |
| `src/app/environments/[id].tsx`  | Calls `useProtectSecrets()`: one line                  |
| `src/app/(tabs)/settings.tsx`    | The On / Off switch                                    |
| `.maestro/protect-secrets.yaml`  | Phone test: one screenshot with it on, one with it off |

New library: `expo-screen-capture`. After installing it: **restart the dev server** (`npx expo start -c`).

### Idea 1 — Protect only the screen that needs it

Blocking screenshots in the **whole** app would annoy people: they couldn't screenshot a response to send a teammate. So only the screen with secrets is protected. That's the same rule as the masked secret fields and the backups without secrets: **protect the sensitive part, leave the rest easy to use.**

On Android this sets the window flag `FLAG_SECURE`. The system then refuses to capture the screen: screenshots, screen recordings and the recent-apps preview all come out black.

### Idea 2 — "Focused", not "mounted": `useFocusEffect`

In a stack navigator, the screen **below** the top one stays **mounted** (it still exists, just hidden). With `useEffect`, protection would switch on when you open the environment screen, but if that screen ever stayed mounted underneath another one, protection would stay on where it shouldn't.

`useFocusEffect` runs when the screen **comes into view** and cleans up when it **leaves view**:

```ts
useFocusEffect(
  useCallback(() => {
    if (!enabled) return;
    preventScreenCaptureAsync(SECRETS_CAPTURE_KEY); // screen is visible → block
    return () => allowScreenCaptureAsync(SECRETS_CAPTURE_KEY); // screen left → allow again
  }, [enabled]),
);
```

The `useCallback` matters: `useFocusEffect` re-runs the effect whenever the function changes. With `[enabled]` it re-runs only when the setting changes (turn it off while the screen is open → the clean-up runs → capture is allowed at once).

### Idea 3 — A key so two screens don't fight

`preventScreenCaptureAsync(key)` / `allowScreenCaptureAsync(key)` take a **key**. Capture stays blocked while **any** key is still active. If another screen blocks capture later, leaving our screen won't accidentally unblock theirs. We use our own key, `'pocket-api-secrets'`.

### Idea 4 — Faking things the test can't have

A Jest test has no phone (no native screen-capture module) and no navigator (no "focus"). So the test fakes both:

- `expo-screen-capture` → `jest.fn()`s, so we can check **what was called, with which key**.
- `useFocusEffect` → a plain `useEffect` (focus = mount, blur = unmount).

`jest.mock` factories run **before** the imports, so React must be loaded **inside** the factory with `jest.requireActual('react')`. (Using the imported `useEffect` there fails: "out of scope".)

5 tests: on by default · blocks with our key · allows again on leave · does nothing when off · reacts when the setting changes.

### Idea 5 — Testing something that's "invisible"

The plan was to save two screenshots: one black (protected), one normal (unprotected). The real phone run taught us something:

- With protection **on**, Maestro's `takeScreenshot` didn't save a black image. It **failed**: `Screenshot returned null`. Android refuses to hand the picture over at all. That failure is proof it works, but a test can't treat a failing step as a pass.
- So the protected half is checked from the PC, while the flow waits on that screen:
  - `adb shell "dumpsys window windows | grep SECURE"` → the app's window flags include **`SECURE`** ✅
  - `adb exec-out screencap -p` → the app area is **black** ✅ (only the status bar and other apps' floating windows stay visible)
- The unprotected half stays in the flow: with the switch **Off**, `takeScreenshot` must **succeed**.

Lesson: **a protected screen also protects against your own test tools.** Plan the check around what the tool can actually do. A second lesson from the same run: a **floating video-call window** was on screen and appeared in the adb screenshot. Anything on the phone can end up in test output, so check what's on screen first, and delete stray captures.

The clean-up (`onFlowComplete`) always switches protection back **On**, so a failed run never leaves the phone less safe.

---

## 9.7 Speed test: repeat N times + response time chart

**What we built**

- **Request screen → speedometer icon → Speed test.** It works on the request that's in the editor right now.
- **Repeat (F26):** pick **Times** (5 / 10 / 25 / 50) and **At once** (1 / 3 / 5), tap **Send N times**. You get **Min / Avg / p95 / Max**, how many were OK, other statuses, or no response at all, and a **bar chart** with one bar per run that grows live. **Stop** cancels the rest.
- **From History (F30):** the last 30 sends of the same method + URL, as the same stats and chart, oldest on the left.
- Repeat runs are **not** saved to History.

| File                                      | Job                                               |
| ----------------------------------------- | ------------------------------------------------- |
| `src/features/performance/stats.ts`       | `percentile`, `timeStats`, `summarizeRuns` (pure) |
| `src/features/performance/runRepeated.ts` | Worker pool: N jobs, at most K at once, stoppable |
| `src/features/history/historyRepo.ts`     | `listTimings`: past times of one method + URL     |
| `src/components/performance/BarChart.tsx` | Bar chart made of plain `<View>`s                 |
| `src/app/speed-test.tsx`                  | The screen                                        |
| `.maestro/speed-test.yaml`                | Phone test                                        |

No new library, so no dev-server restart this time.

### Idea 1 — Why p95, not just the average

Times from 10 runs: `90, 95, 100, 100, 105, 110, 110, 115, 120, 2000`.

- **Average** ≈ 295 ms. No request actually took that long, because one slow request pulled the average up.
- **Median (p50)** = 105 ms: half were faster, half slower. That's the "typical" request.
- **p95** = the time that **95% of requests beat**. It answers "how slow does it get for the unlucky users?" without letting a single fluke decide (that's what **max** shows).

We use the **nearest-rank** method: sort the times, then take the value at position `ceil(p/100 × count)`. With only 10 runs, p95 equals the max (position 9.5 rounds up to 10). It only becomes meaningful with more runs, so the tests use 100 values too.

Real monitoring tools (Grafana, Datadog, load-testing tools) show exactly these: **p50, p95, p99**. Interviewers like this question.

### Idea 2 — The worker pool (limited concurrency)

"Send 25 times, 3 at once" means: never more than 3 requests in flight. The pattern:

```ts
let next = 0;
async function worker() {
  while (next < total && !signal.aborted) {
    const index = next;
    next += 1;
    results[index] = await job(index, signal);
  }
}
await Promise.all([worker(), worker(), worker()]); // 3 workers
```

- Each worker takes the next job number, runs it, then takes another.
- `next += 1` is safe without a lock: JavaScript runs **one piece of code at a time**, and nothing else can run between reading `next` and increasing it. Things only interleave at an `await`.
- `results[index] = ...` keeps results in **start order**, even when job 2 finishes before job 1.
- **Stop:** abort the signal → workers stop taking new jobs, and requests in flight are cancelled. Cancelled runs aren't counted as errors (the user chose to stop).
- **Limits:** at most 100 runs and 5 at once. This is a phone, not a load-testing tool. Hammering someone's server can get you rate-limited or blocked.

`Promise.all(requests.map(send))` would start **all of them at once**. That's the thing a pool prevents.

### Idea 3 — Cold vs warm requests (seen on the real phone)

On the phone, the normal send took **576 ms**, and the 5 repeats right after took **97–144 ms**. The first request to a server pays for setting up the connection: the **DNS** lookup (name → IP), the **TCP** connection and the **TLS** handshake (HTTPS). Later requests **reuse** the open connection. That's why "one by one" is the honest way to compare, and why a single measurement means little.

### Idea 4 — Fail fast on a broken request

A bad URL, broken JSON or a missing `{{variable}}` fails **before anything is sent**, and it would fail all 50 runs the same way. So the first such error **stops the whole run** and shows its real message once. Timeouts and network errors are different: they can be random, so they're counted per run ("2 no response").

### Idea 5 — A chart without a chart library

Each bar is a `<View>`:

- The row uses `alignItems: 'flex-end'`, so bars grow up from the bottom.
- Each bar gets `flex: 1`, so all bars have the same width, however many there are.
- `height = value / max × 120`, with at least 2 px so a tiny bar stays visible.
- The average is a dashed line, `position: 'absolute'` at the average's height.
- No response → a short, faded red stub.
- A screen reader can't see bars, so the chart has an `accessibilityLabel` ("Chart of 5 runs"). The E2E test uses that label too.

The plan said `react-native-svg`. For bars, flexbox is enough, and it's **one less dependency**. SVG becomes worth it for lines, curves and axes with ticks.

### Idea 6 — Freeze the input

The screen takes a **snapshot** of the request once, when it opens: `useState(getRequestSnapshot)`. Passing the **function** (not its result) means React calls it only on the first render. All runs send exactly the same thing, even if the editor changes behind the screen.

### Idea 7 — Don't flood History

History keeps the newest 500 entries. One "Send 50 times" would push out 50 real entries. So repeat runs are **measurements, not history**. The E2E test checks this: History still shows **1** send after the 5 repeats.

### Idea 8 — The History query: newest N, shown oldest first

```sql
SELECT ... FROM (
  SELECT ... FROM history WHERE method = ? AND url = ?
  ORDER BY created_at DESC LIMIT ?      -- the newest 30
) ORDER BY created_at ASC                -- back in time order, for left → right
```

The URL is matched as **typed** (`{{baseUrl}}/users`), so sends from different environments land in the same chart. Tested on a real in-memory SQLite (other URLs and methods excluded, limit keeps the newest, timeouts included as `null`).

Tests now: **350** (+19) and **14** E2E flows (`speed-test.yaml`).

---

## 9.8 Share a request as a QR code

**What we built**

- **Copy as code (`</>`) → QR code:** the request drawn as a QR code. Inside is a **curl command**, so any camera app can read it as text too.
- **Request screen (empty) → Scan QR code:** the camera reads the code and fills in the whole request. You check it and tap Send yourself.

| File                                          | Job                                                          |
| --------------------------------------------- | ------------------------------------------------------------ |
| `src/features/qr/qr.ts`                       | `makeQrMatrix`, `qrPath` (drawing), `readScannedText` (safe) |
| `src/components/ui/QrCode.tsx`                | Draws the grid with `react-native-svg`                       |
| `src/components/request/CodeExportDialog.tsx` | New "QR code" chip                                           |
| `src/app/scan-qr.tsx`                         | Camera screen with the permission states                     |
| `src/components/request/TemplatePicker.tsx`   | "Scan QR code" chip                                          |
| `app.json`                                    | `expo-camera` plugin: permission text, no microphone         |
| `.maestro/qr-share.yaml`                      | Phone test (show the QR + open the scanner)                  |

New libraries: `expo-camera`, `react-native-svg` (both in Expo Go), `qrcode` (pure JavaScript). After installing them: **restart the dev server** (`npx expo start -c`).

### Idea 1 — What a QR code is

A square grid of black and white dots ("modules"), 21×21 for the smallest and up to 177×177. The three big squares in the corners are **finder patterns**: they let the camera find the code at any angle. The rest is your text as bits, plus **error correction**: extra data that lets a scratched or blurry code still read. We use level **M** (up to ~15% damage). More correction means less room for text. At M, about 2,300 bytes fit, and a bigger request shows "too big for a QR code" instead of crashing.

The `qrcode` library does the maths and gives us the grid. **We draw it ourselves.**

### Idea 2 — Drawing with SVG

`react-native-svg` draws shapes (paths, rectangles) that stay sharp at any size.

- `viewBox` is in **modules**: one unit = one dot. SVG scales it to 240 px for us.
- Instead of one `<Rect>` per dot (thousands of views), we build **one path**: `M x y h w v 1 h -w z` draws a w×1 rectangle, and dark neighbours in a row are merged. A test checks `■■□ / □□■` becomes `M0 0h2v1h-2zM2 1h1v1h-1z`.
- A **quiet zone** (4 blank modules around the code) is required: scanners need it to see where the code starts.
- Always **black on white**, even in dark mode: scanners expect dark dots on a light background.

For bars (9.7), Views were enough. For thousands of tiny squares, SVG is the right tool: pick the tool by the job.

### Idea 3 — Why the QR holds a curl command

We already had **export to curl** (6.1) and **import from curl**. Re-using them means:

- no new format to design, test or keep compatible,
- the QR is useful **outside** the app too (a laptop camera shows a curl command you can paste into a terminal),
- a **round-trip test** proves it: request → curl → scan text → the same request.

`{{variables}}` stay placeholders by default, so **secrets aren't put into the picture**. Anyone who sees your screen could scan it.

### Idea 4 — A scanned code is untrusted input

Anyone can print a QR code and stick it somewhere. So `readScannedText` only accepts:

- a **curl command**, or
- a plain **http(s) link** (becomes a GET).

Everything else (`javascript:`, `tel:`, Wi-Fi codes, plain text) is **rejected** with a message, and the app **never sends anything by itself**: it only fills in the editor. Same rule as backup import (9.5): **validate everything that comes from outside.**

### Idea 5 — Camera permission, done properly

`useCameraPermissions()` gives `[permission, requestPermission]`. Three states:

1. `permission === null` → still checking → loading.
2. Not granted → **explain first** ("only to read QR codes, nothing recorded"), then the button shows Android's popup. Asking out of the blue gets more "Deny"s.
3. `canAskAgain === false` (the user chose "Don't ask again") → Android won't show the popup anymore. The only way is **Settings**, so the button becomes `Linking.openSettings()`.

In `app.json`, the `expo-camera` plugin sets the permission text and `recordAudioAndroid: false`: we never record video, so we don't ask for the **microphone**. Fewer permissions = more trust, and less to explain on the Play Store.

### Idea 6 — Stopping repeated scans: ref vs state

The camera reports the same code **many times per second**. With a `useState` flag, the next few callbacks still see the **old** value (state updates on the next render), so the request could load several times. A `useRef` flag changes **immediately**:

```ts
const handled = useRef(false);
function handleScan({ data }) {
  if (handled.current) return; // the 2nd, 3rd... call stop here at once
  handled.current = true;
  ...
}
```

Rule of thumb: **state for what the screen shows, refs for what logic needs right now.**

### Testing

- Unit: grid size, finder pattern, "too big", path merging, round-trip, plain links, rejected inputs (10 tests).
- E2E `qr-share.yaml`: the scanner screen opens, and the QR is drawn in the dialog. Scanning a real code needs a camera pointed at it, so that part is a **manual** test: show the QR on one screen, scan it with the phone.
- ⚠ Not run on the phone yet when this was merged (the dev server needed a restart). Run `qr-share.yaml` and a manual scan next time.

Tests now: **360** (+10) and **15** E2E flows.

---

# Phase 10 — Your own app (development build)

## 10.1 First development build with EAS

**What we did**

- Updated Expo packages to the latest SDK 58 patches (`npx expo install --fix`) → `npx expo-doctor` 20/20.
- Added `expo-dev-client`.
- Created `eas.json` with three build profiles.
- `eas init` linked the folder to the Expo project `@agam142/pocket-api` (writes `extra.eas.projectId` and `owner` into `app.json`; neither is secret).
- First cloud build: `eas build --platform android --profile development` → an installable `.apk`.

### Idea 1 — Expo Go vs a development build

|                 | Expo Go                              | Development build                               |
| --------------- | ------------------------------------ | ----------------------------------------------- |
| What it is      | Expo's app that runs **any** project | **Your** app: own name, icon, package           |
| Native code     | Only the modules Expo bundled        | Exactly the modules **your** project uses       |
| JavaScript      | From the dev server                  | Also from the dev server (live reload the same) |
| Rebuild needed? | Never                                | Only when **native** things change              |

When do you need a new build? Only when you add or update a library **with native code**, change `app.json` native settings (permissions, plugins, icon), or upgrade the SDK. Changing your own TypeScript never needs a rebuild: the dev server sends it.

Things that only work in your own build: share-into-app (F22), widgets (F35), background tasks (F36). The Expo Go sandbox problems we met (reading a picked file in 9.5) disappear too.

### Idea 2 — The three profiles in `eas.json`

- **development** — `developmentClient: true`: your app + developer tools, loads code from the dev server. APK, installed directly (`distribution: internal`).
- **preview** — what users will get, no dev tools, the JavaScript is **inside** the app. APK for testers.
- **production** — for the Play Store: an **`.aab`** (Android App Bundle). Google turns it into small APKs per phone. You can't install an `.aab` directly.

### Idea 3 — Signing: the key that proves it's your app

Android only installs an **update** if it's signed with the **same key** as the installed app. EAS generated a **keystore** and keeps it on Expo's servers. Lose it and you could never update your app (Google's Play App Signing adds a safety net, more on that at release). Never commit a keystore to git.

### Idea 4 — The cloud queue

The free plan builds on shared machines: our first build **waited in the queue for a long time** (late evening) before it even started. Paid plans skip ahead. Plan builds ahead; don't rebuild for JavaScript-only changes.

### Idea 5 — What gets uploaded

EAS uploads the project **like git sees it**: `.gitignore`d files (`node_modules`, `.maestro/output`, `.env`) are left out (1.1 MB here). EAS installs `node_modules` itself on its machine, and runs **prebuild** to generate the `android/` folder there. That's CNG (Continuous Native Generation): we never keep `android/` in the repo.

### Still to do

- `cli.appVersionSource` in `eas.json` (EAS warns it will be required): decide at release (`remote` + `autoIncrement` is the usual choice).
- Install the APK on the phone, start the dev server for it, and re-run the E2E flows against the app (new `appId`: `com.agam00.pocketapi`).

---

## 10.2 Playful UI, part 1: design system

**What we did**

- Designed all screens in **Google Stitch** (AI design tool) from a written brief (`docs/ui-design-prompt.md`), then picked a new palette: warm cream, indigo, mint, coral, sunny yellow.
- Built the design system in code, so **every screen changed at once**:
  - New colors in `src/theme/tokens.ts` (light + dark) and `fills` for pills.
  - Fonts: **Nunito** (rounded, bold) and **JetBrains Mono** (code), loaded in the root layout.
  - **Chunky** `Button`, `Chip` and `SegmentedTabs` (a darker bottom "edge").
  - New pieces: `Card`, `MethodPill`, `StatusBadge`, `Emoji`, and the shared `cardStyle()`.
  - **3D emoji** (Microsoft Fluent, MIT license) in the tab bar, empty states and Settings.
- Settings, History and Collections rows became chunky cards.

| File                           | Job                                                   |
| ------------------------------ | ----------------------------------------------------- |
| `src/theme/tokens.ts`          | Colors, `fills`, `EDGE`, `fonts`, bigger radius       |
| `src/theme/styles.ts`          | `cardStyle(colors)`: the chunky card look             |
| `src/components/ui/Button.tsx` | Chunky button (pressed = moves down, edge disappears) |
| `src/components/ui/Emoji.tsx`  | `<Emoji name="rocket" size={64} />`                   |
| `src/components/ui/Card.tsx`   | Card with an emoji + title header                     |
| `src/components/ui/Pills.tsx`  | `MethodPill`, `StatusBadge`                           |
| `assets/emoji/`                | 23 Fluent 3D emoji, 128 px, + their MIT license       |

### Idea 1 — Design tokens pay off

Because every component asks for `colors.primary` instead of `'#208AEF'`, changing **one file** recolored the whole app. The only hard-coded colors were in `statusColor` and `METHOD_COLORS`; they now read from `fills` too. This is why we built the theme system in 8.4.

### Idea 2 — The "chunky" 3D button, without 3D

```ts
raised:  { borderBottomWidth: 4 },               // a darker "edge" under the button
pressed: { borderBottomWidth: 0, marginTop: 4 },  // moves down, edge gone = pushed in
```

The total height stays the same (the margin replaces the border), so nothing around the button jumps. For chips with ANY color, the edge is a translucent black border (`rgba(0,0,0,0.18)`): it darkens whatever color is under it.

### Idea 3 — Custom fonts on Android

- `useFonts({...})` loads the font files at startup. `SplashScreen.preventAutoHideAsync()` keeps the splash visible until they're ready, so text never "jumps" from the system font to ours.
- On Android, `fontWeight: '700'` **can't pick a weight** of a custom font: each weight is its own file. So we choose the **family**: `fontFamily: fonts.bold` (`Nunito_800ExtraBold`). A script replaced all 40 `fontWeight`s.
- React Navigation has its own theme `fonts`, so headers and tab labels match too.

### Idea 4 — Contrast beats the mock-up

The Stitch colors were pretty but some failed contrast: white on light mint was **2:1**. We measured every pair (WCAG formula) and adjusted:

- Pills with white bold text: at least **3:1** (`fills.mint` `#14A37A`, `fills.orange` `#E07B0C`).
- Small text colors (muted, success, warning, danger): at least **4.5:1** on cream.

A design tool shows what looks good. Checking contrast is still our job.

### Idea 5 — Images in React Native

`require('../../../assets/emoji/rocket.png')` is resolved when the app is **bundled**: a missing file is a build error, not a blank square. We shrank the 256 px originals to 128 px (270 KB for all 23). The emoji are decorative (`accessible={false}`): the text next to them already says what they mean.

### Idea 6 — Testing a design change

- Unit tests (360) still pass: the design changed, the logic didn't.
- We checked **both themes on the real phone** (the dev build) with screenshots: Request, Settings, History empty state, a real response.
- The E2E flows still target Expo Go (`host.exp.exponent`). Switching them to the dev build (`com.agam00.pocketapi`) is a later step.

---

## 10.3 Playful UI, part 2: Request screen and friends

**What changed**

- Template chips and the Speed test button got 3D emoji (`Chip` and `Button` now take an `emoji` prop).
- Environment pill: a 3D globe, chunky white pill.
- Response: chunky card, a big pill badge **"200 OK"**, a rocket while sending, a plug (no connection) or cross (bad request) on errors.
- Checks: a yellow **🎉 "All 3 checks passed!"** banner, or a coral "1 of 3 checks failed".
- Dialogs became **bottom sheets** (rounded top, handle bar, above the gesture bar).
- Speed test: chunky cards and stat tiles. Scan QR permission screen: a big 3D camera.

### Idea 1 — "200" vs "200 OK": HTTP/2 has no reason phrase

On the phone, the badge said only **"200"**. In HTTP/1.1 the status line is `HTTP/1.1 200 OK`. **HTTP/2 and HTTP/3 send only the number**, so `response.statusText` is empty. `statusLabel(status, statusText)` fills in the standard name (`404 Not Found`, `429 Too Many Requests`...) and still prefers the server's own text when there is one. 4 tests.

### Idea 2 — Celebrate, but keep the facts

The banner is the "Duolingo moment", but the test-friendly facts stay: the small `✓ 1/1` keeps its accessibility label "1 of 1 checks passed", and failed checks still open the Checks tab by themselves. A fun UI must never hide the information.

### Idea 3 — Why a bottom sheet

On a big phone the top of the screen is hard to reach with the thumb. A sheet puts the buttons at the bottom. `useSafeAreaInsets().bottom` adds padding so the buttons never sit under Android's gesture bar.

### Idea 4 — UI data vs feature data

Which emoji a template gets (`'get-json' → memo`) is a **UI** detail, so it lives in `TemplatePicker`, not in `templates.ts`. The feature file stays about requests.

Checked on the phone (dev build): template chips, response with the 🎉 banner, Speed test, the Copy-as-code sheet and the QR code inside it. Tests: **364**.

---

## 10.4 Onboarding: welcome cards on first launch

**What we built**

- Three swipeable cards the first time the app opens: 🚀 "Send any API request from your phone", 📦 "Save, organise and test your requests", 🔒 "Private by design". Dots show the page; **Skip** and a chunky **Next / Get started**.
- Finishing saves `hasOnboarded` (settings store), so it never shows again.

| File                              | Job                                                               |
| --------------------------------- | ----------------------------------------------------------------- |
| `src/app/onboarding.tsx`          | The pager (`SLIDES` exported for the test)                        |
| `src/store/settingsStore.ts`      | `hasOnboarded` + `useSettingsHydrated()`                          |
| `src/app/_layout.tsx`             | Splash waits for fonts AND settings; onboarding screen, no header |
| `src/app/(tabs)/_layout.tsx`      | `<Redirect href="/onboarding" />` for new users                   |
| `.maestro/subflows/open-app.yaml` | Taps Skip when the cards appear                                   |

### Idea 1 — Hydration: wait before you decide

The settings are saved in a key-value store, read **asynchronously** when the app starts ("rehydration"). For a moment the store holds the **defaults**, and `hasOnboarded` is `false` for everyone, even returning users. If the tabs decided right away, returning users would see a **flash** of the welcome screen.

Fix: `useSettingsHydrated()` tells us when loading finished, and the root layout keeps the **splash screen** up until both the fonts and the settings are ready. Only then do we pick the first screen.

```ts
export function useSettingsHydrated(): boolean {
  return useSyncExternalStore(
    (onChange) => useSettingsStore.persist.onFinishHydration(onChange), // subscribe
    () => useSettingsStore.persist.hasHydrated(), // read the current value
  );
}
```

`useSyncExternalStore` is React's official way to read a value that lives **outside** React (here: zustand's persist state) and re-render when it changes.

### Idea 2 — A pager with only a ScrollView

`<ScrollView horizontal pagingEnabled>`: each page is exactly the screen width (`useWindowDimensions().width`), so every swipe snaps to one card. `onMomentumScrollEnd` tells us where it stopped: `page = Math.round(offsetX / width)`. **Next** scrolls by code with `scrollTo({ x: width * (page + 1) })`. No library needed.

### Idea 3 — `router.replace`, not `push`

After **Get started** we `replace` the onboarding screen with the tabs. With `push`, the Back button would bring the welcome cards back. `gestureEnabled: false` also stops a swipe-back on iOS.

### Idea 4 — Remember the tests

A new first screen breaks every E2E flow that expects the Request screen. The shared `open-app` subflow now taps **Skip** when it sees it, so all flows keep working.

Checked on the phone: the 3 cards, Get started, then a full restart goes straight to Request. Tests: **368** (+4).

---

## 10.5 A cast of characters (like Duolingo)

**What we built**

Duolingo has a cast of characters who appear inside the app and react to what you do. Pocket API now has its own cast: **Microsoft Fluent 3D people** (MIT license, the same style as the PortL app), each with a **job**, so the same face always means the same kind of moment:

| Character    | Appears when                                                             |
| ------------ | ------------------------------------------------------------------------ |
| 🧑‍💻 coder     | Empty Request screen ("Pick a template or type a URL…"), no environments |
| 🧑‍🚀 astronaut | A request is sending; onboarding card 1                                  |
| 🧑‍🔧 mechanic  | Network error / timeout                                                  |
| 🕵️ detective | Bad request, failed checks, search with no results                       |
| 🦸‍♀️ hero      | All checks passed                                                        |
| 🧑‍🔬 scientist | Speed test                                                               |
| 🥷 ninja     | Environment secrets; onboarding "Private by design"                      |
| 🤷 shrug     | Empty History                                                            |
| 💁 tipper    | Empty Collections                                                        |
| 🧑‍🏫 teacher   | Onboarding card 2                                                        |
| 🙆 ok        | (spare: "done" moments)                                                  |

`src/components/ui/Character.tsx`: `<Character who="scientist" says="Let's measure…" />`. `EmptyState` takes an optional `character`.

### Idea 1 — Give every character a job

A random picture is decoration. A character that **always** means "error" (mechanic) or "success" (hero) is **communication**: after a few uses, people read the screen from the face alone. That's why the cast is a fixed map in one file, with the job written next to each one.

### Idea 2 — Animation with `Animated`, on the UI thread

- **Pop in:** `Animated.spring` from scale 0.6 to 1 when the character appears.
- **Idle bob:** `Animated.loop` of two `timing`s moving it up 5 px and back, with a sine easing so it looks soft.
- `useNativeDriver: true` runs the animation on the **UI thread**: it stays smooth even when JavaScript is busy (parsing a big response). Only `transform` and `opacity` can use the native driver.
- The loop is **stopped in the effect's clean-up**, so a character that leaves the screen doesn't keep animating.

### Idea 3 — Respect "reduce motion"

Some people get dizzy from moving things, so phones have a "reduce motion" setting. `AccessibilityInfo.isReduceMotionEnabled()` tells us; then the character just appears, without pop or bob.

### Idea 4 — Refs vs the React Compiler

`useRef(new Animated.Value(0)).current` is the classic pattern, but the React Compiler's lint forbids reading a ref **during render**. `useState(() => new Animated.Value(0))` also creates the value **once** (the initializer runs only on the first render) and follows the rules.

### Idea 5 — A speech bubble with a CSS triangle

The bubble's little tail is a **zero-size View with thick borders**, where only one border has a color: the other two are transparent, and what's left is a triangle. An old CSS trick that works the same in React Native.

### Idea 6 — Accessibility: read the words, skip the picture

The whole character + bubble is **one** accessible element whose label is what the character **says**. A character with no words is pure decoration and screen readers skip it. Two tests check exactly that.

Checked on the phone (dark mode): coder on the empty Request screen, hero on a passed check, scientist on Speed test, tipper on empty Collections. Tests: **370** (+2).

---

## 10.6 E2E tests on our own app (the dev build)

**What changed**

All 15 Maestro flows now test **our own app** (`appId: com.agam00.pocketapi`) instead of Expo Go, and all 15 pass on the phone.

```bash
npm run e2e -- -e DEV_SERVER=http://<your-PC-IP>:8081
```

The shared start (`subflows/open-app.yaml`) opens the dev build with its **deep link** `pocketapi://expo-development-client/?url=${DEV_SERVER}`, which tells it which dev server to load, then skips onboarding and closes the developer menu.

### Lesson 1 — One root cause behind many failures

The first run: 9 failures, most saying _"New request" not found_. Looking at the screenshot showed the real cause: the dev build's **developer menu** slides up a moment **after** the app loads, covering everything. The old check ran too early. Fix: wait for animations to end, close the menu if it's there, and **assert it's gone** before continuing. Many red tests can have **one** cause, so read the screenshot before fixing tests one by one.

### Lesson 2 — The dev tools get in the way

The dev build has a floating **Tools** button that moves around and can sit on top of a button the test wants to tap. We turned it off in the dev menu (Tools button → off). The real store build has none of this.

### Lesson 3 — A redesign breaks tests that depend on layout

The chunky UI made things **taller and wider**:

- Settings: "About" moved below the fold → `scrollUntilVisible` before asserting.
- Checks: scrolling "until Send is visible" stopped when Send only **peeked out** under the header, so the tap missed → scroll until the element **above** it (the environment pill) shows, so Send is fully on screen.
- Checks: the response now appears **lower** than the screen → scroll until the result shows (which also waits for the request).
- Templates: chips with emoji are wider, so "POST JSON" went off the right edge of a **horizontal** row → swipe **starting on a chip** (`swipe: from: 'Query params'`) so the row scrolls, not the page.

Tests that find things **by text and scroll to them** survive redesigns much better than tests that assume positions.

### Lesson 4 — A fresh install has no data

The dev build has its **own** database (a new app), so "open the first environment" failed: there was none. A test must **create what it needs** (`runFlow when: visible: 'No environments yet'` → create "E2E Secrets").

### Lesson 5 — The test environment matters (and privacy)

- The phone **went to sleep** mid-run, and 4 flows failed on the lock screen. Screen timeout must be longer than the run, or the screen kept on while charging.
- Notifications can cover buttons, and test screenshots can capture **private messages**. Use Do Not Disturb during runs, and delete any capture that shows personal content.
- Wireless debugging's port changes after a reconnect: find it with `adb mdns services`.

---

## 10.7 Environments screens in the new style

The last screens with the old look:

- **List:** each environment is a chunky card with a 🌍. The **active** one gets an indigo border and a mint **Active** pill (`StatusBadge` with a custom label), instead of the small "· active" text.
- **Detail:** **Name** (📝), **Variables** (🌍) and **Secrets** (🔑 + the ninja) are each a `Card` with an emoji header, so the screen reads as three clear blocks.

Every label the E2E tests use stayed the same ("Use …", "Edit …", "Secrets…"), and `protect-secrets.yaml` passes on the phone.

### Small lessons

- **Re-use pays off again.** `Card`, `cardStyle`, `Emoji`, `StatusBadge` and `Character` already existed, so this whole screen was ~40 lines of changes.
- **The dev server must watch files.** I had started Metro with `CI=1` (no prompts), but CI mode also **doesn't watch files**, so the phone kept getting the old code. Restarting `npx expo start` normally fixed it. If a change "doesn't show", check that first.
- **Checking a protected screen:** the environment screen blocks screenshots on purpose, so to look at it we switched protection **Off** with a small Maestro script, took the screenshots, and the script's `onFlowComplete` switched it back **On**, even if a step had failed.

---

# Phase 11 — The redesign (pixel-perfect from Google Stitch)

## 11.1 Foundation: design system + 3-tab navigation

We wrote a brief describing every screen (`docs/ui-redesign-prompt.md`), Google Stitch designed 14 screens, and we rebuild them **exactly**.

### Idea 1 — Read the design's code, don't guess from pictures

Stitch can show each screen as HTML with a **Tailwind config**. That config holds the exact design system: every color, font, size, radius and spacing. We copied each screen's code ("View Code" → Copy) into files and read the values from there, so `#9B2F00` in the design is `#9B2F00` in the app. Pixel-perfect starts with the same numbers.

### Idea 2 — Material 3 color roles

The design uses Material 3 **roles** instead of "blue" or "grey":

| Role                                           | Used for                                                     |
| ---------------------------------------------- | ------------------------------------------------------------ |
| `primary` / `onPrimary`                        | main buttons, selected chips (and the text ON them)          |
| `surface` → `surfaceContainerLowest … Highest` | background, then cards and controls from lightest to darkest |
| `onSurface` / `onSurfaceVariant`               | main text / secondary text                                   |
| `outlineVariant`                               | thin borders of cards and inputs                             |
| `surfaceVariant`                               | the active tab pill                                          |
| `secondaryContainer`                           | the environment pill                                         |
| `status…Container`                             | tinted status badges (200 OK, 404…)                          |

Every role has a light AND a dark value with the **same name**, so a component never cares which theme is on. We kept the old names (`text`, `card`, `border`…) as **aliases** pointing at the new roles, so every existing screen kept working while we rebuild them one by one.

### Idea 3 — A type scale, not random font sizes

Three fonts: **Bricolage Grotesque** (headlines), **Spline Sans** (text, labels), **Spline Sans Mono** (URLs, JSON, methods). The design defines named styles (`headlineLg`, `titleMd`, `bodyMd`, `labelLg`, `monoSm`…), each with size, line height and letter spacing. In code: `title: { ...type.headlineLg, color: colors.onSurface }`.

### Idea 4 — Flat Material pills instead of chunky buttons

The new design is flat: 48 px tall pills, solid `primary` for the main action, a light pill with a thin border for secondary ones, tinted pills for status. Pressed = slightly transparent. (The previous "chunky edge" style is gone: a design system is a set of decisions, and these are the new ones.)

### Idea 5 — Fewer tabs: Library = Collections + History

The design merged Collections and History into one **Library** tab with a switcher. 3 tabs instead of 4 → each tab is a bigger target. Technically: the two old tab screens became **panes** (`CollectionsPane`, `HistoryPane`) shown inside `library.tsx`. Only the visible pane is mounted, so it loads its data when it appears.

### Idea 6 — A custom tab bar

React Navigation lets you replace the whole bar: `<Tabs tabBar={(props) => <TabBar {...props} />}>`. Our `TabBar` draws the design exactly (white strip, thin top border, 3 pills, the active one peach with a filled icon). In this Expo Router version the props are `state`, `descriptors`, `navigateToTab(routeKey)` and `insets` (the safe area, so the bar sits above the gesture bar).

### Idea 7 — Inspiration sites are not asset libraries

vibrant.design was suggested as a source. Its licence page says the work shown "belongs to the original creators" and is shared "for inspiration only": nothing there may be bundled into an app. Before using any asset, find its licence (MIT, CC0, or an explicit "use in apps" licence).

---

## 11.2 Request screen + the clay cast

**What changed (design screens 2, 3, 5, 6)**

- **Top row** instead of a title bar: the teal environment pill (dot when one is active, 🌐 when none) and 4 round 48 px icon buttons (New, Copy as code, Speed test, Save).
- **Method + URL card**: a solid method pill with ▾ (tap → a sheet with the 7 methods), the URL in mono, recent-URL suggestions ("Use https://… ↖") and the resolved preview ("→ https://api…/42") inside the same card. Quick keys under it while typing.
- **Templates** wrap onto several lines (outlined pills, a QR icon on Scan QR code).
- **Editor tabs** = sideways pills; the open one is **inverted** (dark pill, light text). The open section sits in a white card; key/value rows are soft mono fields with a checkbox and ✕; "Bulk edit ☐" is a label with a checkbox.
- **Response sheet**: a card with rounded top corners and a handle bar. Ready (coder: "Ready when you are"), Sending (astronaut + Cancel), errors (mechanic on red for "couldn't reach", detective on amber for bad input), the success banner (superhero on green), the result row (tinted status pill · ms · size · ✓ 1/1 · Copy), Body / Headers / Checks pills, a soft search field with "N matches", a "Truncated" notice, headers as name/value rows, checks as ✅/❌ rows with the reason.
- **Thumb dock**: "Send Request" pinned above the tab bar ("Enter URL to Send" when empty, "Cancel Request" while sending). The tab bar drops its top border on this screen so dock + bar read as one block.
- **The cast** is now the design's clay-style 3D characters (10 images, 384 px, ~170 KB), shown in a rounded frame.

### Idea 1 — Put the main action where the thumb is

On a tall phone the top of the screen is the hardest place to reach. Send moved from next to the URL (top) to a full-width **dock at the bottom**: the most-used button is now the easiest to hit. It's its own component (`SendDock`) that only subscribes to `method` and "is the URL empty?", so typing doesn't re-render the whole screen.

### Idea 2 — Collapse choices you rarely change

7 method chips took a full row. Most of the time you don't change the method, so it became **one pill** showing the current method; tapping it opens a sheet with all 7. Same information, a third of the space.

### Idea 3 — Inverted = "you are here"

Three different "selected" looks, each with a reason: editor tabs **inverted** (dark pill) because they're navigation inside a busy screen; response tabs **solid primary**; choice chips **primary**. Consistent rules make a screen easy to scan.

### Idea 4 — Getting the design's images (and what NOT to do)

The characters were AI images inside the private Stitch project, so a plain download returned Google's **sign-in page** (HTML saved as `.jpg`!). Lesson: **check what you downloaded** (`file x.jpg` said "HTML document"). Chrome then blocked repeated downloads (a safety feature). The images were finally moved by drawing each one in a `<canvas>` in the signed-in tab, resizing to 384 px, and posting the bytes to a tiny receiver that listened **only on 127.0.0.1** and was stopped right after.

### Idea 5 — Screenshots capture whatever is on screen

During testing a text message with a **one-time code** appeared over the app and ended up in a screenshot. It was deleted immediately. Test on a phone with **Do Not Disturb** on, and treat test screenshots as possibly sensitive.

---

## 11.3 Sheets, Speed test and Scan QR

**What changed (design screens 7, 8, 9)**

- **Every sheet** (`Dialog`): white card with a rounded top, handle bar, a **headline title + ✕** row. The ✕ replaced the old "Close"/"Cancel" buttons: there is always a visible way out.
- **Copy as code**: language pills (inverted when open, QR is a pill with an icon), a "Keep {{variables}} | Fill in values" switcher with a ⚠ line, the code box, and a full-width **Copy** that turns **teal "Copied ✓"**. The QR sits on a white card even in dark mode (scanners need dark-on-light).
- **Save request**: "Request name", the collection choice, and **"Save as new" | "Update 'X'"** side by side (or one big **Save** for a new request).
- **Speed test**: own header (← Speed Test + a small **Run now | History (n)** switcher), the scientist's bubble with the request line, a controls card (Times pills orange, At once pills teal, mono labels), 4 stat tiles (Min green, Max orange), a chart card with "10 OK (200×10)" and "0 other • 0 failed", and a bottom dock **"Send 10 times"** (Stop while running).
- **Scan QR**: always dark: round ← and ⚡ flash buttons, a 240 px rounded scan frame with an orange border, the hint, and a light card at the bottom for "Camera needed → Allow camera" and "Not a valid QR → Scan again". New: the **flash** (`enableTorch`).

### Idea 1 — Some screens ignore the theme on purpose

The scan screen uses `darkColors` directly (and `lightColors` for its bottom card), whatever the app theme is. A camera viewfinder reads better on black; a card with an action reads better on white. "Follow the theme" is the default, not a law.

### Idea 2 — Split a busy screen with a switcher

Speed test had "Repeat" and "From History" stacked. A small **Run now | History** switcher in the header shows one at a time: less scrolling, and each part gets the full screen.

### Idea 3 — Color meanings stay consistent

Min (the good number) is **green**, Max (the worst) is **primary orange**; the selected count is primary, the selected concurrency is **teal** (a different kind of choice). Done states ("Copied ✓") are teal too. Same meaning → same color, everywhere.

### Idea 4 — Don't screenshot the camera

Testing the scan screen on a real phone would capture whatever the camera sees (your room, people). We checked it with the typechecker and lint, and its permission state in the E2E flow, instead of taking camera screenshots.

---

## 11.4 Library, Settings, Environments and Onboarding

**What changed (design screens 1, 10–14)**

- **Library**: a big "Library" title with an action on the right, and a **Collections | History** switcher with icons. The action changes with the section: **New collection** (orange) or **Clear all** (soft pill, red text).
- **Collections**: white cards with the name, "N requests • Hold to rename or delete" and a chevron. Search is now "Search all saved requests…".
- **History**: a search bar, **All / Success / Errors** filter pills (the chosen one is a dark ink pill), "3 of 12" on the right, and cards with **[METHOD] [STATUS]** and "142 ms • 5m ago" on top and the URL in mono underneath.
- **Collection detail**: its own header (← name, "N saved requests", ⋮ to rename or delete the collection). Rows show [METHOD] Name with the URL under it and a 48 px ⋮. The ⋮ menu is a **2×2 grid** (Rename, Duplicate, Move to…, Delete in red).
- **Settings**: a big title, an **Environments** link card ("Active: Dev" in teal), then 3 grouped cards with **equal-width option pills**, a **checkbox** for "Protect secrets", and Backup + About ("Pocket API v1.0.0 • Offline-first", "Source code").
- **Environments**: a header with **+ New**. **Tap a card to make it active** (it gets a teal border and an "Active" pill); **Edit** opens it. The editor is one card with Name, Variables, the ninja's Secrets bubble, and **Delete | Share | Save**, plus a "Screenshots blocked" chip in the header.
- **Onboarding**: a rocket logo, one white card per step (character, "Step 1 of 3", big title), small previews of the other steps (tap one to jump there), dots, and **Next | Get started →**.

### Idea 1 — One header, many screens: `ScreenHeader`

Collection detail, Environments and the environment editor all need "← title, subtitle, something on the right". That's one component now, so they all look the same and every Back button has 48 px of room. Screens using it hide the native header with `headerShown: false`.

### Idea 2 — "Render props": let the parent draw, let the child choose

The Library header (title + switcher) belongs to the parent, but the button inside it ("New collection" or "Clear all") belongs to each pane. The parent hands each pane a function, `renderHeader(action)`. The pane calls it with its own button and places the result above its list. Neither side needs to know the other's internals.

### Idea 3 — Fewer controls, same features

Environments used to have a radio button **and** a tappable row. Now the whole card means "use this one" and a clear **Edit** button means "change it". The design removes a control without removing a feature.

### Idea 4 — Privacy while testing on a real phone

Notifications and calls can pop up over the app at any moment, so a screenshot can capture them. We delete those screenshots straight away and never repeat what they showed. Turning on **Do Not Disturb** before a test session avoids the problem.

---

## 11.5 Updating the E2E tests after the redesign

All 15 Maestro flows run on the phone again. The redesign moved and renamed things, so the flows needed updating:

- **Shared steps (subflows)**: `pick-method` (tap the method pill, then pick from the sheet) and `open-library` (Library → Collections or History). When a UI path changes again, only one file needs fixing.
- **New places**: Collections and History are inside Library, and the speed test's History is behind its **History (1)** switch.
- **New controls**: "Protect secrets" is a checkbox now, so the flow taps it only when it's in the wrong state (`checked: true/false`).

### Idea — Match by id when text is ambiguous

The checkbox row has an accessibility label, "Protect secrets from screenshots", and **its inner text has the same words**. Maestro found two matches. The inner text always reports "not checked", so "tap it if it's not checked" tapped the text, and that turned protection **off**. The fix was a `testID="protect-secrets"`, which becomes an Android resource-id, and matching with `id:` instead of `text:`. `maestro hierarchy` shows exactly what Android reports for each element (class, text, checked…), so it's the first tool to reach for when a selector misbehaves.

**Result:** 15/15 passing.

---

<!-- Next phases will be appended below as we build them. -->
