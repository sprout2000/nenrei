import { afterEach, describe, expect, it, vi } from "vitest";
import { forceReload } from "../lib/reload";

const define = (target: object, key: string, value: unknown) =>
  Object.defineProperty(target, key, {
    value,
    configurable: true,
    writable: true,
  });

afterEach(() => {
  Reflect.deleteProperty(navigator, "serviceWorker");
  Reflect.deleteProperty(window, "caches");
});

describe("forceReload", () => {
  it("Service Worker とキャッシュを破棄してから再読み込みする", async () => {
    const order: string[] = [];
    const unregister = vi.fn(async () => {
      order.push("unregister");
      return true;
    });
    const del = vi.fn(async () => {
      order.push("delete");
      return true;
    });
    define(navigator, "serviceWorker", {
      getRegistrations: async () => [{ unregister }, { unregister }],
    });
    define(window, "caches", {
      keys: async () => ["a", "b", "c"],
      delete: del,
    });
    const reload = vi.fn(() => order.push("reload"));

    await forceReload(reload);

    expect(unregister).toHaveBeenCalledTimes(2);
    expect(del).toHaveBeenCalledTimes(3);
    expect(reload).toHaveBeenCalledTimes(1);
    expect(order.at(-1)).toBe("reload");
  });

  it("保存済みの生年月日は消さない", async () => {
    localStorage.setItem("birthdate", "1990-06-15");
    await forceReload(vi.fn());
    expect(localStorage.getItem("birthdate")).toBe("1990-06-15");
  });

  it("Service Worker もキャッシュも使えない環境でも再読み込みする", async () => {
    const reload = vi.fn();
    await forceReload(reload);
    expect(reload).toHaveBeenCalledTimes(1);
  });

  it("破棄に失敗しても再読み込みする", async () => {
    define(navigator, "serviceWorker", {
      getRegistrations: async () => {
        throw new Error("denied");
      },
    });
    const reload = vi.fn();
    await forceReload(reload);
    expect(reload).toHaveBeenCalledTimes(1);
  });
});
