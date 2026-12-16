import { isTauriRuntime } from "../api/tauri";

/** Tüm araçların tek indirme yolu. Uygulamada dosya İndirilenler klasörüne yazılır; tarayıcıda normal indirme. */
export async function indir(blob: Blob, ad: string): Promise<void> {
  if (!isTauriRuntime()) {
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = ad;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1500);
    return;
  }
  try {
    const { invoke } = await import("@tauri-apps/api/core");
    const yol = await invoke<string>("indirilenlere_kaydet", new Uint8Array(await blob.arrayBuffer()), {
      headers: { "x-dosya-adi": encodeURIComponent(ad) },
    });
    bildir(`Kaydedildi: ${yol}`);
  } catch (e) {
    bildir(`Kaydedilemedi: ${String(e)}`);
  }
}

let zaman: number | undefined;

function bildir(metin: string) {
  let kutu = document.querySelector<HTMLDivElement>(".at-bildirim");
  if (!kutu) {
    kutu = document.createElement("div");
    kutu.className = "at-bildirim";
    kutu.setAttribute("role", "status");
    document.body.appendChild(kutu);
  }
  kutu.textContent = metin;
  window.clearTimeout(zaman);
  zaman = window.setTimeout(() => kutu?.remove(), 4000);
}
