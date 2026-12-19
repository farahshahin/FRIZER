// Recover invalid anonymous Firebase sessions without changing an authenticated
// administrator's identity or retrying operations that fail authorization.
const invalidSessionCodes = new Set([
  "auth/user-token-expired",
  "auth/invalid-user-token",
  "auth/user-not-found",
  "auth/invalid-refresh-token",
]);

export function isCustomerSessionExpired(error) {
  return error?.code === "frizer/customer-session-expired";
}

function sessionExpired() {
  return Object.assign(new Error("The customer session expired. Restart the nomination."), {
    code: "frizer/customer-session-expired",
  });
}

export function createCustomerBackend({auth, signInAnonymously, signOut, invoke}) {
  // Serialize auth changes so simultaneous requests cannot create competing users
  // or sign out a different user while another operation is recovering.
  let sessionQueue = Promise.resolve();
  function prepareSession(mayStart, previousUser) {
    const task = sessionQueue.then(async () => {
      await auth.authStateReady();
      const user = auth.currentUser;

      if (previousUser && user && user.uid !== previousUser.uid) {
        throw sessionExpired();
      }
      if (!user) {
        if (!mayStart) throw sessionExpired();
        return (await signInAnonymously(auth)).user;
      }

      try {
        // Validate the cached session before the callable SDK attaches its token.
        await user.getIdToken(Boolean(previousUser));
        return user;
      } catch (error) {
        if (!user.isAnonymous || !invalidSessionCodes.has(error?.code)) throw error;

        // Firebase may already have cleared an invalid user. Never sign out a
        // different user (especially an admin who signed in meanwhile).
        const current = auth.currentUser;
        if (current && (current.uid !== user.uid || !current.isAnonymous)) throw sessionExpired();
        if (current) await signOut(auth);
        if (!mayStart) throw sessionExpired();
        return (await signInAnonymously(auth)).user;
      }
    });
    sessionQueue = task.catch(() => {});
    return task;
  }

  return async function call(name, payload, {mayStart = false} = {}) {
    const user = await prepareSession(mayStart);
    try {
      return await invoke(name, payload);
    } catch (error) {
      // Only an authentication failure may trigger one retry. Ownership and
      // permission-denied errors are always propagated unchanged.
      if (!user.isAnonymous || error?.code !== "functions/unauthenticated") throw error;
      await prepareSession(mayStart, user);
      return invoke(name, payload);
    }
  };
}
