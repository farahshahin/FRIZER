const assert = require("node:assert/strict");
const {randomUUID} = require("node:crypto");
const {initializeApp, deleteApp} = require("firebase-admin/app");
const {getAuth} = require("firebase-admin/auth");
const {getFirestore} = require("firebase-admin/firestore");

// All test traffic is restricted to loopback. Never point this test at production.
const project = process.env.FRIZER_TEST_PROJECT || "frizer-71224";
process.env.FIREBASE_AUTH_EMULATOR_HOST = "127.0.0.1:9099";
process.env.FIRESTORE_EMULATOR_HOST = "127.0.0.1:8080";
const adminApp = initializeApp({projectId: project});
const auth = getAuth(adminApp);
const db = getFirestore(adminApp);
const authBase = "http://127.0.0.1:9099/identitytoolkit.googleapis.com/v1/";
const base = "http://127.0.0.1:5001/" + project + "/europe-west1/";

async function authRequest(method, data) {
  const r = await fetch(authBase + method + "?key=fake-api-key", {
    method: "POST",
    signal: AbortSignal.timeout(20000),
    headers: {"Content-Type": "application/json"},
    body: JSON.stringify({...data, returnSecureToken: true}),
  });
  const body = await r.json();
  assert.equal(r.ok, true, JSON.stringify(body));
  return body;
}

async function user() {
  return authRequest("accounts:signUp", {});
}

async function call(name, data, token, expected = 200) {
  const headers = {"Content-Type": "application/json"};
  if (token) headers.Authorization = "Bearer " + token;
  const r = await fetch(base + name, {
    method: "POST",
    signal: AbortSignal.timeout(20000),
    headers,
    body: JSON.stringify({data}),
  });
  const body = await r.json();
  assert.equal(r.status, expected, name + ": " + JSON.stringify(body));
  return body.result;
}

async function feedback(token) {
  const id = randomUUID();
  await call("saveFeedback", {id, rating: 5, reasons: [], text: "Synthetic test"}, token);
  return id;
}

function nomination(feedbackId, name, sourceInvitationId) {
  return {
    id: randomUUID(), feedbackId, name, phone: "+15550100000",
    reasons: ["taste"], reasonText: "", ...(sourceInvitationId ? {sourceInvitationId} : {}),
  };
}

async function invite(nominationId, token) {
  await call("savePrediction", {nominationId, guesses: ["taste"], guessText: ""}, token);
  return (await call("createInvitation", {nominationId}, token)).token;
}

async function main() {
  const [a, b, c] = await Promise.all([user(), user(), user()]);
  const feedbackId = randomUUID();
  const rating = {id: feedbackId, rating: 5, reasons: [], text: "Synthetic test"};
  await call("saveFeedback", rating, null, 401);
  await call("saveFeedback", {...rating, rating: 9}, a.idToken, 400);
  await call("saveFeedback", rating, a.idToken);
  await call("saveFeedback", rating, a.idToken);

  const first = nomination(feedbackId, "Synthetic A");
  await call("createNomination", first, b.idToken, 403);
  await call("createNomination", first, a.idToken);
  await call("createInvitation", {nominationId: first.id}, a.idToken, 400);
  const firstToken = await invite(first.id, a.idToken);
  assert.equal((await call("createInvitation", {nominationId: first.id}, a.idToken)).token, firstToken);
  await call("openInvitation", {token: firstToken}, a.idToken, 400);
  assert.equal((await call("openInvitation", {token: firstToken}, b.idToken)).status, "opened");
  await call("openInvitation", {token: firstToken}, c.idToken, 403);

  const second = nomination(await feedback(b.idToken), "Synthetic B", firstToken);
  await call("createNomination", second, b.idToken);
  await call("createNomination", second, b.idToken); // retry remains idempotent
  await call("createNomination", {...second, id: randomUUID()}, b.idToken, 400);
  const secondToken = await invite(second.id, b.idToken);
  assert.equal((await call("openInvitation", {token: secondToken}, c.idToken)).status, "opened");
  const third = nomination(await feedback(c.idToken), "Synthetic C", secondToken);
  await call("createNomination", third, c.idToken);

  const chain = [first, second, third];
  for (let i = 0; i < chain.length; i++) {
    const snap = await db.collection("nominations").doc(chain[i].id).get();
    assert.equal(snap.exists, true);
    const doc = snap.data();
    assert.equal(doc.chainId, first.id);
    assert.equal(doc.parentNominationId, i ? chain[i - 1].id : null);
    assert.equal(doc.depth, i + 1);
  }
  assert.equal((await db.collection("invitations").doc(firstToken).get()).data().continuedNominationId, second.id);
  assert.equal((await db.collection("invitations").doc(secondToken).get()).data().continuedNominationId, third.id);
  console.log("Customer flow and three-user Bite Chain passed");

  // No unauthenticated, anonymous or ordinary password user may view admin data.
  await call("adminDashboard", {}, null, 403);
  await call("adminDashboard", {}, a.idToken, 403);
  const email = "smoke-" + randomUUID() + "@example.invalid";
  const password = randomUUID() + "Aa1!";
  const ordinary = await authRequest("accounts:signUp", {email, password});
  await call("adminDashboard", {}, ordinary.idToken, 403);
  await auth.setCustomUserClaims(ordinary.localId, {admin: true});
  const signedIn = await authRequest("accounts:signInWithPassword", {email, password});
  const dashboard = await call("adminDashboard", {}, signedIn.idToken);
  for (const item of chain) {
    assert.ok(dashboard.chainRows.some(row => row.id === item.id && row.chainId === first.id));
  }
  console.log("Admin authentication and dashboard authorization passed");
  console.log("Smoke tests passed");
}

main()
  .catch(error => {
    console.error("Smoke tests failed. Verify Auth (9099), Functions (5001), and Firestore (8080) emulators are running for", project);
    console.error(error);
    process.exitCode = 1;
  })
  .finally(() => deleteApp(adminApp));
