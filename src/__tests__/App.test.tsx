import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import App from "../App";

/** 日付だけ固定する（setTimeout 等は本物のまま） */
function freeze(y: number, m: number, d: number) {
  vi.useFakeTimers({ toFake: ["Date"] });
  vi.setSystemTime(new Date(y, m - 1, d, 12));
}

const card = (title: string) => {
  const section = screen
    .getByRole("heading", { name: title })
    .closest("section");
  if (!section) throw new Error(`${title} のカードが見つかりません`);
  return section;
};

beforeEach(() => freeze(2026, 12, 9));
afterEach(() => vi.useRealTimers());

describe("App", () => {
  it("タイトルと生年月日の入力欄を表示する", () => {
    render(<App />);
    expect(
      screen.getByRole("heading", { level: 1, name: "年齢計算" }),
    ).toBeInTheDocument();
    expect(screen.getByText("タップして選択")).toBeInTheDocument();
    expect(screen.getByLabelText("生年月日")).toBeInTheDocument();
  });

  it("初期値は「現在 50 歳で 4 月 1 日生まれ」", () => {
    render(<App />);
    expect(screen.getByLabelText("生年月日")).toHaveTextContent(
      "1976年4月1日（昭和51年）",
    );
    expect(screen.getByText("50")).toBeInTheDocument();
    expect(screen.getByText("数え年 51歳")).toBeInTheDocument();
  });

  it("4 月 1 日より前の時期は 1 年前の生まれが初期値になる", () => {
    vi.setSystemTime(new Date(2026, 1, 10, 12));
    render(<App />);
    expect(screen.getByLabelText("生年月日")).toHaveTextContent("1975年4月1日");
    expect(screen.getByText("50")).toBeInTheDocument();
  });

  it("保存済みの生年月日から年齢・和暦・干支を表示する", () => {
    localStorage.setItem("birthdate", "1990-06-15");
    render(<App />);
    expect(screen.getByText("36")).toBeInTheDocument();
    expect(screen.getByText("数え年 37歳")).toBeInTheDocument();
    const info = within(card("生まれた日"));
    expect(info.getByText("1990年6月15日")).toBeInTheDocument();
    expect(info.getByText("平成2年6月15日")).toBeInTheDocument();
    expect(info.getByText("庚午（午・うま）")).toBeInTheDocument();
    expect(screen.getByText(/干支は立春ではなく/)).toBeInTheDocument();
  });

  it("日付を選ぶと結果が更新され、localStorage に保存される", async () => {
    const user = userEvent.setup();
    render(<App />);
    await user.click(screen.getByLabelText("生年月日"));
    await user.click(screen.getByRole("button", { name: "20" }));
    expect(localStorage.getItem("birthdate")).toBe("1976-04-20");
    expect(screen.getByLabelText("生年月日")).toHaveTextContent(
      "1976年4月20日（昭和51年）",
    );
    expect(
      within(card("生まれた日")).getByText("昭和51年4月20日"),
    ).toBeInTheDocument();
  });

  it.each([
    ["範囲より前", "1800-01-01"],
    ["未来", "2030-01-01"],
    ["不正な形式", "invalid"],
  ])("%s の保存値ではエラーを表示し、結果は出さない", (_, v) => {
    localStorage.setItem("birthdate", v);
    render(<App />);
    expect(
      screen.getByText(/明治元年（1868年1月25日）から今日まで/),
    ).toBeInTheDocument();
    expect(screen.queryByText("歳")).not.toBeInTheDocument();
    expect(
      screen.queryByRole("heading", { name: "生まれた日" }),
    ).not.toBeInTheDocument();
  });

  it("今日生まれは 0 歳、数え年は 1 歳", () => {
    localStorage.setItem("birthdate", "2026-12-09");
    render(<App />);
    expect(screen.getByText("0")).toBeInTheDocument();
    expect(screen.getByText("数え年 1歳")).toBeInTheDocument();
  });

  it("localStorage が使えなくても初期値で動作する", async () => {
    vi.spyOn(Storage.prototype, "getItem").mockImplementation(() => {
      throw new Error("denied");
    });
    vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
      throw new Error("denied");
    });
    const user = userEvent.setup();
    render(<App />);
    expect(screen.getByLabelText("生年月日")).toHaveTextContent("1976年4月1日");
    await user.click(screen.getByLabelText("生年月日"));
    await user.click(screen.getByRole("button", { name: "2" }));
    expect(screen.getByLabelText("生年月日")).toHaveTextContent("1976年4月2日");
  });

  it("メニューボタンを表示する", () => {
    render(<App />);
    expect(
      screen.getByRole("button", { name: "メニューを開く" }),
    ).toBeInTheDocument();
  });

  it.each([
    [3, 31, "1975年4月1日"],
    [4, 1, "1976年4月1日"],
  ])("初期値の境界: %i月%i日", (m, d, label) => {
    vi.setSystemTime(new Date(2026, m - 1, d, 12));
    render(<App />);
    expect(screen.getByLabelText("生年月日")).toHaveTextContent(label);
  });
});
