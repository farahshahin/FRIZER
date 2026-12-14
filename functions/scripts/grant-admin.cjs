const {initializeApp, applicationDefault} = require("firebase-admin/app");
const {getAuth} = require("firebase-admin/auth");
async function main() {
  const email = process.argv[2];
  if (!email || !process.env.GCLOUD_PROJECT) throw new Error("Provide email and GCLOUD_PROJECT");
  const projectId = process.env.GCLOUD_PROJECT;
  if (!process.env.FIREBASE_AUTH_EMULATOR_HOST && process.env.ALLOW_PRODUCTION_ADMIN_GRANT !== "yes") throw new Error("Explicit production approval required");
  initializeApp(process.env.FIREBASE_AUTH_EMULATOR_HOST ? {projectId} : {projectId, credential:applicationDefault()});
  const auth = getAuth();
  const user = await auth.getUserByEmail(email);
  if (!user.providerData.some(p => p.providerId === "password")) throw new Error("Password account required");
  await auth.setCustomUserClaims(user.uid, {...user.customClaims, admin:true});
  console.log("Admin granted. Sign in again.");
}
main().catch(e=>{console.error(e.message);process.exitCode=1;});
