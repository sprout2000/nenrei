import { act, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import type { ComponentType } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const ANDROID_UA =
  "Mozilla/5.0 (Linux; Android 14; Pixel 8) Chrome/130.0.0.0 Mobile Safari/537.36";
const DISMISS_KEY = "install-prompt-dismissed-at";
const DAY = 24 * 60 * 60 * 1000;

/** モジュール状態（deferred・リスナー）を毎回作り直して読み込む */
async function load(ua?: string): Promise<ComponentType> {
  if (ua) vi.spyOn(navigator, "userAgent", "get").mockReturnValue(ua);
  vi.resetModules();
  return (await import("../components/InstallPrompt")).default;
}

function installEvent(outcome: "accepted" | "dismissed" = "accepted") {
  return Object.assign(new Event("beforeinstallprompt", { cancelable: true }), {
    prompt: vi.fn().mockResolvedValue(undefined),
    userChoice: Promise.resolve({ outcome, platform: "web" }),
  });
}

const fire = (e: Event) => act(() => void window.dispatchEvent(e));
const toast = () => screen.queryByRole("status");

describe("InstallPrompt (Android 以外)", () => {
  it("beforeinstallprompt が来ても表示せず、標準の挙動も抑止しない", async () => {
    const InstallPrompt = await load();
    render(<InstallPrompt />);
    const e = installEvent();
    fire(e);
    expect(toast()).not.toBeInTheDocument();
    expect(e.defaultPrevented).toBe(false);
  });
});

describe("InstallPrompt (Android)", () => {
  let InstallPrompt: ComponentType;

  beforeEach(async () => {
    InstallPrompt = await load(ANDROID_UA);
  });

  afterEach(() => vi.useRealTimers());

  it("イベント前は表示されない", () => {
    render(<InstallPrompt />);
    expect(toast()).not.toBeInTheDocument();
  });

  it("イベントを受けるとトーストを表示し、標準のミニバーを抑止する", () => {
    render(<InstallPrompt />);
    const e = installEvent();
    fire(e);
    expect(e.defaultPrevented).toBe(true);
    expect(toast()).toHaveTextContent("年齢計算");
    expect(toast()).toHaveTextContent("ホーム画面に追加");
  });

  it("マウント前に発火したイベントでも表示できる", () => {
    fire(installEvent());
    render(<InstallPrompt />);
    expect(toast()).toBeInTheDocument();
  });

  it("「インストール」でプロンプトを出し、トーストを消す", async () => {
    const user = userEvent.setup();
    render(<InstallPrompt />);
    const e = installEvent("accepted");
    fire(e);
    await user.click(screen.getByRole("button", { name: "インストール" }));
    await waitFor(() => expect(e.prompt).toHaveBeenCalledTimes(1));
    expect(toast()).not.toBeInTheDocument();
    expect(localStorage.getItem(DISMISS_KEY)).toBeNull();
  });

  it("インストールを拒否したら、再表示を抑止する", async () => {
    const user = userEvent.setup();
    render(<InstallPrompt />);
    fire(installEvent("dismissed"));
    await user.click(screen.getByRole("button", { name: "インストール" }));
    await waitFor(() =>
      expect(localStorage.getItem(DISMISS_KEY)).not.toBeNull(),
    );
  });

  it("「閉じる」で非表示にし、日時を保存する", async () => {
    const user = userEvent.setup();
    render(<InstallPrompt />);
    fire(installEvent());
    await user.click(screen.getByRole("button", { name: "閉じる" }));
    expect(toast()).not.toBeInTheDocument();
    expect(Number(localStorage.getItem(DISMISS_KEY))).toBeGreaterThan(0);
  });

  it("7 日以内に閉じていたら表示しない", () => {
    localStorage.setItem(DISMISS_KEY, String(Date.now() - 6 * DAY));
    render(<InstallPrompt />);
    fire(installEvent());
    expect(toast()).not.toBeInTheDocument();
  });

  it("7 日を過ぎたら再び表示する", () => {
    localStorage.setItem(DISMISS_KEY, String(Date.now() - 8 * DAY));
    render(<InstallPrompt />);
    fire(installEvent());
    expect(toast()).toBeInTheDocument();
  });

  it("インストール完了（appinstalled）でトーストを消す", () => {
    render(<InstallPrompt />);
    fire(installEvent());
    expect(toast()).toBeInTheDocument();
    fire(new Event("appinstalled"));
    expect(toast()).not.toBeInTheDocument();
  });

  it("localStorage が使えなくても動作する", async () => {
    vi.spyOn(Storage.prototype, "getItem").mockImplementation(() => {
      throw new Error("denied");
    });
    vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
      throw new Error("denied");
    });
    const user = userEvent.setup();
    render(<InstallPrompt />);
    fire(installEvent());
    await user.click(screen.getByRole("button", { name: "閉じる" }));
    expect(toast()).not.toBeInTheDocument();
  });
});
