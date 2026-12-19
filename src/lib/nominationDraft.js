// Keep the unsubmitted form separate from the server-confirmed nomination.
export function createNominationDraft() {
  return {name: "", phone: "", dialCode: "+970", reasons: [], reasonText: ""};
}

export function patchNominationDraft(data, patch) {
  return {...data, nominationDraft: {...data.nominationDraft, ...patch}};
}
