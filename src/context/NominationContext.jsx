import { useState } from "react";
import { NominationContext } from "./nomination-context";
import { createNominationDraft, patchNominationDraft } from "../lib/nominationDraft";
const initial = {sourceInvitationId:"",feedbackId:"",nominationId:"",feedbackComplete:false,nominationComplete:false,predictionComplete:false,rating:0,feedbackReasons:[],feedback:"",name:"",phone:"",reasons:[],reasonText:"",guesses:[],guessText:"",nominationDraft:createNominationDraft()};
export function NominationProvider({children}) {
 const [data,setData]=useState(initial);
 const update=patch=>setData(old=>({...old,...patch}));
 const updateNominationDraft=patch=>setData(old=>patchNominationDraft(old,patch));
 const reset=()=>setData({...initial,nominationDraft:createNominationDraft()});
 return <NominationContext.Provider value={{data,update,updateNominationDraft,reset}}>{children}</NominationContext.Provider>;
}
