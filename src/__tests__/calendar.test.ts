import { describe, expect, it, vi } from "vitest";
import {
  calcAge,
  eto,
  MIN_DATE,
  parseISO,
  today,
  toISO,
  toWareki,
} from "../lib/calendar";

describe("toISO / parseISO", () => {
  it("ゼロ埋めした ISO 文字列にする", () => {
    expect(toISO({ y: 1868, m: 1, d: 5 })).toBe("1868-01-05");
    expect(toISO({ y: 987, m: 12, d: 31 })).toBe("0987-12-31");
  });

  it("正しい日付をパースする", () => {
    expect(parseISO("2024-02-29")).toEqual({ y: 2024, m: 2, d: 29 });
  });

  it.each([
    "",
    "2024-2-29",
    "2023-02-29",
    "2024-13-01",
    "2024-00-10",
    "2024-04-31",
    "abcd-ef-gh",
  ])("不正な値 %j は null", (s) => {
    expect(parseISO(s)).toBeNull();
  });

  it("toISO と parseISO は往復できる", () => {
    const v = { y: 1999, m: 12, d: 31 };
    expect(parseISO(toISO(v))).toEqual(v);
  });
});

describe("today", () => {
  it("現在のローカル日付を返す", () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date(2026, 11, 9, 12));
    expect(today()).toEqual({ y: 2026, m: 12, d: 9 });
    vi.useRealTimers();
  });
});

describe("toWareki", () => {
  it.each([
    [{ y: 2019, m: 5, d: 1 }, "令和元年"],
    [{ y: 2019, m: 4, d: 30 }, "平成31年"],
    [{ y: 2024, m: 6, d: 1 }, "令和6年"],
    [{ y: 1989, m: 1, d: 8 }, "平成元年"],
    [{ y: 1989, m: 1, d: 7 }, "昭和64年"],
    [{ y: 1926, m: 12, d: 25 }, "昭和元年"],
    [{ y: 1926, m: 12, d: 24 }, "大正15年"],
    [{ y: 1912, m: 7, d: 30 }, "大正元年"],
    [{ y: 1912, m: 7, d: 29 }, "明治45年"],
    [{ y: 1868, m: 1, d: 25 }, "明治元年"],
  ])("%j → %s", (v, expected) => {
    expect(toWareki(v)).toBe(expected);
  });

  it("明治より前は null", () => {
    expect(toWareki({ y: 1868, m: 1, d: 24 })).toBeNull();
  });

  it("MIN_DATE は明治元年の開始日", () => {
    const min = parseISO(MIN_DATE);
    expect(min).not.toBeNull();
    expect(min && toWareki(min)).toBe("明治元年");
  });
});

describe("calcAge", () => {
  const birth = { y: 1990, m: 6, d: 15 };

  it("誕生日前は 1 歳引く", () => {
    expect(calcAge(birth, { y: 2024, m: 6, d: 14 })).toBe(33);
    expect(calcAge(birth, { y: 2024, m: 5, d: 31 })).toBe(33);
  });

  it("誕生日当日・以降は加算される", () => {
    expect(calcAge(birth, { y: 2024, m: 6, d: 15 })).toBe(34);
    expect(calcAge(birth, { y: 2024, m: 12, d: 31 })).toBe(34);
  });

  it("生まれた日は 0 歳", () => {
    expect(calcAge(birth, birth)).toBe(0);
  });
});

describe("eto", () => {
  it("2024 年は甲辰・たつ", () => {
    expect(eto(2024)).toEqual({ kanshi: "甲辰", branch: "辰", animal: "たつ" });
  });

  it("1984 年は甲子（60 年周期の起点）", () => {
    expect(eto(1984)).toMatchObject({ kanshi: "甲子", animal: "ねずみ" });
  });

  it("60 年で一巡する", () => {
    expect(eto(1868).kanshi).toBe(eto(1928).kanshi);
    expect(eto(1868).kanshi).toBe("戊辰");
  });

  it("紀元 4 年より前でも負の剰余を正しく扱う", () => {
    expect(eto(3).kanshi).toBe("癸亥");
    expect(eto(0).kanshi).toBe("庚申");
  });
});
