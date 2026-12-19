import { useState } from "react";

export default function BiteChain({ rows = [], truncated, ar, statusLabels = {} }) {
  const [selected, setSelected] = useState("");
  const t = (a, b) => ar ? a : b;
  const groups = new Map();
  for (const row of rows) {
    if (!groups.has(row.chainId)) groups.set(row.chainId, []);
    groups.get(row.chainId).push(row);
  }
  const longest = Math.max(0, ...rows.map(r => r.depth));
  const continued = rows.filter(r => r.parentNominationId).length;
  const byId = new Map(rows.map(r => [r.id, r]));

  return (
    <section className="fr-admin-panel">
      <h2>{t("سلاسل الترشيح", "Referral chains")} <span className="fr-admin-chain-title" dir="ltr">Bite Chain</span></h2>
      <div className="fr-admin-chain-stats">
        {[
          [t("السلاسل", "Chains"), groups.size],
          [t("أطول عمق", "Longest depth"), longest],
          [t("ترشيحات مرتبطة", "Linked nominations"), continued],
        ].map(([label, count]) => <div key={label}><strong>{count}</strong><span>{label}</span></div>)}
      </div>
      {truncated && <p className="fr-admin-note">{t("عرض أحدث 500 ترشيح فقط؛ الإحصائيات جزئية", "Latest 500 nominations only; partial statistics")}</p>}
      <p className="fr-admin-muted">{t("الأسماء مدخلة من المرشحين وليست هويات موثقة", "Names are supplied by nominators, not verified identities")}</p>
      {[...groups].map(([key, items]) => (
        <details className="fr-admin-chain-group" key={key}>
          <summary>
            {t("سلسلة", "Chain")} <bdi>{key.slice(0, 8)}</bdi>
            <span className="fr-admin-chain-count">{items.length}</span>
          </summary>
          <div className="fr-admin-chain-rows">
            {items.slice().sort((a, b) => a.depth - b.depth).map(row => (
              <article className="fr-admin-chain-row" key={row.id} style={{ "--chain-indent": Math.max(0, Math.min(row.depth - 1, 5)) }}>
                <button className="fr-admin-chain-link" type="button" aria-expanded={selected === row.id}
                  onClick={() => setSelected(selected === row.id ? "" : row.id)}>
                  <bdi>{byId.get(row.parentNominationId)?.name || (row.parentNominationId ? t("ترشيح سابق خارج العرض", "Parent outside view") : t("زبون البداية", "Starting customer"))}</bdi>
                  <i className={ar ? "bi bi-arrow-left" : "bi bi-arrow-right"} aria-hidden="true" />
                  <bdi>{row.name}</bdi>
                </button>
                <div className="fr-admin-chain-meta">
                  <small>{t("المستوى", "Level")} {row.depth}</small>
                  <span className="fr-admin-status">{statusLabels[row.status] || row.status}</span>
                </div>
                {selected === row.id && <p className="fr-admin-chain-ids">{t("معرف الترشيح", "Nomination ID")}: <bdi>{row.id}</bdi><br />{t("السابق", "Parent")}: <bdi>{row.parentNominationId || "—"}</bdi></p>}
              </article>
            ))}
          </div>
        </details>
      ))}
      {!rows.length && <p className="fr-admin-empty">{t("لا توجد ترشيحات بعد", "No nominations yet")}</p>}
    </section>
  );
}
