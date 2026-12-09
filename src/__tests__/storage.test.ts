import { describe, expect, it, vi } from "vitest";
import { readStorage, writeStorage } from "../lib/storage";

describe("storage", () => {
  it("書いた値を読める", () => {
    writeStorage("k", "v");
    expect(readStorage("k")).toBe("v");
  });

  it("未保存のキーは null", () => {
    expect(readStorage("none")).toBeNull();
  });

  it("localStorage が例外を投げても落ちない", () => {
    vi.spyOn(Storage.prototype, "getItem").mockImplementation(() => {
      throw new Error("denied");
    });
    vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
      throw new Error("denied");
    });
    expect(readStorage("k")).toBeNull();
    expect(() => writeStorage("k", "v")).not.toThrow();
  });
});
