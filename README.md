# FRIZER NOMINATE

A bilingual web experience for FRIZER customers: give feedback, nominate a friend, predict their reaction, and share an invitation. The admin dashboard tracks customer feedback and linked referral chains (Bite Chain).

## Stack

React, Vite, React Router, Bootstrap, i18next, Firebase Authentication, Cloud Functions and Cloud Firestore.

## Local setup

Install Node.js 24 and the Firebase CLI. Use a Java version supported by your installed Firebase CLI for the Firestore emulator.

```powershell
npm ci
npm --prefix functions ci
npm run lint
npm --prefix functions run lint
node --test tests/customerSession.test.js tests/nominationDraft.test.js
npm run build
```

If an older terminal has `ESLINT_USE_FLAT_CONFIG=false` set, remove that override before linting:

```powershell
Remove-Item Env:ESLINT_USE_FLAT_CONFIG -ErrorAction SilentlyContinue
```

### Run locally with Firebase emulators

Terminal 1:

```powershell
firebase emulators:start --project demo-frizer --only auth,functions,firestore
```

Wait for **All emulators ready!**. Do not launch another copy if the ports are already occupied.

Terminal 2:

```powershell
$env:VITE_USE_FIREBASE_EMULATORS="true"
$env:VITE_FIREBASE_EMULATOR_PROJECT_ID="demo-frizer"
npm run dev
```

Open the Vite URL printed in the terminal. The admin login is available from the footer outside the four customer flow steps or directly at `/admin/login`, and emulator data is visible at `http://127.0.0.1:4000`.

### Run backend tests

With the emulators ready, open Terminal 3:

```powershell
$env:FRIZER_TEST_PROJECT="demo-frizer"
node functions/test/smoke.cjs
```

Alternatively, with no emulator suite currently running, use the automated startup-and-shutdown command:

```powershell
$env:FRIZER_TEST_PROJECT="demo-frizer"
firebase emulators:exec --project demo-frizer --only auth,functions,firestore "node functions/test/smoke.cjs"
```

Only synthetic accounts and test records are created. No real messages are sent.

The client keeps emulator sessions separate per project. If a saved anonymous session becomes invalid after restarting an emulator, a new feedback or invitation flow can recover automatically. An existing nomination or claimed invitation must be restarted if its original identity is lost; the app never bypasses ownership checks. The first run after this change may require signing in to the emulator admin account again.

To reproduce the stale-session recovery with a real Auth emulator, stop any running emulator suite first and run:

```powershell
firebase emulators:exec --project demo-frizer-session --only auth "node tests/customerSession.emulator.mjs"
```

This test deletes only its own synthetic anonymous account and simulates a callable authentication rejection to verify recovery.

### Admin setup for a demo account

Create an email/password account in the Authentication emulator UI, then grant the claim locally:

```powershell
$env:FIREBASE_AUTH_EMULATOR_HOST="127.0.0.1:9099"
$env:GCLOUD_PROJECT="demo-frizer"
node functions/scripts/grant-admin.cjs admin@example.com
```

Choose Admin login in the footer (or visit `/admin/login`) and sign in with the account you created. The email shown is an example; use your own test email. Never publish real administrative credentials.

## Project structure

- `src/pages` – customer pages and admin dashboard
- `src/components` – reusable UI components
- `src/context`, `src/hooks` – nomination state and shared hooks
- `src/services`, `src/firebase.js` – Firebase client integration
- `src/lib` – bilingual copy and WhatsApp utilities
- `functions/index.js` – callable backend endpoints
- `functions/test/smoke.cjs` – emulator integration checks
- `firestore.rules` – Firestore access rules

See [backend documentation](docs/firebase-backend.md) for collections, deployment considerations and limitations.
