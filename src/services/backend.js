import { connectAuthEmulator, signInAnonymously } from "firebase/auth";
import { connectFunctionsEmulator, getFunctions, httpsCallable } from "firebase/functions";
import app, { auth } from "../firebase";

const functions = getFunctions(app, "europe-west1");
if (import.meta.env.DEV && import.meta.env.VITE_USE_FIREBASE_EMULATORS === "true") {
  connectAuthEmulator(auth, "http://127.0.0.1:9099", {disableWarnings: true});
  connectFunctionsEmulator(functions, "127.0.0.1", 5001);
}
let signingIn;
async function ensureUser() {
  await auth.authStateReady();
  if (auth.currentUser) return auth.currentUser;
  signingIn ??= signInAnonymously(auth).then(r => r.user).finally(() => { signingIn = undefined; });
  return signingIn;
}
async function call(name, payload) {
  await ensureUser();
  return (await httpsCallable(functions, name)(payload)).data;
}
export const saveFeedback = data => call("saveFeedback", data);
export const createNomination = data => call("createNomination", data);
export const savePrediction = data => call("savePrediction", data);
export const createInvitation = nominationId => call("createInvitation", {nominationId});
export const openInvitation = token => call("openInvitation", {token});
