import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import DatePicker from "../components/DatePicker";

const MIN = "1868-01-25";
const MAX = "2026-12-09";

function setup(props: Partial<React.ComponentProps<typeof DatePicker>> = {}) {
  const onChange = vi.fn();
  const user = userEvent.setup();
  render(
    <DatePicker
      id="d"
      value="2000-04-01"
      min={MIN}
      max={MAX}
      onChange={onChange}
      {...props}
    />,
  );
  return { onChange, user };
}

const trigger = () => document.getElementById("d") as HTMLElement;
const dialog = () => screen.getByRole("dialog", { name: "カレンダー" });

describe("DatePicker", () => {
  it("選択中の日付を西暦と和暦で表示する", () => {
    setup();
    expect(
      screen.getByRole("button", { name: "2000年4月1日（平成12年）" }),
    ).toBeInTheDocument();
  });

  it("値が不正なときは「日付を選択」を表示する", () => {
    setup({ value: "" });
    expect(
      screen.getByRole("button", { name: "日付を選択" }),
    ).toBeInTheDocument();
  });

  it("最初はカレンダーが閉じている", () => {
    setup();
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(trigger()).toHaveAttribute("aria-expanded", "false");
  });

  it("開くと選択月が表示され、曜日と日数が並ぶ", async () => {
    const { user } = setup();
    await user.click(trigger());
    expect(dialog()).toHaveTextContent("2000年（平成12年）");
    expect(dialog()).toHaveTextContent("4月");
    expect(screen.getAllByText(/^[日月火水木金土]$/)).toHaveLength(7);
    expect(screen.getByRole("button", { name: "30" })).toBeInTheDocument();
    expect(
      screen.queryByRole("button", { name: "31" }),
    ).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: "1" })).toHaveClass("sel");
  });

  it("日付を押すと onChange が呼ばれて閉じる", async () => {
    const { user, onChange } = setup();
    await user.click(trigger());
    await user.click(screen.getByRole("button", { name: "15" }));
    expect(onChange).toHaveBeenCalledWith("2000-04-15");
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("月送り・月戻しで月が変わり、年をまたぐ", async () => {
    const { user } = setup({ value: "2000-12-10" });
    await user.click(trigger());
    await user.click(screen.getByRole("button", { name: "次の月" }));
    expect(dialog()).toHaveTextContent("2001年");
    expect(dialog()).toHaveTextContent("1月");
    await user.click(screen.getByRole("button", { name: "前の月" }));
    expect(dialog()).toHaveTextContent("2000年");
    expect(dialog()).toHaveTextContent("12月");
  });

  it("年ボタンで 1 年・10 年単位で移動する", async () => {
    const { user } = setup();
    await user.click(trigger());
    await user.click(screen.getByRole("button", { name: "1年後へ" }));
    expect(dialog()).toHaveTextContent("2001年");
    await user.click(screen.getByRole("button", { name: "10年前へ" }));
    expect(dialog()).toHaveTextContent("1991年");
    await user.click(screen.getByRole("button", { name: "10年後へ" }));
    await user.click(screen.getByRole("button", { name: "1年前へ" }));
    expect(dialog()).toHaveTextContent("2000年");
  });

  it("範囲外の日付は無効になる", async () => {
    const { user } = setup({
      value: "2000-04-10",
      min: "2000-04-05",
      max: "2000-04-20",
    });
    await user.click(trigger());
    expect(screen.getByRole("button", { name: "4" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "5" })).toBeEnabled();
    expect(screen.getByRole("button", { name: "20" })).toBeEnabled();
    expect(screen.getByRole("button", { name: "21" })).toBeDisabled();
  });

  it("最大月では「次の月」「年後」が無効になる", async () => {
    const { user } = setup({ value: "2000-04-10", max: "2000-04-20" });
    await user.click(trigger());
    expect(screen.getByRole("button", { name: "次の月" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "1年後へ" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "10年後へ" })).toBeDisabled();
  });

  it("最小月では「前の月」が無効になり、10 年戻しは最小月で止まる", async () => {
    const { user } = setup({ value: "1870-03-10" });
    await user.click(trigger());
    await user.click(screen.getByRole("button", { name: "10年前へ" }));
    expect(dialog()).toHaveTextContent("1868年");
    expect(dialog()).toHaveTextContent("1月");
    expect(screen.getByRole("button", { name: "前の月" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "10年前へ" })).toBeDisabled();
  });

  it("明治より前の月は和暦が表示されない", async () => {
    const { user } = setup({ value: "1868-01-30", min: "1867-01-01" });
    await user.click(trigger());
    await user.click(screen.getByRole("button", { name: "前の月" }));
    expect(dialog()).toHaveTextContent("1867年");
    expect(dialog()).not.toHaveTextContent("（");
  });

  it("トリガーをもう一度押すと閉じる", async () => {
    const { user } = setup();
    await user.click(trigger());
    await user.click(trigger());
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("Escape で閉じる", async () => {
    const { user } = setup();
    await user.click(trigger());
    await user.keyboard("{Escape}");
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("外側を押すと閉じるが、内側では閉じない", async () => {
    const { user } = setup();
    await user.click(trigger());
    fireEvent.pointerDown(dialog());
    expect(screen.getByRole("dialog")).toBeInTheDocument();
    fireEvent.pointerDown(document.body);
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("開き直すと選択月に戻る", async () => {
    const { user } = setup();
    await user.click(trigger());
    await user.click(screen.getByRole("button", { name: "10年後へ" }));
    await user.keyboard("{Escape}");
    await user.click(trigger());
    expect(dialog()).toHaveTextContent("2000年");
  });

  it("年ボタンを押してもフォーカスが外れない（連続操作できる）", async () => {
    const { user } = setup();
    await user.click(trigger());
    const btn = screen.getByRole("button", { name: "1年後へ" });
    await user.click(btn);
    expect(screen.getByRole("button", { name: "1年後へ" })).toBe(btn);
    expect(btn).toHaveFocus();
  });

  it("値が未選択でも開け、今月を表示する", async () => {
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(new Date(2026, 11, 9, 12));
    const user = userEvent.setup();
    render(
      <DatePicker id="d" value="" min={MIN} max={MAX} onChange={vi.fn()} />,
    );
    await user.click(trigger());
    expect(dialog()).toHaveTextContent("2026年");
    expect(dialog()).toHaveTextContent("12月");
    expect(screen.getByRole("button", { name: "9" })).toHaveClass("today");
    expect(screen.getByRole("button", { name: "8" })).not.toHaveClass("today");
    vi.useRealTimers();
  });

  it("Escape 以外のキーでは閉じない", async () => {
    const { user } = setup();
    await user.click(trigger());
    await user.keyboard("a");
    expect(screen.getByRole("dialog")).toBeInTheDocument();
  });
});
