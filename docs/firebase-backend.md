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

## Limitations

WhatsApp opens a pre-filled message; sending or delivery is not confirmed by the application. Draft state is in memory and will be reset on refresh. App Check enforcement, verified recipient identities, a data-retention policy and production deployment are not verified. A deployed environment must be tested separately.
