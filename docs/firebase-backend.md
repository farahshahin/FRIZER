# Firebase backend preview
Project: frizer-71224. Callable region: europe-west1.
## Collections
- customers/{uid}: updatedAt
- feedbacks/{uuid}: ownerId, rating, reasons, text, createdAt
- nominations/{uuid}: ownerId, feedbackId, name, phone, reasons, reasonText, guesses, guessText, status, invitationId, timestamps
- invitations/{random token}: ownerId, nominationId, status, timestamps. No direct client access.
- rewards: reserved; no award logic enabled until redemption and reward policy are agreed.
## Setup
Enable Anonymous sign-in in Firebase Console. Confirm project permissions and billing/runtime support. Install root and functions dependencies. Run npm run build and functions lint. Test with a separate Firebase project or emulators before production. Deploy rules first to close public access, then functions and hosting after verification. Never use real customer data for tests.
## Verification
Test unauthenticated callable rejection, ownership checks, invalid input, repeated submissions, direct Firestore write denial, prediction prerequisite, invitation token opening, and Arabic/English error states. Check refresh behavior: draft context is still in memory.
## Limitations
No confirmed WhatsApp delivery, acceptance, redemption, real rewards, rate limiting per user, App Check enforcement, retention policy or BrandWallet integration. No production deployment performed. Root server-only dependencies remain until lockfile can be regenerated with npm.
