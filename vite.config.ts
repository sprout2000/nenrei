/// <reference types="vitest/config" />

import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";
import { VitePWA } from "vite-plugin-pwa";
import pkg from "./package.json" with { type: "json" };

export default defineConfig(({ mode }) => {
  // GitHub Pages (https://sprout2000.github.io/nenrei/) 向けのビルド(--mode github)だけ
  // サブパスを使い、ローカルの dev / build / preview はルート(/)で動かす
  const base = mode === "github" ? "/nenrei/" : "/";

  return {
    base,
    test: {
      environment: "jsdom",
      setupFiles: ["./src/__tests__/setup.ts"],
      include: ["src/__tests__/**/*.test.{ts,tsx}"],
      restoreMocks: true,
      coverage: {
        provider: "v8",
        include: ["src/**/*.{ts,tsx}"],
        exclude: ["src/__tests__/**", "src/main.tsx", "src/env.d.ts"],
        reporter: ["text", "html", "lcov"],
        reportsDirectory: "coverage",
      },
    },
    define: {
      __APP_VERSION__: JSON.stringify(pkg.version),
    },
    plugins: [
      react(),
      VitePWA({
        registerType: "autoUpdate",
        includeAssets: ["favicon.ico", "apple-touch-icon.png"],
        manifest: {
          name: "年齢計算",
          short_name: "年齢計算",
          description: "生年月日から年齢・和暦・西暦・干支を表示します",
          lang: "ja",
          start_url: base,
          scope: base,
          display: "standalone",
          background_color: "#f5f7fb",
          theme_color: "#2f5fd0",
          icons: [
            { src: "icon-192.png", sizes: "192x192", type: "image/png" },
            { src: "icon-512.png", sizes: "512x512", type: "image/png" },
            {
              src: "icon-maskable-512.png",
              sizes: "512x512",
              type: "image/png",
              purpose: "maskable",
            },
          ],
          // 「Richer PWA install UI」用。sizes は実際の画像サイズと一致させること
          screenshots: [
            {
              src: "screenshot-narrow.png",
              sizes: "540x720",
              type: "image/png",
              form_factor: "narrow",
              label: "生年月日から年齢と干支を表示",
            },
            {
              src: "screenshot-wide.png",
              sizes: "1280x720",
              type: "image/png",
              form_factor: "wide",
              label: "生年月日から年齢と干支を表示",
            },
          ],
        },
      }),
    ],
  };
});
