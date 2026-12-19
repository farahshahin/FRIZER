import { useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { isCustomerSessionExpired } from "../lib/customerSession";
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
    catch (error) {
      const ar = i18n.language?.startsWith("ar");
      if (isCustomerSessionExpired(error)) {
        setError(ar
          ? "انتهت جلستك. ارجع للصفحة الرئيسية وابدأ من جديد، أو افتح رابط الدعوة مرة أخرى."
          : "Your session expired. Return home and start again, or reopen your invitation link.");
      } else {
        setError(ar ? "تعذر حفظ البيانات. حاول مرة أخرى." : "Could not save data. Please try again.");
      }
    }
    finally { lock.current = false; setBusy(false); }
  }
  return {run, busy, error};
}
