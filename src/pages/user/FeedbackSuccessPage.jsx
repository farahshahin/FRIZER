import {Navigate} from "react-router-dom";
import { Link } from "react-router-dom";
import { StepShell } from "../../components/common/StepShell";
import { useLanguage } from "../../hooks/useFlowLanguage";
import { useNomination } from "../../context/NominationContext";
export default function FeedbackSuccessPage() {
 const { lang } = useLanguage();
 const { data, reset } = useNomination();
 const ar = lang === "ar";
 if (!data.feedbackId) return <Navigate to="/feedback" replace/>;
 return <StepShell step={0} title={ar ? "شكرًا على تقييمك!" : "Thank you for your feedback!"}>
 <div className="text-center"><i className="bi bi-check-circle display-3 text-success" aria-hidden="true"/>
 <p className="flow-intro mt-4">{ar ? "رأيك بهمنا. تم حفظ تقييمك." : "Your opinion matters. Your feedback has been saved."}</p>
 <Link className="btn-pop mt-4" to="/" onClick={reset}>{ar ? "العودة للرئيسية" : "Back to home"}</Link></div>
 </StepShell>;
}
