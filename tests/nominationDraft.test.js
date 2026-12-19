import test from "node:test";
import assert from "node:assert/strict";
import {createNominationDraft, patchNominationDraft} from "../src/lib/nominationDraft.js";

test("a nomination draft preserves fields across form updates", () => {
  let data = {feedbackId: "test-feedback", sourceInvitationId: "test-invite", nominationDraft: createNominationDraft()};
  data = patchNominationDraft(data, {name: "Synthetic person", phone: "599000000"});
  data = patchNominationDraft(data, {dialCode: "+972", reasons: ["taste"]});
  data = patchNominationDraft(data, {reasonText: "Synthetic draft"});
  assert.deepEqual(data.nominationDraft, {name: "Synthetic person", phone: "599000000", dialCode: "+972", reasons: ["taste"], reasonText: "Synthetic draft"});
  assert.equal(data.feedbackId, "test-feedback");
  assert.equal(data.sourceInvitationId, "test-invite");
});

test("editing a draft does not modify the committed nomination or its step flags", () => {
  const data = {name: "Saved name", phone: "+970599000000", nominationId: "saved-id", nominationComplete: true, predictionComplete: true, nominationDraft: createNominationDraft()};
  const next = patchNominationDraft(data, {name: "Draft", phone: "599000001"});
  assert.equal(next.name, data.name);
  assert.equal(next.phone, data.phone);
  assert.equal(next.nominationId, data.nominationId);
  assert.equal(next.nominationComplete, true);
  assert.equal(next.predictionComplete, true);
  assert.equal(data.nominationDraft.name, "");
});

test("new flows have independent empty drafts", () => {
  const one = createNominationDraft();
  const two = createNominationDraft();
  assert.notEqual(one, two);
  assert.notEqual(one.reasons, two.reasons);
  assert.deepEqual(two, {name: "", phone: "", dialCode: "+970", reasons: [], reasonText: ""});
});
