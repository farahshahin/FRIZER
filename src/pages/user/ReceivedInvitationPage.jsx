import {useParams, Link} from "react-router-dom";
import {useNomination} from "../../context/NominationContext";
import {useState} from "react";
import {useLanguage} from "../../hooks/useFlowLanguage";
import {openInvitation} from "../../services/backend";
import useBackendSubmit from "../../hooks/useBackendSubmit";
import {StepShell} from "../../components/common/StepShell";
export default function ReceivedInvitationPage(){
 const {token}=useParams();
 const {update,reset}=useNomination();
 const {lang}=useLanguage();
 const {run,busy,error}=useBackendSubmit();
 const [opened,setOpened]=useState(false);
 const ar=lang==="ar";
 return <StepShell step={0} title={ar?"وصلتك دعوة من FRIZER!":"You received a FRIZER invitation!"}>
 {opened?<p>{ar?"تم تسجيل فتح الدعوة.":"Invitation opened."}</p>:<button className="btn-pop" disabled={busy} onClick={()=>run(async()=>{await openInvitation(token);reset();update({sourceInvitationId:token});setOpened(true);})}>{ar?"افتح الدعوة":"Open invitation"}</button>}
 {error&&<p role="alert" className="text-danger">{error}</p>}
 {opened&&<Link className="btn-pop d-block mt-4" to="/feedback?mode=nomination">{ar?"رشّح صديقًا وأكمل السلسلة":"Nominate a friend and continue the chain"}</Link>}
 <Link className="d-block mt-4" to="/">{ar?"الرئيسية":"Home"}</Link>
 </StepShell>;
}
