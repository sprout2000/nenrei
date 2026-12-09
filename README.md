# 年齢計算 (PWA)

Vite + React + TypeScript。生年月日から満年齢・数え年・和暦・西暦・干支を表示します。

```bash
npm install
npm run dev                      # 開発
npm run build && npm run preview # PWA(Service Worker)の動作確認はこちら
```

```bash
npm test           # テスト + カバレッジ（コンソール表示と coverage/index.html）
npm run test:watch # 監視モード
```

- テストは `src/__tests__/` にあります（Vitest + Testing Library）。
- インストールは HTTPS または localhost で可能です。
- アイコンは `public/` にあります。差し替えるときは同名のファイルを置き換えてください。
