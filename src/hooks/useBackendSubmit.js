import { useRef, useState } from "react";
import { useTranslation } from "react-i18next";
export default function useBackendSubmit() {
  const lock = useRef(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const { i18n } = useTranslation();
  async function run(task) {
    if (lock.current) return;
    lock.current = true;
    setBusy(true);
    setError("");
    try { await task(); }
    catch { setError(i18n.language?.startsWith("ar") ? "تعذر حفظ البيانات. حاول مرة أخرى." : "Could not save data. Please try again."); }
    finally { lock.current = false; setBusy(false); }
  }
  return {run, busy, error};
}
