import { useState, useSyncExternalStore } from "react";
import { readStorage, writeStorage } from "../lib/storage";

/** lib.dom に未収録の beforeinstallprompt イベント */
interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed"; platform: string }>;
}

const DISMISS_KEY = "install-prompt-dismissed-at";
const DISMISS_DAYS = 7; // 「閉じる」後、この日数は再表示しない

// Android のみで表示する。デスクトップの Chrome でも確認したいときは false にする
const ANDROID_ONLY = true;
const enabled =
  typeof navigator !== "undefined" &&
  (!ANDROID_ONLY || /Android/i.test(navigator.userAgent));

/*
 * beforeinstallprompt は React のマウント前に発火することがあるため、
 * モジュール読み込み時点で受け取って保持し、フックから購読する。
 */
let deferred: BeforeInstallPromptEvent | null = null;
const listeners = new Set<() => void>();
const notify = () => {
  for (const l of listeners) l();
};

const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => {
    listeners.delete(l);
  };
};
const getSnapshot = () => deferred;

if (enabled) {
  window.addEventListener("beforeinstallprompt", (e) => {
    e.preventDefault(); // ブラウザ標準のミニバーを抑止し、自前のトーストを出す
    deferred = e as BeforeInstallPromptEvent;
    notify();
  });
  window.addEventListener("appinstalled", () => {
    deferred = null;
    notify();
  });
}

function dismissedRecently(): boolean {
  const t = Number(readStorage(DISMISS_KEY));
  return t > 0 && Date.now() - t < DISMISS_DAYS * 24 * 60 * 60 * 1000;
}

const rememberDismiss = () => writeStorage(DISMISS_KEY, String(Date.now()));

/** インストールを促すトーストの表示可否と操作を返す */
export function useInstallPrompt() {
  const event = useSyncExternalStore(subscribe, getSnapshot);
  const [hidden, setHidden] = useState(dismissedRecently);

  const dismiss = () => {
    rememberDismiss();
    setHidden(true);
  };

  const install = async () => {
    // biome-ignore lint/style/noNonNullAssertion: トーストが見えているとき（= install を呼べるとき）は必ず deferred がある
    const e = deferred!;
    setHidden(true);
    try {
      await e.prompt();
      const { outcome } = await e.userChoice;
      if (outcome === "dismissed") rememberDismiss();
    } finally {
      // イベントは1回しか使えない
      deferred = null;
      notify();
    }
  };

  return { visible: event !== null && !hidden, install, dismiss };
}
