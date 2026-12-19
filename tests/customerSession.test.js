import test from "node:test";
import assert from "node:assert/strict";
import { createCustomerBackend, isCustomerSessionExpired } from "../src/lib/customerSession.js";

const failure = code => Object.assign(new Error(code), {code});
function fixture({user = null, invoke} = {}) {
  const auth = {currentUser: user, authStateReady: async () => {}};
  const calls = {signIn: 0, signOut: 0, invoke: [], refresh: []};
  const fresh = {
    uid: "fresh-anonymous", isAnonymous: true,
    getIdToken: async force => { calls.refresh.push(force); return "fresh-token"; },
  };
  const call = createCustomerBackend({
    auth,
    signInAnonymously: async () => {
      calls.signIn += 1;
      auth.currentUser = fresh;
      return {user: fresh};
    },
    signOut: async () => { calls.signOut += 1; auth.currentUser = null; },
    invoke: async (name, data) => {
      calls.invoke.push({name, data, uid: auth.currentUser?.uid});
      return invoke ? invoke(name, data, calls.invoke.length) : {ok: true};
    },
  });
  return {auth, calls, call};
}

const staleUser = (isAnonymous = true) => ({
  uid: "old", isAnonymous,
  getIdToken: async () => { throw failure("auth/user-token-expired"); },
});

test("a stale anonymous session is automatically replaced for a new feedback", async () => {
  const {call, calls} = fixture({user: staleUser()});
  assert.deepEqual(await call("saveFeedback", {id: "same-id"}, {mayStart: true}), {ok: true});
  assert.equal(calls.signOut, 1);
  assert.equal(calls.signIn, 1);
  assert.deepEqual(calls.invoke, [{name: "saveFeedback", data: {id: "same-id"}, uid: "fresh-anonymous"}]);
});

test("a valid existing anonymous session is preserved", async () => {
  const {call, calls} = fixture({user: {
    uid: "existing", isAnonymous: true, getIdToken: async () => "valid",
  }});
  await call("createNomination", {});
  assert.equal(calls.signIn, 0);
  assert.equal(calls.signOut, 0);
  assert.equal(calls.invoke[0].uid, "existing");
});

test("a callable 401 retries once after the old token fails forced refresh", async () => {
  const {call, calls} = fixture({
    user: {uid: "old", isAnonymous: true, getIdToken: async force => {
      if (force) throw failure("auth/invalid-user-token");
      return "cached";
    }},
    invoke: (_name, _data, count) => {
      if (count === 1) throw failure("functions/unauthenticated");
      return {ok: true};
    },
  });
  await call("saveFeedback", {id: "stable"}, {mayStart: true});
  assert.equal(calls.signIn, 1);
  assert.deepEqual(calls.invoke.map(item => [item.uid, item.data.id]), [["old", "stable"], ["fresh-anonymous", "stable"]]);
});

test("a permissions failure is not retried or bypassed", async () => {
  const {call, calls} = fixture({
    user: {uid: "existing", isAnonymous: true, getIdToken: async () => "valid"},
    invoke: () => { throw failure("functions/permission-denied"); },
  });
  await assert.rejects(call("saveFeedback", {}, {mayStart: true}), {code: "functions/permission-denied"});
  assert.equal(calls.invoke.length, 1);
  assert.equal(calls.signIn, 0);
  assert.equal(calls.signOut, 0);
});

test("an expired password session never becomes an anonymous customer", async () => {
  const {call, calls} = fixture({user: staleUser(false)});
  await assert.rejects(call("saveFeedback", {}, {mayStart: true}), {code: "auth/user-token-expired"});
  assert.equal(calls.signIn, 0);
  assert.equal(calls.signOut, 0);
  assert.equal(calls.invoke.length, 0);
});

test("an already-started chain does not silently change owners", async () => {
  const {call, calls} = fixture({user: staleUser()});
  await assert.rejects(call("saveFeedback", {}, {mayStart: false}), isCustomerSessionExpired);
  assert.equal(calls.signOut, 1);
  assert.equal(calls.signIn, 0);
  assert.equal(calls.invoke.length, 0);
  await assert.rejects(call("createNomination", {}), isCustomerSessionExpired);
});

test("temporary network errors do not discard a session", async () => {
  const {call, calls} = fixture({user: {
    uid: "existing", isAnonymous: true,
    getIdToken: async () => { throw failure("auth/network-request-failed"); },
  }});
  await assert.rejects(call("saveFeedback", {}, {mayStart: true}), {code: "auth/network-request-failed"});
  assert.equal(calls.signOut, 0);
  assert.equal(calls.signIn, 0);
});

test("concurrent new customer operations share one anonymous sign-in", async () => {
  const {call, calls} = fixture();
  await Promise.all([
    call("saveFeedback", {}, {mayStart: true}),
    call("openInvitation", {}, {mayStart: true}),
  ]);
  assert.equal(calls.signIn, 1);
  assert.equal(calls.invoke.length, 2);
});

test("repeated callable authentication failure is reported after one retry", async () => {
  const {call, calls} = fixture({
    user: {uid: "existing", isAnonymous: true, getIdToken: async () => "valid"},
    invoke: () => { throw failure("functions/unauthenticated"); },
  });
  await assert.rejects(call("saveFeedback", {}, {mayStart: true}), {code: "functions/unauthenticated"});
  assert.equal(calls.invoke.length, 2);
  assert.equal(calls.signIn, 0);
  assert.equal(calls.signOut, 0);
});

test("a different account signing in during recovery is not signed out", async () => {
  const {auth, calls, call} = fixture();
  auth.currentUser = {uid: "old", isAnonymous: true, getIdToken: async () => {
    auth.currentUser = {uid: "admin", isAnonymous: false};
    throw failure("auth/user-token-expired");
  }};
  await assert.rejects(call("saveFeedback", {}, {mayStart: true}), isCustomerSessionExpired);
  assert.equal(auth.currentUser.uid, "admin");
  assert.equal(calls.signOut, 0);
  assert.equal(calls.signIn, 0);
});
