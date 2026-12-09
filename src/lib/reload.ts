/**
 * アプリを強制的に再読み込みする。
 * Service Worker とキャッシュを破棄してから読み込み直すので、古い版が残っていても最新を取得できる。
 * 保存済みの生年月日（localStorage）は消さない。
 */
export async function forceReload(
  reload: () => void = () => window.location.reload(),
) {
  try {
    if ("serviceWorker" in navigator) {
      const regs = await navigator.serviceWorker.getRegistrations();
      await Promise.all(regs.map((r) => r.unregister()));
    }
    if ("caches" in window) {
      const keys = await caches.keys();
      await Promise.all(keys.map((k) => caches.delete(k)));
    }
  } catch {
    /* 破棄に失敗しても再読み込みは行う */
  }
  reload();
}
