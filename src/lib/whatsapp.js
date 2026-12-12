// Builds the WhatsApp link that opens a chat with a ready invitation message.

export function normalizePhone(raw) {
  // Arabic-Indic digits are common on Arabic keyboards.
  const latin = raw.replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 0x0660));
  return latin.replace(/\D/g, "").replace(/^00/, "");
}

export function isValidPhone(raw) {
  const digits = normalizePhone(raw);
  return digits.length >= 8 && digits.length <= 15;
}

// The invitation wording, shared by the card on screen and the WhatsApp message.
export const INVITE_COPY = {
  ar: {
    nominated: "في حدا رشّحك لـ FRIZER.",
    notRegular: "بس هاي مش دعوة عادية…",
    decided: ["في شخص قرر إنك لازم تكون جزء من التجربة،", "والباقي رح تكتشفه بنفسك. 👀"],
    ready: "جاهز تكتشف شو مخبّيلك؟ 🥪",
    press: ["اضغط على الدعوة وخلّينا نشوف", "إذا اللي رشّحك بيعرفك فعلًا."],
  },
  en: {
    nominated: "Someone nominated you for FRIZER.",
    notRegular: "But this isn't a regular invite…",
    decided: ["Someone decided you have to be part of the experience,", "and the rest you'll discover yourself. 👀"],
    ready: "Ready to find out what's waiting for you? 🥪",
    press: ["Tap the invite and let's see", "if whoever nominated you really knows you."],
  },
};

export function buildInviteMessage(name, lang = "ar") {
  const c = INVITE_COPY[lang];
  return [
    `${name.trim()} 👀`,
    "",
    c.nominated,
    "",
    c.notRegular,
    "",
    ...c.decided,
    "",
    c.ready,
    "",
    ...c.press,
  ].join("\n");
}

export function buildWhatsAppLink(phone, message) {
  const digits = normalizePhone(phone);
  const text = encodeURIComponent(message);
  // A local number (leading 0, no country code) can't be opened directly by WhatsApp,
  // so fall back to letting the sender pick the contact inside WhatsApp.
  if (digits.startsWith("0")) return `https://wa.me/?text=${text}`;
  return `https://wa.me/${digits}?text=${text}`;
}