
import {
  connectAuthEmulator,
  signInAnonymously,
  signOut,
} from "firebase/auth";

import app, {auth} from "../firebase";
import {createCustomerBackend} from "../lib/customerSession";

const BACKEND_URL = import.meta.env.VITE_BACKEND_URL?.replace(/\/+$/, "");

if (!BACKEND_URL) {
  throw new Error("VITE_BACKEND_URL is missing");
}

if (
    import.meta.env.DEV &&
    import.meta.env.VITE_USE_FIREBASE_EMULATORS === "true"
) {
  connectAuthEmulator(
      auth,
      "http://127.0.0.1:9099",
      {disableWarnings: true},
  );
}

const call = createCustomerBackend({
  auth,
  signInAnonymously,
  signOut,

  invoke: async (name, payload) => {
    const user = auth.currentUser;

    if (!user) {
      const error = new Error("Sign in first");
      error.code = "functions/unauthenticated";
      throw error;
    }

    const token = await user.getIdToken();

    let response;

    try {
      response = await fetch(`${BACKEND_URL}/${name}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`,
        },
        body: JSON.stringify(payload || {}),
      });
    } catch {
      const error = new Error("Cannot connect to the backend");
      error.code = "functions/unavailable";
      throw error;
    }

    const result = await response.json().catch(() => ({}));

    if (!response.ok) {
      const code = result.error?.code || "internal";
      const message = result.error?.message || "Backend request failed";

      const error = new Error(message);
      error.code = `functions/${code}`;
      throw error;
    }

    return result;
  },
});

export const saveFeedback = (
    data,
    {continueChain = false} = {},
) => call("saveFeedback", data, {
  mayStart: !continueChain,
});

export const createNomination = (data) =>
    call("createNomination", data);

export const savePrediction = (data) =>
    call("savePrediction", data);

export const createInvitation = (nominationId) =>
    call("createInvitation", {nominationId});

export const openInvitation = (token) =>
    call("openInvitation", {token}, {mayStart: true});

export const adminDashboard = () =>
    call("adminDashboard");
