import "@testing-library/jest-dom/vitest";
import { cleanup } from "@testing-library/react";
import { afterEach } from "vitest";

/*
 * 新しめの Node (22.4+ / 25) は実験的な Web Storage をグローバルに持ち、
 * --localstorage-file なしだと localStorage が undefined になって jsdom 側を隠してしまう。
 * jsdom の localStorage を明示的に使う。
 */
const jsdomWindow = (globalThis as { jsdom?: { window: Window } }).jsdom
  ?.window;
if (jsdomWindow) {
  Object.defineProperty(globalThis, "localStorage", {
    value: jsdomWindow.localStorage,
    configurable: true,
    writable: true,
  });
}

afterEach(() => {
  cleanup();
  localStorage.clear();
});
