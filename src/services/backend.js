import { connectAuthEmulator, signInAnonymously, signOut } from "firebase/auth";
import { connectFunctionsEmulator, getFunctions, httpsCallable } from "firebase/functions";
import app, { auth } from "../firebase";
import { createCustomerBackend } from "../lib/customerSession";

const functions = getFunctions(app, "europe-west1");
if (import.meta.env.DEV && import.meta.env.VITE_USE_FIREBASE_EMULATORS === "true") {
  connectAuthEmulator(auth, "http://127.0.0.1:9099", {disableWarnings: true});
  connectFunctionsEmulator(functions, "127.0.0.1", 5001);
}

const call = createCustomerBackend({
  auth,
  signInAnonymously,
  signOut,
  invoke: async (name, payload) => (await httpsCallable(functions, name)(payload)).data,
});

export const saveFeedback = (data, {continueChain = false} = {}) =>
  call("saveFeedback", data, {mayStart: !continueChain});
export const createNomination = data => call("createNomination", data);
export const savePrediction = data => call("savePrediction", data);
export const createInvitation = nominationId => call("createInvitation", {nominationId});
export const openInvitation = token => call("openInvitation", {token}, {mayStart: true});
