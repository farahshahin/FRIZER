import assert from "node:assert/strict";
import { initializeApp, deleteApp } from "firebase/app";
import { getAuth, connectAuthEmulator, signInAnonymously, signOut } from "firebase/auth";
import { createCustomerBackend } from "../src/lib/customerSession.js";
const app = initializeApp({apiKey: "fake-api-key", projectId: "demo-frizer-session", authDomain: "demo-frizer-session.firebaseapp.com"}, "session-integration");
const auth = getAuth(app);
connectAuthEmulator(auth, "http://127.0.0.1:9099", {disableWarnings: true});
try {
  const {user} = await signInAnonymously(auth);
  const token = await user.getIdToken();
  const r = await fetch("http://127.0.0.1:9099/identitytoolkit.googleapis.com/v1/accounts:delete?key=fake-api-key", {
    method: "POST", headers: {"Content-Type":"application/json"}, body: JSON.stringify({idToken: token}),
  });
  assert.ok(r.ok);
  assert.equal(auth.currentUser.uid,user.uid);
  let calls=0;
  const call=createCustomerBackend({auth,signInAnonymously,signOut,invoke:async()=>{
    calls++;
    if(auth.currentUser.uid===user.uid) throw Object.assign(new Error("Simulated callable 401"),{code:"functions/unauthenticated"});
    return auth.currentUser.uid;
  }});
  const uid=await call("saveFeedback",{id:"test"},{mayStart:true});
  assert.notEqual(uid,user.uid);
  assert.equal(auth.currentUser.uid,uid);
  assert.equal(calls,2);
  console.log("Real Auth Emulator: deleted anonymous user recovered without clearing browser storage.");
} finally {
  await deleteApp(app);
}
