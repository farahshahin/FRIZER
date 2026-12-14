import {useState} from "react";
export default function BiteChain({rows=[],truncated,ar}) {
  const [selected,setSelected]=useState("");
  const t=(a,b)=>ar?a:b;
  const groups=new Map();
  for(const row of rows){if(!groups.has(row.chainId))groups.set(row.chainId,[]);groups.get(row.chainId).push(row);}
  const longest=Math.max(0,...rows.map(r=>r.depth));
  const continued=rows.filter(r=>r.parentNominationId).length;
  const byId=new Map(rows.map(r=>[r.id,r]));
  return <section className="fr-admin-panel"><h2>Bite Chain — {t("سلاسل الترشيح","Referral chains")}</h2>
    <p>{t("السلاسل","Chains")}: {groups.size} | {t("أطول عمق","Longest depth")}: {longest} | {t("ترشيحات مرتبطة","Linked nominations")}: {continued}</p>
    {truncated&&<p>{t("عرض أحدث 500 ترشيح فقط؛ الإحصائيات جزئية","Latest 500 nominations only; partial statistics")}</p>}
    <p>{t("الأسماء مدخلة من المرشحين وليست هويات موثقة","Names are supplied by nominators, not verified identities")}</p>
    {[...groups].map(([key,items])=><details key={key}><summary>{t("سلسلة","Chain")} {key.slice(0,8)} — {items.length}</summary>
      {items.slice().sort((a,b)=>a.depth-b.depth).map(row=><article key={row.id} style={{marginInlineStart:Math.min(row.depth-1,5)*16,borderInlineStart:"3px solid #b94a00",paddingInlineStart:12}}>
        <button onClick={()=>setSelected(selected===row.id?"":row.id)}>{byId.get(row.parentNominationId)?.name || (row.parentNominationId?t("ترشيح سابق خارج العرض","Parent outside view"):t("زبون البداية","Starting customer"))} → {row.name}</button>
        <small> {t("المستوى","Level")} {row.depth} · {row.status}</small>
        {selected===row.id&&<p>{t("معرف الترشيح","Nomination ID")}: {row.id}<br/>{t("السابق","Parent")}: {row.parentNominationId||"—"}</p>}
      </article>)}</details>)}
    {!rows.length&&<p>{t("لا توجد ترشيحات بعد","No nominations yet")}</p>}
  </section>;
}
