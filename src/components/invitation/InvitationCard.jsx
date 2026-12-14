import {createInvitation} from "../../services/backend";
import useBackendSubmit from "../../hooks/useBackendSubmit";
import sandwich from "../../assets/frizer-sandwich.webp";
import {useState} from "react";
import {Link} from "react-router-dom";
import {StepShell} from "../common/StepShell";
import {useLanguage} from "../../hooks/useFlowLanguage";
import {useNomination} from "../../context/NominationContext";
import {buildInviteMessage,buildWhatsAppLink,INVITE_COPY,isValidPhone} from "../../lib/whatsapp";
const asset="https://wait-for-the-green-light.lovable.app/__l5e/assets-v1/";
export default function InvitationCard(){
 const {run,busy,error}=useBackendSubmit(); const [inviteUrl,setInviteUrl]=useState('');
 const {data}=useNomination();const {t,lang}=useLanguage();const [sent,setSent]=useState(false);
 const name=data.name.trim(),ready=!!name&&isValidPhone(data.phone),copy=INVITE_COPY[lang];
 function send(){if(!ready)return;run(async()=>{const result=await createInvitation(data.nominationId);setInviteUrl(buildWhatsAppLink(data.phone,buildInviteMessage(name,lang)+"\n"+window.location.origin+"/invitation/"+result.token));});}
 if(sent)return <section className="flow-section" lang={lang} dir={lang==="ar"?"rtl":"ltr"}><div className="flow-inner text-center"><div className="flow-celebrate">🎉</div><h1>{lang==="ar"?"تم فتح WhatsApp":"WhatsApp opened"}</h1><p className="flow-intro">{lang==="ar"?"أكمل الإرسال داخل واتساب. النقاط التالية للعرض فقط.":"Complete sending in WhatsApp. Points below are a preview only."}</p><div className="flow-reward"><h2><bdi dir="ltr">50 / 100</bdi> {t.sent.unit}</h2><div className="progress" role="progressbar" aria-label={t.sent.progress} aria-valuenow={50} aria-valuemin={0} aria-valuemax={100}><div className="progress-bar" style={{width:"50%"}}/></div><p>{t.sent.remaining(50)}</p></div><a className="btn-pop mt-4" href="https://enroll2.brand-wallet.com/qRpIB7fvDX" target="_blank" rel="noreferrer">{t.sent.wallet}</a></div></section>;
 return <StepShell step={4} wide title={t.invite.title} intro={t.invite.intro}><div className="flow-ticket-wrap"><button type="button" className="flow-ticket" disabled={!ready || busy} onClick={send} aria-label={t.invite.cardLabel}><img className="flow-sandwich" src={sandwich} alt={t.invite.sandwichAlt}/><div className="flow-ticket-body"><img className="flow-white-logo" src={asset+"1e0c0888-7830-4ace-a3c3-6b7e1d544f04/frizer-logo-white.png"} alt="FRIZER"/><h2><bdi>{name||t.invite.namePlaceholder}</bdi> 👀</h2><p><strong>{copy.nominated}</strong></p><p>{copy.notRegular}</p><p>{copy.decided[0]}<br/>{copy.decided[1]}</p><p><strong>{copy.ready}</strong></p><p>{copy.press[0]}<br/>{copy.press[1]}</p></div><div className="flow-ticket-footer"><strong>{t.invite.cardFooter}</strong><span>{t.invite.stamp[0]}<br/>{t.invite.stamp[1]}</span></div></button><button type="button" className="btn-pop w-100 mt-5" disabled={!ready} onClick={send}>{t.invite.send}</button>{error&&<p role="alert" className="text-danger">{error}</p>}{inviteUrl&&<a className="btn-pop mt-3" href={inviteUrl} target="_blank" rel="noopener noreferrer" onClick={()=>setSent(true)}>{lang==="ar"?"فتح واتساب وإرسال الرابط":"Open WhatsApp and send link"}</a>}{!ready&&<p className="text-center mt-3">{t.invite.notReady} <Link to="/nomination">{t.invite.notReadyLink}</Link></p>}</div></StepShell>;
}
