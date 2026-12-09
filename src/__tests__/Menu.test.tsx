import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import Menu from "../components/Menu";

vi.mock("../lib/reload", () => ({ forceReload: vi.fn() }));

import { forceReload } from "../lib/reload";

const query = (selector: string) => {
  const el = document.querySelector(selector);
  if (!el) throw new Error(`${selector} が見つかりません`);
  return el;
};

const openBtn = () => screen.getByRole("button", { name: "メニューを開く" });

async function openDrawer() {
  const user = userEvent.setup();
  render(<Menu />);
  await user.click(openBtn());
  return user;
}

describe("Menu", () => {
  it("最初はドロワーが閉じている", () => {
    render(<Menu />);
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(openBtn()).toHaveAttribute("aria-expanded", "false");
  });

  it("開くとアプリ名とバージョンが表示される", async () => {
    await openDrawer();
    const drawer = screen.getByRole("dialog", { name: "メニュー" });
    expect(drawer).toHaveTextContent("年齢計算");
    expect(drawer).toHaveTextContent(`バージョン ${__APP_VERSION__}`);
    expect(openBtn()).toHaveAttribute("aria-expanded", "true");
  });

  it("背景を押すと閉じるが、ドロワー内では閉じない", async () => {
    const user = await openDrawer();
    await user.click(screen.getByRole("dialog", { name: "メニュー" }));
    expect(
      screen.getByRole("dialog", { name: "メニュー" }),
    ).toBeInTheDocument();
    await user.click(query(".drawer-backdrop"));
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("Escape でドロワーが閉じる", async () => {
    const user = await openDrawer();
    await user.keyboard("{Escape}");
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("「このアプリを共有」で QR コードのモーダルに切り替わる", async () => {
    const user = await openDrawer();
    await user.click(screen.getByRole("button", { name: "このアプリを共有" }));
    expect(
      screen.queryByRole("dialog", { name: "メニュー" }),
    ).not.toBeInTheDocument();
    const modal = screen.getByRole("dialog", { name: "このアプリを共有" });
    expect(modal).toHaveAttribute("aria-modal", "true");
    expect(modal.querySelector("svg")).toBeInTheDocument();
    expect(modal).toHaveTextContent("https://sprout2000.github.io/nenrei");
  });

  it("モーダルは「閉じる」・背景・Escape で閉じる", async () => {
    const user = await openDrawer();
    const share = async () => {
      await user.click(openBtn());
      await user.click(
        screen.getByRole("button", { name: "このアプリを共有" }),
      );
    };
    await user.click(screen.getByRole("button", { name: "このアプリを共有" }));
    await user.click(screen.getByRole("button", { name: "閉じる" }));
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();

    await share();
    await user.click(screen.getByRole("dialog", { name: "このアプリを共有" }));
    expect(
      screen.getByRole("dialog", { name: "このアプリを共有" }),
    ).toBeInTheDocument();
    await user.click(query(".modal-backdrop"));
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();

    await share();
    await user.keyboard("{Escape}");
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("「このアプリを共有」にアイコンが付き、ボタン名はテキストのまま", async () => {
    await openDrawer();
    const btn = screen.getByRole("button", { name: "このアプリを共有" });
    const icon = btn.querySelector("svg.menu-icon");
    expect(icon).toBeInTheDocument();
    expect(icon).toHaveAttribute("aria-hidden", "true");
  });

  it("「アプリを再読み込み」で強制再読み込みを呼ぶ", async () => {
    const user = await openDrawer();
    const btn = screen.getByRole("button", { name: "アプリを再読み込み" });
    expect(btn.querySelector("svg.menu-icon")).toHaveAttribute(
      "aria-hidden",
      "true",
    );
    await user.click(btn);
    expect(forceReload).toHaveBeenCalledTimes(1);
  });

  it("Escape 以外のキーでは閉じない", async () => {
    const user = await openDrawer();
    await user.keyboard("a{Enter}");
    expect(
      screen.getByRole("dialog", { name: "メニュー" }),
    ).toBeInTheDocument();
  });
});
