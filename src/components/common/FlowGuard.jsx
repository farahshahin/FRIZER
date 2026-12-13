import { Navigate } from "react-router-dom";
import { useNomination } from "../../context/NominationContext";
import { isValidPhone } from "../../lib/whatsapp";
export default function FlowGuard({ step, children }) {
  const { data } = useNomination();
  if (!data.feedbackComplete) return <Navigate to="/feedback?mode=nomination" replace />;
  if (step >= 3 && (!data.nominationComplete || !data.name.trim() || !isValidPhone(data.phone))) return <Navigate to="/nomination" replace />;
  if (step >= 4 && (!data.predictionComplete || (!data.guesses.length && !data.guessText.trim()))) return <Navigate to="/guess" replace />;
  return children;
}
