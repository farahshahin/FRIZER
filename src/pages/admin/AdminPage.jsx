import { useEffect, useState } from "react";
import { onIdTokenChanged, signInWithEmailAndPassword, signOut } from "firebase/auth";
import { getFunctions, httpsCallable } from "firebase/functions";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import app, { auth } from "../../firebase";
import "../../services/backend";
import EnglishLogo from "../../assets/english.png";
import ArabicLogo from "../../assets/arabic.png";
import { translations } from "../../lib/flowTranslations";
import BiteChain from "./BiteChain";
import "./admin.css";

function AdminHeader({ ar, t, onLanguage, onLogout, busy }) {
  return (
    <header className="fr-admin-header">
      <div className="fr-admin-header-inner">
        <div className="fr-admin-brand">
          <img src={ar ? ArabicLogo : EnglishLogo} alt="FRIZER" />
          <span>{t("الإدارة", "Admin")}</span>
        </div>
        <div className="fr-admin-actions">
          <button className="fr-admin-secondary" type="button" onClick={onLanguage}
            aria-label={ar ? "Change language to English" : "تغيير اللغة للعربية"}>
            <i className="bi bi-globe2" aria-hidden="true" />
            {ar ? "English" : "العربية"}
          </button>
          {onLogout ? (
            <button className="fr-admin-secondary" type="button" onClick={onLogout} disabled={busy}>
              <i className="bi bi-box-arrow-right" aria-hidden="true" />
              {t("تسجيل الخروج", "Log out")}
            </button>
          ) : (
            <Link to="/" className="fr-admin-secondary">
              <i className="bi bi-house" aria-hidden="true" />
              {t("الرئيسية", "Home")}
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}

function MetricCard({ label, value, icon }) {
  return (
    <article className="fr-admin-metric">
      <span className="fr-admin-metric-icon"><i className={`bi bi-${icon}`} aria-hidden="true" /></span>
      <span className="fr-admin-metric-label">{label}</span>
      <strong>{value}</strong>
    </article>
  );
}

function ChoiceLabels({ values, options }) {
  return values?.length ? (
    <div className="fr-admin-tags">
      {values.map((value, index) => (
        <span key={`${value}-${index}`}>{options.find(option => option.id === value)?.label || value}</span>
      ))}
    </div>
  ) : null;
}

function Dashboard({ data, ar, t }) {
  const copy = translations[ar ? "ar" : "en"];
  const statusLabels = {
    created: t("تم الترشيح", "Nominated"),
    predicted: t("تم التوقع", "Prediction saved"),
    invited: t("الدعوة جاهزة", "Invitation created"),
  };
  const total = data.ratings.reduce((a, b) => a + b, 0);
  const average = total ? (data.ratings.reduce((a, b, i) => a + b * (i + 1), 0) / total).toFixed(2) : "—";
  const metrics = [
    [t("الزبائن", "Customers"), data.counts.customers, "people"],
    [t("التقييمات", "Feedback"), data.counts.feedbacks, "chat-heart"],
    [t("الترشيحات", "Nominations"), data.counts.nominations, "person-plus"],
    [t("الدعوات", "Invitations"), data.counts.invitations, "send"],
    [t("الدعوات المفتوحة", "Opened invitations"), data.opened, "envelope-open"],
    [t("متوسط التقييم", "Average rating"), average, "star"],
  ];
  return (
    <>
      <section className="fr-admin-grid" aria-label={t("الإحصائيات", "Statistics")}>
        {metrics.map(([label, value, icon]) => <MetricCard key={icon} label={label} value={value} icon={icon} />)}
      </section>
      <div className="fr-admin-overview">
        <BiteChain rows={data.chainRows} truncated={data.chainTruncated} ar={ar} statusLabels={statusLabels} />
        <section className="fr-admin-panel">
          <h2>{t("توزيع التقييمات", "Rating distribution")}</h2>
          <div className="fr-admin-rating-summary"><strong>{average}</strong><i className="bi bi-star-fill" aria-hidden="true" /><span dir="ltr">/ 5</span></div>
          {[...data.ratings].reverse().map((n, i) => (
            <div className="fr-admin-bar" key={i}>
              <span>{5 - i} <i className="bi bi-star-fill" aria-hidden="true" /></span>
              <progress max={Math.max(total, 1)} value={n} aria-label={t(`تقييم ${5-i} نجوم`, `${5-i}-star ratings`)} />
              <span>{n}</span>
            </div>
          ))}
          {!total && <p className="fr-admin-muted">{t("لا توجد تقييمات بعد", "No feedback yet")}</p>}
        </section>
      </div>
      <div className="fr-admin-recent">
        <section className="fr-admin-panel">
          <h2>{t("آخر 50 تقييم", "Latest 50 feedback entries")}</h2>
          {!data.feedbacks.length && <p className="fr-admin-muted">{t("لا توجد تقييمات بعد", "No feedback yet")}</p>}
          {data.feedbacks.map(f => (
            <article key={f.id} className="fr-admin-record">
              <strong className="fr-admin-rating"><i className="bi bi-star-fill" aria-hidden="true" /> {f.rating}/5</strong>
              <p dir="auto">{f.text || "—"}</p>
              <ChoiceLabels values={f.reasons} options={copy.feedback.reasons} />
            </article>
          ))}
        </section>
        <section className="fr-admin-panel">
          <h2>{t("آخر 50 ترشيح", "Latest 50 nominations")}</h2>
          {!data.nominations.length && <p className="fr-admin-muted">{t("لا توجد ترشيحات بعد", "No nominations yet")}</p>}
          {data.nominations.map(n => (
            <article key={n.id} className="fr-admin-record">
              <div className="fr-admin-record-heading">
                <strong><bdi>{n.name}</bdi></strong>
                <span className="fr-admin-status">{statusLabels[n.status] || n.status}</span>
              </div>
              <ChoiceLabels values={n.guesses} options={copy.guess.guesses} />
            </article>
          ))}
        </section>
      </div>
    </>
  );
}

export default function AdminPage({ login = false }) {
  const { i18n } = useTranslation();
  const ar = i18n.language.startsWith("ar");
  const t = (a, b) => ar ? a : b;
  const navigate = useNavigate();
  const [role, setRole] = useState(null);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [data, setData] = useState(null);

  useEffect(() => {
    document.documentElement.lang = ar ? "ar" : "en";
    document.documentElement.dir = ar ? "rtl" : "ltr";
  }, [ar]);

  useEffect(() => {
    let active = true, version = 0;
    const unsub = onIdTokenChanged(auth, async user => {
      const v = ++version;
      let allowed = false;
      try {
        const token = user && await user.getIdTokenResult();
        allowed = token?.claims.admin === true && token.signInProvider === "password";
      } catch { /* deny on failure */ }
      if (active && v === version) { setRole(allowed); if (!allowed) setData(null); }
    });
    return () => { active = false; unsub(); };
  }, []);

  function changeLanguage() {
    const lang = ar ? "en" : "ar";
    i18n.changeLanguage(lang);
    localStorage.setItem("frizer-language", lang);
  }

  async function submit(e) {
    e.preventDefault();
    if (busy) return;
    setBusy(true);
    setError("");
    try {
      const { user } = await signInWithEmailAndPassword(auth, email, password);
      const token = await user.getIdTokenResult(true);
      if (token.claims.admin !== true || token.signInProvider !== "password") {
        await signOut(auth);
        throw new Error("Forbidden");
      }
      setPassword("");
      navigate("/admin/dashboard", { replace: true });
    } catch { setError("login"); }
    finally { setBusy(false); }
  }

  async function logout() {
    if (busy) return;
    setBusy(true);
    setError("");
    try {
      await signOut(auth);
      setData(null);
      setPassword("");
      navigate("/admin/login", { replace: true });
    } catch { setError("logout"); }
    finally { setBusy(false); }
  }

  useEffect(() => {
    if (login || role !== true) return;
    let active = true;
    httpsCallable(getFunctions(app, "europe-west1"), "adminDashboard")({})
      .then(r => { if (active) { setData(r.data); setError(current => current === "load" ? "" : current); } })
      .catch(() => { if (active) setError("load"); });
    return () => { active = false; };
  }, [role, login]);

  if (login && role === true) return <Navigate to="/admin/dashboard" replace />;
  if (!login && role === false) return <Navigate to="/admin/login" replace />;

  const messages = {
    login: t("تعذر الدخول أو لا تملك صلاحية الإدارة", "Sign-in failed or admin access denied"),
    logout: t("تعذر تسجيل الخروج", "Logout failed"),
    load: t("تعذر تحميل البيانات", "Unable to load data"),
  };
  const loading = <p className="fr-admin-muted" role="status">{t("جارِ التحميل…", "Loading…")}</p>;

  return (
    <div className="fr-admin" dir={ar ? "rtl" : "ltr"} lang={ar ? "ar" : "en"}>
      <AdminHeader ar={ar} t={t} onLanguage={changeLanguage} onLogout={role === true ? logout : null} busy={busy} />
      {role === null ? (
        <main className="fr-admin-login">{loading}</main>
      ) : login ? (
        <main className="fr-admin-login">
          <form onSubmit={submit} className="fr-admin-panel fr-admin-login-card">
            <div className="fr-admin-login-icon"><i className="bi bi-shield-lock" aria-hidden="true" /></div>
            <h1>{t("دخول الإدارة", "Admin login")}</h1>
            <label htmlFor="admin-email">{t("البريد الإلكتروني", "Email")}</label>
            <input id="admin-email" type="email" dir="ltr" autoComplete="username" required value={email} onChange={e => setEmail(e.target.value)} />
            <label htmlFor="admin-password">{t("كلمة المرور", "Password")}</label>
            <input id="admin-password" type="password" dir="ltr" autoComplete="current-password" required value={password} onChange={e => setPassword(e.target.value)} />
            {error && <p role="alert" className="fr-admin-error">{messages[error]}</p>}
            <button type="submit" className="fr-admin-primary" disabled={busy}>
              {busy ? t("جارِ الدخول…", "Signing in…") : t("تسجيل الدخول", "Sign in")}
              {!busy && <i className={ar ? "bi bi-arrow-left" : "bi bi-arrow-right"} aria-hidden="true" />}
            </button>
          </form>
        </main>
      ) : (
        <main className="fr-admin-dashboard">
          <h1>{t("لوحة الإدارة", "Dashboard")}</h1>
          {error && <p role="alert" className="fr-admin-error">{messages[error]}</p>}
          {!data && !error && loading}
          {data && <Dashboard data={data} ar={ar} t={t} />}
        </main>
      )}
    </div>
  );
}
