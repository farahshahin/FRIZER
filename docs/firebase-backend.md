# Firebase backend

Production project configuration: frizer-71224. Callable region: europe-west1.

## Collections

- customers/{uid}: updatedAt
- feedbacks/{uuid}: ownerId, rating, reasons, text, createdAt
- nominations/{uuid}: ownerId, feedbackId, name, phone, reasons, reasonText, guesses, guessText, status, invitationId, chainId, parentNominationId, sourceInvitationId, depth, timestamps
- invitations/{random token}: ownerId, nominationId, status, expiresAt, openedBy, continuedNominationId, timestamps. No direct client access.
- rateLimits: server-managed daily counters

Client writes are handled by authenticated callable functions. The admin endpoint also requires a password sign-in and an admin custom claim. Referral lineage is set in the backend from the invitation; names remain user-provided, not verified identities.

## Local verification

Use the isolated demo project and the setup commands in the [README](../README.md). The demo project must match the Vite emulator project ID, the test project ID and the project used to start emulators. The existing local project frizer-71224 is also supported if all three use that ID.

The smoke test verifies unauthenticated rejection, validation, ownership, repeat submissions, the prediction prerequisite, invitation opening, one-time continuation, three-user referral lineage in Firestore, and admin authorization. The smoke test uses loopback endpoints only; it creates synthetic records and a disposable test admin. Use the emulator UI to inspect data.

## Deployment

Confirm project permissions, authentication providers, billing/runtime support, Firestore rules, and the public app URL before deploying. Install dependencies and run lint, build and emulator tests first. Do not deploy the demo project or use real customer data in tests. Configure `VITE_PUBLIC_APP_URL` if hosting requires a canonical URL.

## Production release checklist (Windows/PowerShell)

The existing project is `frizer-71224`. The demo project `demo-frizer` is **local testing only**. No cloud release has been verified yet.

Before the first release, have the team's Firebase project owner confirm the target project, the chosen release branch/commit, billing permission, Firestore database location, and who may administer the app. In the [Firebase console](https://console.firebase.google.com/project/frizer-71224/overview):

- Confirm the app configuration matches `src/firebase.js`. Do not initialize another project or overwrite an existing configuration.
- Enable Email/Password (admin) and Anonymous (customer) sign-in in Authentication. Create the designated administrator's email/password account; use a unique password, not a Google account password.
- Confirm that the default Firestore database exists and its location matches the already provisioned database. If creating one, agree on the permanent location with the team first (the repository specifies `eur3`).
- Cloud Functions deployment requires the Blaze plan; obtain the project owner's approval before enabling billing. Configure budget alerts and review usage. Alerts are not a hard spending cap.
- Review existing Firestore rules, indexes, Functions and Hosting releases before replacing production resources. Do not use `--force` or delete existing cloud data to resolve a deployment conflict.

In a fresh PowerShell terminal, authenticate the Firebase CLI with an authorized Google account and verify the intended project appears:

```powershell
firebase login
firebase projects:list
git branch --show-current
git log -1 --oneline
git status --short
```

Use the agreed, clean release checkout. Do not discard unrelated team changes or publish credentials, .env secrets, emulator exports or real customer data to GitHub. Install the locked dependencies (Node.js 24), then:

```powershell
npm ci
npm --prefix functions ci
npm run lint
npm --prefix functions run lint
node --test tests/customerSession.test.js tests/nominationDraft.test.js
npm run build
```

Stop any running local emulators before running the automated isolated smoke test:

```powershell
$env:FRIZER_TEST_PROJECT="demo-frizer"
firebase emulators:exec --project demo-frizer --only auth,functions,firestore "node functions/test/smoke.cjs"
```

After **all** checks pass and the team confirms production deployment, publish the backend first, then the built website. Do not continue if either command fails.

```powershell
firebase deploy --project frizer-71224 --only firestore:rules,firestore:indexes,functions
firebase deploy --project frizer-71224 --only hosting
```

Use the Hosting URL printed by the second command. The default Firebase Hosting domain is expected to be `https://frizer-71224.web.app`; confirm it in the console rather than assuming it has been deployed. Invitation links use the deployed browser origin by default. Set `VITE_PUBLIC_APP_URL` before rebuilding only if a different, confirmed canonical HTTPS domain is required.

### Permanent administrator

The production admin uses an email/password Firebase Auth account **and** the server-issued `admin: true` custom claim. Console login by itself does not grant application admin access.

The existing `functions/scripts/grant-admin.cjs` supports the production project via authorized Firebase Admin SDK Application Default Credentials (ADC). Use a secure environment with an explicitly authorized identity (for example, approved service-account impersonation with the necessary Authentication permissions). Ordinary Firebase CLI login is not ADC. See [Firebase Admin SDK setup](https://firebase.google.com/docs/admin/setup) for supported credentials; the standard gcloud OAuth client has limitations for Firebase Authentication. Never share service-account keys, access tokens or passwords in chat or commit them to the repository.

In that authorized environment, confirm the email belongs to the intended real administrator, then run:

```powershell
Remove-Item Env:FIREBASE_AUTH_EMULATOR_HOST -ErrorAction SilentlyContinue
$env:GCLOUD_PROJECT="frizer-71224"
$env:ALLOW_PRODUCTION_ADMIN_GRANT="yes"
node functions/scripts/grant-admin.cjs admin@example.com
Remove-Item Env:ALLOW_PRODUCTION_ADMIN_GRANT -ErrorAction SilentlyContinue
```

Replace the example email with the approved administrator's real email. Sign in again at the deployed `/admin/login` to obtain a fresh token. Never grant this claim to ordinary customers or create an unauthenticated admin-grant endpoint.

### Verify the published release

- Open the returned HTTPS URL in a fresh browser. Check that feedback can be submitted, the nomination steps cannot be skipped, an invitation link opens from a separate browser profile, and the Bite Chain appears in the admin dashboard.
- Check the production Firestore collections and Functions logs. Use explicitly labeled synthetic test data and no actual customer's phone number. Never run the emulator smoke script against production.
- Verify that a logged-out visitor and an ordinary signed-in customer cannot access the administrative endpoint.
- Test administration in Arabic and English and on mobile. Keep the public deployment for controlled testing until the project owner has reviewed privacy/retention requirements, consent for nominated contacts, and abuse protection (including App Check). Per-account rate limits and max instance settings are not a guarantee against costs or abuse.

### Keep local demo data between development sessions

With the local suite already running, export test data from another terminal to a folder outside the repository:

```powershell
firebase emulators:export "$env:USERPROFILE\FRIZER-demo-data" --project demo-frizer
```

Confirm that export completed and the folder contains the manifest and Auth/Firestore export files before stopping the suite. If export fails, keep the suite running; inspect its terminal output and preserve any temporary export folders. Do not overwrite a good backup, commit exports, or stop the emulator until the data is backed up.

Stop the suite with Ctrl+C. On subsequent launches:

```powershell
firebase emulators:start --project demo-frizer --only auth,functions,firestore --import "$env:USERPROFILE\FRIZER-demo-data" --export-on-exit
```

This preserves the local test accounts and data on graceful shutdown; it does not migrate them to production. Do not commit the export directory.

## Limitations

WhatsApp opens a pre-filled message; sending or delivery is not confirmed by the application. Draft state is in memory and will be reset on refresh. App Check enforcement, verified recipient identities, a data-retention policy and production deployment are not verified. A deployed environment must be tested separately.
