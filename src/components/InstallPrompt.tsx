import { useEffect, useState } from 'react';
import './InstallPrompt.css';

/** lib.dom に未収録の beforeinstallprompt イベント */
interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>;
}

const DISMISS_KEY = 'install-prompt-dismissed-at';
const DISMISS_DAYS = 7; // 「閉じる」後、この日数は再表示しない

// Android のみで表示する。デスクトップの Chrome でも確認したいときは false にする
const ANDROID_ONLY = true;
const enabled =
  typeof navigator !== 'undefined' && (!ANDROID_ONLY || /Android/i.test(navigator.userAgent));

/*
 * beforeinstallprompt は React のマウント前に発火することがあるため、
 * モジュール読み込み時点で受け取って保持し、コンポーネントから購読する。
 */
let deferred: BeforeInstallPromptEvent | null = null;
const listeners = new Set<() => void>();
const notify = () => listeners.forEach((l) => l());

if (enabled) {
  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault(); // ブラウザ標準のミニバーを抑止し、自前のトーストを出す
    deferred = e as BeforeInstallPromptEvent;
    notify();
  });
  window.addEventListener('appinstalled', () => {
    deferred = null;
    notify();
  });
}

function dismissedRecently(): boolean {
  try {
    const t = Number(localStorage.getItem(DISMISS_KEY));
    return t > 0 && Date.now() - t < DISMISS_DAYS * 24 * 60 * 60 * 1000;
  } catch {
    return false;
  }
}

function rememberDismiss() {
  try {
    localStorage.setItem(DISMISS_KEY, String(Date.now()));
  } catch {
    /* 保存できない環境では無視 */
  }
}

export default function InstallPrompt() {
  const [event, setEvent] = useState<BeforeInstallPromptEvent | null>(deferred);
  const [hidden, setHidden] = useState(dismissedRecently);

  useEffect(() => {
    const sync = () => setEvent(deferred);
    listeners.add(sync);
    sync();
    return () => {
      listeners.delete(sync);
    };
  }, []);

  if (!event || hidden) return null;

  const dismiss = () => {
    rememberDismiss();
    setHidden(true);
  };

  const install = async () => {
    setHidden(true);
    try {
      await event.prompt();
      const { outcome } = await event.userChoice;
      if (outcome === 'dismissed') rememberDismiss();
    } finally {
      // イベントは1回しか使えない
      deferred = null;
      notify();
    }
  };

  return (
    <div className="install-toast" role="status" aria-live="polite">
      <img src={`${import.meta.env.BASE_URL}icon-192.png`} alt="" width={40} height={40} />
      <div className="install-text">
        <strong>年齢計算</strong>
        <span>ホーム画面に追加</span>
      </div>
      <button type="button" className="install-btn" onClick={install}>
        インストール
      </button>
      <button type="button" className="install-close" onClick={dismiss} aria-label="閉じる">
        ×
      </button>
    </div>
  );
}
