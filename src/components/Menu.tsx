import { QRCodeSVG } from "qrcode.react";
import { type MouseEvent, type ReactNode, useEffect, useState } from "react";
import { APP_ICON } from "../lib/assets";
import { forceReload } from "../lib/reload";

const SHARE_URL = "https://sprout2000.github.io/nenrei";

/** メニュー項目のアイコン(装飾。ボタン名はテキストで伝わる) */
function MenuIcon({ children }: { children: ReactNode }) {
  return (
    <svg
      className="menu-icon"
      viewBox="0 0 24 24"
      width={20}
      height={20}
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {children}
    </svg>
  );
}

const ShareIcon = () => (
  <MenuIcon>
    <circle cx="6" cy="12" r="2.5" />
    <circle cx="18" cy="5.5" r="2.5" />
    <circle cx="18" cy="18.5" r="2.5" />
    <path d="M8.2 10.8l7.6-4.1M8.2 13.2l7.6 4.1" />
  </MenuIcon>
);

const ReloadIcon = () => (
  <MenuIcon>
    <path d="M20 12a8 8 0 1 1-2.6-5.9" />
    <path d="M20 4v5h-5" />
  </MenuIcon>
);

export default function Menu() {
  // 同時に開くのは 1 つだけ
  const [view, setView] = useState<"closed" | "drawer" | "qr">("closed");
  const open = view === "drawer";
  const showQR = view === "qr";

  // 背景そのものを押したときだけ閉じる（内側のクリックでは閉じない）
  const closeOnBackdrop = (e: MouseEvent<HTMLDivElement>) => {
    if (e.target === e.currentTarget) setView("closed");
  };

  useEffect(() => {
    if (view === "closed") return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setView("closed");
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [view]);

  return (
    <>
      <button
        type="button"
        className="menu-btn"
        aria-label="メニューを開く"
        aria-expanded={open}
        onClick={() => setView("drawer")}
      >
        <span />
        <span />
        <span />
      </button>

      {open && (
        // biome-ignore lint/a11y/noStaticElementInteractions: 背景クリックで閉じるのは補助操作。キーボードは Escape と「閉じる」で閉じられる
        <div
          className="drawer-backdrop"
          role="presentation"
          onClick={closeOnBackdrop}
        >
          <nav className="drawer" role="dialog" aria-label="メニュー">
            <div className="banner">
              <img src={APP_ICON} alt="" width={56} height={56} />
              <div>
                <div className="banner-title">年齢計算</div>
                <div className="banner-version">
                  バージョン {__APP_VERSION__}
                </div>
              </div>
            </div>
            <ul className="menu-list">
              <li>
                <button
                  type="button"
                  onClick={() => {
                    setView("qr");
                  }}
                >
                  <ShareIcon />
                  このアプリを共有
                </button>
              </li>
              <li>
                <button type="button" onClick={() => void forceReload()}>
                  <ReloadIcon />
                  アプリを再読み込み
                </button>
              </li>
            </ul>
          </nav>
        </div>
      )}

      {showQR && (
        // biome-ignore lint/a11y/noStaticElementInteractions: 背景クリックで閉じるのは補助操作。キーボードは Escape と「閉じる」で閉じられる
        <div
          className="modal-backdrop"
          role="presentation"
          onClick={closeOnBackdrop}
        >
          <div
            className="modal"
            role="dialog"
            aria-modal="true"
            aria-label="このアプリを共有"
          >
            <h2>このアプリを共有</h2>
            <QRCodeSVG value={SHARE_URL} size={220} marginSize={4} />
            <p className="modal-url">{SHARE_URL}</p>
            <button type="button" onClick={() => setView("closed")}>
              閉じる
            </button>
          </div>
        </div>
      )}
    </>
  );
}
