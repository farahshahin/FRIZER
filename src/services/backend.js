import { signInAnonymously } from "firebase/auth";
import { getFunctions, httpsCallable } from "firebase/functions";
import app, { auth } from "../firebase";

const functions = getFunctions(app, "europe-west1");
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
