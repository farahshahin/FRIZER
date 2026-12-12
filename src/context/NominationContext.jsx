import { createContext, useContext, useState } from "react";
const Context = createContext(null);
const initial = {rating:0,feedbackReasons:[],feedback:"",name:"",phone:"",reasons:[],reasonText:"",guesses:[],guessText:""};
export function NominationProvider({children}) {
 const [data,setData]=useState(initial);
 const update=patch=>setData(old=>({...old,...patch}));
 const reset=()=>setData(initial);
 return <Context.Provider value={{data,update,reset}}>{children}</Context.Provider>;
}
export function useNomination(){return useContext(Context);}
