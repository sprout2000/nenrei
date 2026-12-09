import { useInstallPrompt } from "../hooks/useInstallPrompt";
import { APP_ICON } from "../lib/assets";
import "./InstallPrompt.css";

export default function InstallPrompt() {
  const { visible, install, dismiss } = useInstallPrompt();

  if (!visible) return null;

  return (
    <div className="install-toast" role="status" aria-live="polite">
      <img src={APP_ICON} alt="" width={40} height={40} />
      <div className="install-text">
        <strong>年齢計算</strong>
        <span>ホーム画面に追加</span>
      </div>
      <button type="button" className="install-btn" onClick={install}>
        インストール
      </button>
      <button
        type="button"
        className="install-close"
        onClick={dismiss}
        aria-label="閉じる"
      >
        ×
      </button>
    </div>
  );
}
