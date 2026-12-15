export function registerServiceWorker():void {
  if (!("serviceWorker" in navigator)) return;
  if (import.meta.env.DEV) return;
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("/sw.js", { scope: "/" }).catch((error:unknown) => {
      console.error("VitaCore service worker registration failed", error);
    });
  }, { once: true });
}