# WatermelonDB + Expo Offline-First Demo

A minimal but complete offline-first React Native app built with **WatermelonDB**, **Expo SDK 54**, and the **new architecture** enabled.

Demonstrates the patterns from the article: [WatermelonDB + Expo: The Complete Offline-First Setup Guide That Actually Works](#) <!-- Replace with your article URL -->

## What This Demo Shows

- **WatermelonDB setup on Expo SDK 54** with new architecture — including the community config plugin, React 19 peer dependency fix, and `performance.now` polyfill
- **Observable queries** — task list re-renders automatically when the local database changes, no manual refetching
- **Offline-first writes** — confirm tasks while offline, data persists in SQLite, syncs when connectivity returns
- **Filter/query on local data** — filter tasks by status using SQLite queries, not API calls
- **Sync lifecycle** — pull/push protocol with auto-sync on reconnect and foreground resume
- **Visual sync indicators** — network banner and per-record sync status badges

## Prerequisites

- **Node.js** 20+
- **Expo CLI** — `npx expo` (no global install needed)
- **EAS CLI** — `npm install -g eas-cli`
- **Xcode 16+** (iOS) or **Android Studio** with NDK (Android)
- **No backend needed** — the demo uses a mock sync API

## Installation

```bash
# Clone the repo
git clone https://github.com/YOUR_USERNAME/watermelondb-expo-offline-demo.git
cd watermelondb-expo-offline-demo

# Install dependencies
npm install

# Generate native projects
npx expo prebuild

# Run on iOS simulator
npx expo run:ios

# Or run on Android emulator
npx expo run:android
```

> **Note:** WatermelonDB is a native module — you cannot use Expo Go. You must use a development build.

## How to Interact

1. **Open the app** — the initial sync pulls 5 seed tasks from the mock API
2. **Filter tasks** — tap the filter chips (All / Assigned / In Progress / Completed) to see SQLite queries in action
3. **Accept a task** — tap an "assigned" task, then "Accept Task" to move it to "in_progress"
4. **Go offline** — enable airplane mode on your device/simulator
5. **Confirm a task** — tap an "in_progress" task, fill in the form, submit. Notice the "Pending" sync badge and the "Saved Offline" alert
6. **Go back online** — disable airplane mode. The network banner disappears, sync fires automatically, and the badge changes to "Synced"
7. **Pull to refresh** — on the task list, pull down to trigger a manual sync

## Project Structure

```
app/                          # Expo Router screens
  _layout.tsx                 # Root layout with SyncProvider
  index.tsx                   # Task list with filters
  task/[id].tsx               # Task detail + confirmation form

src/
  components/                 # UI components
  constants/                  # Config values
  database/                   # WatermelonDB core
    polyfills.ts              # Hermes compatibility fix
    schema.ts                 # Table definitions
    migrations.ts             # Schema migration steps
    models/                   # WatermelonDB model classes
    index.ts                  # Database initialization
  hooks/                      # React hooks
    useNetInfo.ts             # Connectivity detection
    useSync.ts                # Sync orchestration with retry
    useTasks.ts               # Observable task queries
    useTaskActions.ts         # Write mutations
  providers/
    SyncProvider.tsx           # Auto-sync on reconnect/foreground
  services/
    serverStore.ts            # In-memory server state (replace with Postgres in production)
  types/
    index.ts                  # Shared TypeScript types
  utils/
    formatDate.ts             # Date formatting

app/
  api/
    sync/
      pull+api.ts             # GET  /api/sync/pull — Expo API route
      push+api.ts             # POST /api/sync/push — Expo API route
```

## Connecting to a Real Backend

The demo uses Expo API routes with an in-memory store. To connect to a real backend:

1. Set `EXPO_PUBLIC_API_URL` in your `.env` to your server URL
2. The sync hook (`src/hooks/useSync.ts`) already uses `fetch()` — no code changes needed
3. See the article for the full NestJS + PostgreSQL implementation

## Version Matrix

| Package | Version |
|---|---|
| Expo SDK | 54 |
| React Native | 0.81.5 |
| React | 19.1.0 |
| TypeScript | 5.9.x |
| @nozbe/watermelondb | 0.28.0 |
| @nozbe/with-observables | 1.6.0 |
| @morrowdigital/watermelondb-expo-plugin | 2.3.3 |

## Known Issues

- **`@nozbe/with-observables` React 19 peer dep** — handled via `overrides` in `package.json`
- **`simdjson` duplicate pod dependency** — the Expo config plugin adds a manual `pod 'simdjson'` line that conflicts with autolinking. Fix: delete the manual line from `ios/Podfile` and re-run `pod install`. See the article's troubleshooting section for details.
- **WatermelonDB new architecture** — officially listed as "untested." This demo runs on new arch via the community plugin. If you hit JSI crashes, set `disableJsi: true` in `app.json` to fall back to bridge mode.

## License

MIT
