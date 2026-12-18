import BiteChain from "./BiteChain";
import { useEffect, useState } from "react";
import { onIdTokenChanged, signInWithEmailAndPassword, signOut } from "firebase/auth";
import { getFunctions, httpsCallable } from "firebase/functions";
import { Navigate, useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import app, { auth } from "../../firebase";
import "../../services/backend";
import "./admin.css";

export default function AdminPage({login = false}) {
  const {i18n} = useTranslation();
  const ar = i18n.language.startsWith("ar");
  const t = (a,b) => ar ? a : b;
  const navigate = useNavigate();
  const [role,setRole] = useState(null);
  const [email,setEmail] = useState("");
  const [password,setPassword] = useState("");
  const [busy,setBusy] = useState(false);
  const [error,setError] = useState("");
  const [data,setData] = useState(null);
  useEffect(() => {
    let active = true, version = 0;
    const unsub = onIdTokenChanged(auth, async user => {
      const v = ++version;
      let allowed = false;
      try {
        const token = user && await user.getIdTokenResult();
        allowed = token?.claims.admin === true && token.signInProvider === "password";
      } catch { /* deny on failure */ }
      if (active && v === version) {setRole(allowed); if (!allowed) setData(null);}
    });
    return () => {active=false; unsub();};
  },[]);
  async function submit(e) {
    e.preventDefault(); if(busy) return;
    setBusy(true); setError("");
    try {
      const {user} = await signInWithEmailAndPassword(auth,email,password);
      const token = await user.getIdTokenResult(true);
      if(token.claims.admin !== true || token.signInProvider !== "password") {
        await signOut(auth); throw new Error("Forbidden");
      }
      navigate("/admin/dashboard",{replace:true});
    } catch {setError(t("تعذر الدخول أو لا تملك صلاحية الإدارة","Sign-in failed or admin access denied"));}
    finally {setBusy(false);}
  }
  useEffect(() => {
    if(login || role !== true) return;
    let active=true;
    httpsCallable(getFunctions(app,"europe-west1"),"adminDashboard")({})
      .then(r=>{if(active)setData(r.data);})
      .catch(()=>{if(active)setError(ar ? "تعذر تحميل البيانات" : "Unable to load data");});
    return ()=>{active=false;};
  },[role,login,ar]);
  if(role===null) return <main className="fr-admin">{t("جار التحميل","Loading")}</main>;
  if(login && role) return <Navigate to="/admin/dashboard" replace/>;
  if(!login && !role) return <Navigate to="/admin/login" replace/>;
  const labels={customers:t("الزبائن","Customers"),feedbacks:t("التقييمات","Feedbacks"),nominations:t("الترشيحات","Nominations"),invitations:t("الدعوات","Invitations")};
  const total=data?.ratings.reduce((a,b)=>a+b,0)||0;
  return <main className="fr-admin" dir={ar?"rtl":"ltr"}>
    <header><strong>FRIZER / ADMIN</strong><button onClick={()=>i18n.changeLanguage(ar?"en":"ar")}>{ar?"English":"العربية"}</button>{role&&<button onClick={async()=>{try{await signOut(auth);navigate("/admin/login",{replace:true});}catch{setError(t("تعذر تسجيل الخروج","Logout failed"));}}}>{t("خروج","Logout")}</button>}</header>
    {error&&<p role="alert">{error}</p>}
    {login?<form onSubmit={submit} className="fr-admin-panel">
      <h1>{t("دخول الإدارة","Admin login")}</h1>
      <label>{t("البريد الإلكتروني","Email")}<input type="email" autoComplete="username" required value={email} onChange={e=>setEmail(e.target.value)}/></label>
      <label>{t("كلمة المرور","Password")}<input type="password" autoComplete="current-password" required value={password} onChange={e=>setPassword(e.target.value)}/></label>
      <button disabled={busy}>{busy?t("جار الدخول","Signing in"):t("دخول","Sign in")}</button>
    </form>:<><h1>{t("لوحة الإدارة","Dashboard")}</h1>{!data&&!error&&<p>{t("جار التحميل","Loading")}</p>}{data&&<>
      <section className="fr-admin-grid">{Object.entries(data.counts).map(([k,v])=><article key={k}><span>{labels[k]}</span><h2>{v}</h2></article>)}<article>{t("الدعوات المفتوحة","Opened invitations")}<h2>{data.opened}</h2></article><article>{t("متوسط التقييم","Average rating")}<h2>{total?(data.ratings.reduce((a,b,i)=>a+b*(i+1),0)/total).toFixed(2):"—"}</h2></article></section>
      <BiteChain rows={data.chainRows} truncated={data.chainTruncated} ar={ar}/>
      <section className="fr-admin-panel"><h2>{t("توزيع التقييمات","Rating distribution")}</h2>{data.ratings.map((n,i)=><div className="fr-admin-bar" key={i}><span>{i+1} ★</span><progress max={Math.max(total,1)} value={n}/><span>{n}</span></div>)}</section>
      <section className="fr-admin-panel"><h2>{t("آخر 50 تقييم","Latest 50 feedbacks")}</h2>{data.feedbacks.map(f=><article key={f.id}><strong>{f.rating} ★</strong><p>{f.text||"—"}</p><small>{f.reasons?.join(", ")}</small></article>)}</section>
      <section className="fr-admin-panel"><h2>{t("آخر 50 ترشيح","Latest 50 nominations")}</h2>{data.nominations.map(n=><article key={n.id}><strong>{n.name}</strong> — {n.status}<p>{n.guesses.join(", ")}</p></article>)}</section>
    </>}</>}
  </main>;
}
