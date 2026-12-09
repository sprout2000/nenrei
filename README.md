# 年齢計算 (PWA)

Vite + React + TypeScript。生年月日から満年齢・数え年・和暦・西暦・干支を表示します。

公開版: https://sprout2000.github.io/nenrei/

| 結果の表示 | カレンダー | メニュー |
| --- | --- | --- |
| <img src="docs/screenshots/main.png" width="240" alt="生年月日から年齢・和暦・干支を表示する画面"> | <img src="docs/screenshots/calendar.png" width="240" alt="生年月日を選ぶカレンダー"> | <img src="docs/screenshots/menu.png" width="240" alt="共有と再読み込みのメニュー"> |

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

## リリース

`main` に反映したあと、`package.json` の version と同じ名前のタグ(例: `v7.0.9`)を push すると、
GitHub Actions がチェック(Biome・テスト・ビルド)を通したうえで GitHub Pages へデプロイします。

```bash
git checkout main && git pull
git tag v7.0.9
git push origin v7.0.9
```

手元から直接デプロイする場合は、従来どおり `npm run deploy` です。
