import { useContext } from "react";
import { NominationContext } from "../context/nomination-context";

export function useNomination() {
  const context = useContext(NominationContext);
  if (!context) throw new Error("useNomination requires NominationProvider");
  return context;
}
