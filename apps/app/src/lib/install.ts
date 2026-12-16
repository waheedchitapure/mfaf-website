/** Captures the browser's install prompt early, so a button can offer it later. */
interface InstallEvent extends Event {
  prompt(): Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

let pending: InstallEvent | null = null;
const listeners = new Set<() => void>();
const emit = () => listeners.forEach((l) => l());

window.addEventListener("beforeinstallprompt", (e) => {
  e.preventDefault();
  pending = e as InstallEvent;
  emit();
});
window.addEventListener("appinstalled", () => {
  pending = null;
  emit();
});

export const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => void listeners.delete(l);
};
export const canPrompt = () => !!pending;
export async function promptInstall() {
  const e = pending;
  if (!e) return;
  pending = null;
  await e.prompt();
  await e.userChoice;
  emit();
}

const ua = navigator.userAgent;
export const isStandalone = () => matchMedia("(display-mode: standalone)").matches || (navigator as { standalone?: boolean }).standalone === true;
export const isIos = /iphone|ipad|ipod/i.test(ua);
export const isAndroid = /android/i.test(ua);
/** Browsers built into WhatsApp, Instagram, Facebook etc. cannot install apps. */
export const isInApp = /FBAN|FBAV|Instagram|WhatsApp|Line\/|; wv\)/i.test(ua);
