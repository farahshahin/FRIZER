const {onCall, HttpsError} = require("firebase-functions/v2/https");
const {setGlobalOptions} = require("firebase-functions/v2");
const {initializeApp} = require("firebase-admin/app");
const {getFirestore, FieldValue} = require("firebase-admin/firestore");
const {randomBytes} = require("node:crypto");

initializeApp();
setGlobalOptions({region: "europe-west1", maxInstances: 10});
const db = getFirestore();
const now = () => FieldValue.serverTimestamp();
const DAY = 86400000;
async function limit(uid, action, max) {
  const day = Math.floor(Date.now() / DAY);
  const ref = db.collection("rateLimits").doc(uid + "_" + action + "_" + day);
  await db.runTransaction(async (tx) => {
    const snap = await tx.get(ref);
    const count = snap.exists ? snap.data().count : 0;
    if (count >= max) {
      throw new HttpsError("resource-exhausted", "Daily request limit");
    }
    tx.set(ref, {count: count + 1, expiresAt: new Date((day + 2) * DAY)});
  });
}
const fail = () => {
  throw new HttpsError("invalid-argument", "Invalid input");
};
function uidOf(req) {
  if (!req.auth) throw new HttpsError("unauthenticated", "Sign in first");
  return req.auth.uid;
}
function str(value, max) {
  if (typeof value !== "string" || value.length > max) fail();
  return value.trim();
}
function choices(value) {
  if (!Array.isArray(value) || value.length > 10) fail();
  return [...new Set(value.map((v) => str(v, 80)))];
}
function id(value) {
  const v = str(value, 80);
  if (!/^[a-zA-Z0-9_-]{16,80}$/.test(v)) fail();
  return v;
}
exports.saveFeedback = onCall(async (req) => {
  const uid = uidOf(req);
  await limit(uid, "saveFeedback", 30);
  const d = req.data || {};
  const key = id(d.id);
  if (!Number.isInteger(d.rating) || d.rating < 1 || d.rating > 5) fail();
  const ref = db.collection("feedbacks").doc(key);
  const customer = db.collection("customers").doc(uid);
  const payload = {
    ownerId: uid, rating: d.rating, reasons: choices(d.reasons),
    text: str(d.text, 2000), createdAt: now(),
  };
  await db.runTransaction(async (tx) => {
    const old = await tx.get(ref);
    if (old.exists) {
      if (old.data().ownerId !== uid) {
        throw new HttpsError("permission-denied", "Not your feedback");
      }
      return;
    }
    tx.create(ref, payload);
    tx.set(customer, {updatedAt: now()}, {merge: true});
  });
  return {id: key};
});
exports.createNomination = onCall(async (req) => {
  const uid = uidOf(req);
  await limit(uid, "createNomination", 30);
  const d = req.data || {};
  const key = id(d.id);
  const feedbackId = id(d.feedbackId);
  const name = str(d.name, 100);
  const phone = str(d.phone, 20);
  const reasons = choices(d.reasons);
  const reasonText = str(d.reasonText, 1000);
  if (!name || !/^\+[1-9]\d{7,14}$/.test(phone) ||
      (!reasons.length && !reasonText)) fail();
  const ref = db.collection("nominations").doc(key);
  await db.runTransaction(async (tx) => {
    const feedback = await tx.get(db.collection("feedbacks").doc(feedbackId));
    const old = await tx.get(ref);
    if (!feedback.exists || feedback.data().ownerId !== uid ||
        (old.exists && old.data().ownerId !== uid)) {
      throw new HttpsError("permission-denied", "Invalid ownership");
    }
    if (old.exists) return;
    let lineage = {chainId:key, parentNominationId:null, sourceInvitationId:null, depth:1};
    if (d.sourceInvitationId) {
      const token = id(d.sourceInvitationId);
      const invitationRef = db.collection("invitations").doc(token);
      const invitation = await tx.get(invitationRef);
      const inv = invitation.data();
      if (!inv || inv.openedBy !== uid || inv.ownerId === uid ||
          inv.status !== "opened" || !inv.expiresAt ||
          inv.expiresAt.toMillis() <= Date.now() || inv.continuedNominationId) {
        throw new HttpsError("failed-precondition", "Invitation cannot be continued");
      }
      const parent = await tx.get(db.collection("nominations").doc(inv.nominationId));
      if (!parent.exists || parent.data().ownerId !== inv.ownerId ||
          parent.data().invitationId !== token) {
        throw new HttpsError("failed-precondition", "Invalid parent");
      }
      lineage = {chainId:parent.data().chainId || parent.id,
        parentNominationId:parent.id, sourceInvitationId:token,
        depth:(parent.data().depth || 1)+1};
      tx.update(invitationRef, {continuedNominationId:key, continuedAt:now()});
    }
    tx.create(ref, {
      ...lineage,
      ownerId: uid, feedbackId, name, phone, reasons, reasonText,
      status: "created", createdAt: now(),
    });
  });
  return {id: key};
});
exports.savePrediction = onCall(async (req) => {
  const uid = uidOf(req);
  await limit(uid, "savePrediction", 30);
  const d = req.data || {};
  const ref = db.collection("nominations").doc(id(d.nominationId));
  const guesses = choices(d.guesses);
  const guessText = str(d.guessText, 1000);
  if (!guesses.length && !guessText) fail();
  await db.runTransaction(async (tx) => {
    const snap = await tx.get(ref);
    if (!snap.exists || snap.data().ownerId !== uid) {
      throw new HttpsError("permission-denied", "Not your nomination");
    }
    if (snap.data().invitationId) {
      throw new HttpsError("failed-precondition", "Invitation already created");
    }
    tx.update(ref, {guesses, guessText, status: "predicted", updatedAt: now()});
  });
  return {ok: true};
});
exports.createInvitation = onCall(async (req) => {
  const uid = uidOf(req);
  await limit(uid, "createInvitation", 30);
  const ref = db.collection("nominations").doc(id(req.data?.nominationId));
  return db.runTransaction(async (tx) => {
    const snap = await tx.get(ref);
    if (!snap.exists || snap.data().ownerId !== uid) {
      throw new HttpsError("permission-denied", "Not your nomination");
    }
    const d = snap.data();
    if (d.invitationId) return {token: d.invitationId};
    if (d.status !== "predicted") {
      throw new HttpsError("failed-precondition", "Prediction required");
    }
    const token = randomBytes(24).toString("hex");
    tx.create(db.collection("invitations").doc(token), {
      ownerId: uid, nominationId: ref.id, status: "created", createdAt: now(),
      expiresAt: new Date(Date.now() + 7 * DAY),
    });
    tx.update(ref, {invitationId: token, status: "invited"});
    return {token};
  });
});
exports.openInvitation = onCall(async (req) => {
  const uid = uidOf(req);
  await limit(uid, "openInvitation", 60);
  const ref = db.collection("invitations").doc(id(req.data?.token));
  return db.runTransaction(async (tx) => {
    const snap = await tx.get(ref);
    if (!snap.exists) throw new HttpsError("not-found", "Invitation not found");
    const d = snap.data();
    if (!d.expiresAt || d.expiresAt.toMillis() <= Date.now()) {
      throw new HttpsError("failed-precondition", "Invitation expired");
    }
    if (d.ownerId === uid) {
      throw new HttpsError("failed-precondition", "Cannot open your own invitation");
    }
    if (d.openedBy && d.openedBy !== uid) throw new HttpsError("permission-denied", "Invitation already claimed");
    if (d.status === "created") tx.update(ref, {status: "opened", openedAt: now(), openedBy: uid});
    return {status: d.status === "created" ? "opened" : d.status};
  });
});

exports.adminDashboard = onCall(async (req) => {
  if (!req.auth || req.auth.token.admin !== true ||
      req.auth.token.firebase?.sign_in_provider !== "password") {
    throw new HttpsError("permission-denied", "Admin required");
  }
  await limit(req.auth.uid, "adminDashboard", 120);
  const names = ["customers", "feedbacks", "nominations", "invitations"];
  const counts = await Promise.all(names.map(n => db.collection(n).count().get()));
  const ratings = await Promise.all([1,2,3,4,5].map(r =>
    db.collection("feedbacks").where("rating", "==", r).count().get()));
  const opened = await db.collection("invitations").where("status", "==", "opened").count().get();
  const recent = await db.collection("feedbacks").orderBy("createdAt", "desc").limit(50).get();
  const nominations = await db.collection("nominations").orderBy("createdAt", "desc").limit(50).get();
  const chainRows = await db.collection("nominations").orderBy("createdAt", "desc").limit(501).get();
  return {
    counts: Object.fromEntries(names.map((n,i) => [n, counts[i].data().count])),
    chainTruncated: chainRows.size > 500,
    chainRows: chainRows.docs.slice(0,500).map(s => {const d=s.data();return {id:s.id,chainId:d.chainId||s.id,parentNominationId:d.parentNominationId||null,depth:d.depth||1,name:d.name,status:d.status};}),
    ratings: ratings.map(s => s.data().count), opened: opened.data().count,
    feedbacks: recent.docs.map(s => { const d = s.data(); return {id:s.id, rating:d.rating, text:d.text, reasons:d.reasons, createdAt:d.createdAt?.toMillis() || null}; }),
    nominations: nominations.docs.map(s => { const d = s.data(); return {id:s.id, name:d.name, status:d.status, guesses:d.guesses || [], createdAt:d.createdAt?.toMillis() || null}; }),
  };
});
