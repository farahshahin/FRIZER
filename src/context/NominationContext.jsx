import { useState } from "react";
import { NominationContext } from "./nomination-context";
const initial = {sourceInvitationId:"",feedbackId:"",nominationId:"",feedbackComplete:false,nominationComplete:false,predictionComplete:false,rating:0,feedbackReasons:[],feedback:"",name:"",phone:"",reasons:[],reasonText:"",guesses:[],guessText:""};
export function NominationProvider({children}) {
 const [data,setData]=useState(initial);
 const update=patch=>setData(old=>({...old,...patch}));
 const reset=()=>setData(initial);
 return <NominationContext.Provider value={{data,update,reset}}>{children}</NominationContext.Provider>;
}
