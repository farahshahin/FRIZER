const assert = require("node:assert/strict");
const project = "frizer-71224";
const auth = "http://127.0.0.1:9099/identitytoolkit.googleapis.com/v1/accounts:signUp?key=fake-api-key";
const base = "http://127.0.0.1:5001/" + project + "/europe-west1/";
async function user() {
  const r = await fetch(auth, {method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({returnSecureToken:true})});
  assert.equal(r.ok,true);
  return (await r.json()).idToken;
}
async function call(name,data,token,expected=200) {
  const headers={"Content-Type":"application/json"};
  if(token) headers.Authorization="Bearer "+token;
  const r=await fetch(base+name,{method:"POST",headers,body:JSON.stringify({data})});
  const body=await r.json();
  assert.equal(r.status,expected,JSON.stringify(body));
  return body.result;
}
async function main(){
  const a=await user(), b=await user();
  const feedbackId=crypto.randomUUID(), nominationId=crypto.randomUUID();
  const feedback={id:feedbackId,rating:5,reasons:[],text:"Synthetic test"};
  await call("saveFeedback",feedback,null,401);
  await call("saveFeedback",{...feedback,rating:9},a,400);
  await call("saveFeedback",feedback,a);
  await call("saveFeedback",feedback,a);
  const nomination={id:nominationId,feedbackId,name:"Test",phone:"+15550100000",reasons:["taste"],reasonText:""};
  await call("createNomination",nomination,b,403);
  await call("createNomination",nomination,a);
  await call("createInvitation",{nominationId},a,400);
  await call("savePrediction",{nominationId,guesses:["taste"],guessText:""},a);
  const first=await call("createInvitation",{nominationId},a);
  const second=await call("createInvitation",{nominationId},a);
  assert.equal(first.token,second.token);
  await call("openInvitation",{token:first.token},a,400);
  assert.equal((await call("openInvitation",{token:first.token},b)).status,"opened");
  console.log("Smoke tests passed");
}
main().catch(e=>{console.error(e);process.exitCode=1;});
