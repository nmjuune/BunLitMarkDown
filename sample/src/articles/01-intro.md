---
title: Bun + Lit + Shoelace + Zag.js + Open Props で単一HTMLを作る
date: 2026-12-23
tags: [Bun, Lit, Shoelace, Zag.js, OpenProps, Markdown]
---

## この技術スタックの概要

TypeScript や Vite などの重いビルドツールを一切使わず、**Bun のネイティブ機能と標準 Web 技術（Web Components + CSS Custom Properties）だけ**で構築した Markdown ドリブンのドキュメント環境です。

:::tip{title="このページの仕組み"}
今見ているこのページ自体が `src/articles/*.md` から生成されています。ビルドを実行すると、JS・CSS・Markdown のすべてがインライン化された**完全自己完結型の単一 `index.html`** が出力されます。
:::

## 技術選定の役割分担

- **Bun**: 開発サーバー（`Bun.serve`）とバンドラー（`Bun.build`）を単体で実行
- **Lit**: カスタム要素（Web Components）の軽量な定義
- **Shoelace**: `<sl-button>` や `<sl-copy-button>` などの汎用 UI 部品
- **Zag.js**: タブ切り替えやダークモードスイッチなどのアクセシブルな状態管理（ステートマシン）
- **Open Props**: Shadow DOM の境界を自然に貫通する CSS 変数ベースのデザイントークン

## クイックスタート

開発サーバーを起動するには、以下のコマンドを実行します。

:button[起動コマンドをコピー]{variant="primary" copy="docker compose up"}

## コア設定ファイル

:::tabs
### compose.yml
```yaml
services:
  bun:
    image: oven/bun:1-alpine
    working_dir: /app
    ports:
      - "3000:3000"
    volumes:
      - .:/app
      - node_modules:/app/node_modules
    command: sh -c "bun install && bun run dev"

volumes:
  node_modules:
```

### build.js
```javascript
import { mkdir } from "node:fs/promises";

const result = await Bun.build({
  entrypoints: ["./src/main.js", "./src/main.css"],
  minify: true,
  target: "browser",
});

let jsBase64 = "";
let cssBase64 = "";

for (const output of result.outputs) {
  const buffer = Buffer.from(await output.arrayBuffer());
  if (output.path.endsWith(".js")) jsBase64 = buffer.toString("base64");
  if (output.path.endsWith(".css")) cssBase64 = buffer.toString("base64");
}

const template = await Bun.file("./index.html").text();
const singleHtml = template
  .replace(`<link rel="stylesheet" href="/main.css" />`, () => `<link rel="stylesheet" href="data:text/css;base64,\${cssBase64}" />`)
  .replace(`<script type="module" src="/main.js"></script>`, () => `<script type="module" src="data:text/javascript;base64,\${jsBase64}"></script>`);

await mkdir("./dist", { recursive: true });
await Bun.write("./dist/index.html", singleHtml);
```
:::

## 独自 Markdown 構文リファレンス

HTML タグを記事内に直接書くことなく、以下の独自記法でリッチなコンポーネントを呼び出せます。

- **アクションボタン**: `:button[ラベル]{variant="primary" copy="コピー文字列"}`
- **リンクカード**: `::card[タイトル]{url="https://..." desc="説明文"}`
- **コールアウト枠**: `:::tip{title="タイトル"}` / `:::warning{title="タイトル"}` / `:::note{title="タイトル"}`
- **タブ切り替え**: `:::tabs` 内に `### タブ名` を並べて記述
- **タイムライン**: `:::timeline` 内に `### ステップ名` を並べて記述
- **折りたたみ詳細**: `:::details{summary="タイトル"}`

:::warning{title="単一 HTML ビルド時の注意点"}
バンドル後の JS には正規表現やテンプレート内に `</script>` や `<!--` が含まれるため、インライン `<script>` に直接展開すると HTML パーサーが誤動作します。`build.js` では **Base64 Data URL** として埋め込むことでこの問題を完全に回避しています。
:::

## Shadow DOM と Light DOM ってなに？

Web Components（Lit や Shoelace）を扱う上で必ず出てくるのが **Light DOM（ライトDOM）** と **Shadow DOM（シャドウDOM）** という2つの概念です。一言でいうと、**「普通のHTMLの世界」と「部品専用の隔離されたカプセル」**の違いです。

### 1. Light DOM（ライトDOM）＝ 普通のHTMLの世界

私たちが普段書いている `index.html` や、Markdown から変換されて `<article id="article-body">` の中に展開された普通の HTML 要素たちのことです。

- **特徴**: ページ全体の CSS（`src/main.css`）がそのまま適用されます。
- **メリット**: グローバルなスタイルシートで一括デザインしやすい。
- **デメリット**: クラス名が被ると意図せずスタイルが上書きされて壊れることがある。

### 2. Shadow DOM（シャドウDOM）＝ 隔離されたカプセル

Lit で作った `<md-tabs>` や `<md-callout>`、Shoelace の `<sl-button>` などの**カスタム要素の内部に作られる独立したDOMツリー**です。

- **特徴**: 外側の CSS（`main.css`）が中に入ってこないし、中の CSS も外に漏れません（**スタイルのカプセル化**）。
- **今回の落とし穴と解決策**:
  - **JSの壁**: 外側の `document.getElementById()` からは Shadow DOM の中身が見えません。そのため、今回 `MdTabs` では Zag.js に外側から DOM を探させるのではなく、Lit のテンプレート内で直接イベントを繋ぐことで解決しました。
  - **CSS変数の魔法**: 普通の CSS セレクタ（`.tab { ... }` など）は Shadow DOM の壁を越えられませんが、**CSS カスタムプロパティ（`--surface-1` や `--indigo-5` などの Open Props の変数）だけは壁を通り抜けて中まで届きます**。

:::tip{title="なぜ Open Props × Lit の相性が最高なのか"}
普通の CSS クラス（Tailwind など）を Shadow DOM の中で使うには、巨大な CSS ファイルを部品ごとに読み込ませる工夫が必要です。一方、**Open Props はすべて CSS 変数（`--var`）でできている**ため、`main.css` で1回読み込むだけで、Light DOM にもすべての Shadow DOM 部品にも自然にデザインが行き渡ります。
:::

### まとめ：本環境での使い分け

:::tabs
### Light DOM（main.css で装飾）
記事の本文（見出し、段落、リスト、コードブロック）や全体のレイアウトは Light DOM に配置しています。そのため、普段通りの標準 CSS を `src/main.css` に書くだけで自由にデザインできます。

### Shadow DOM（src/component/ で隔離）
ボタン（`md-button`）、コールアウト（`md-callout`）、タブ（`md-tabs`）などの再利用する UI 部品は Shadow DOM でカプセル化しています。記事の CSS と干渉せず、どこに置いても同じ見た目と動きを保ちます。
:::

## 構築のタイムライン

:::timeline
### 1. Docker Compose の起動
`docker compose up` を実行すると、Bun コンテナが立ち上がりパッケージのインストールと開発サーバーの起動を自動で行います。

### 2. Markdown の執筆
`src/articles/` 配下の `.md` ファイルを編集してブラウザをリロードするだけでプレビューが更新されます。

### 3. 単一 HTML の出力
`docker compose run --rm bun bun run build` を実行すると、完全自己完結型の `dist/index.html` が生成されます。
:::

## 補足・参考リンク

:::details{summary="なぜ TypeScript や Vite を使わないのか？"}
Bun には高速なバンドラー（`Bun.build`）と HTTP サーバー（`Bun.serve`）が最初から内蔵されています。小〜中規模のドキュメントサイトやツールであれば、外部ビルドツールを挟まないことで設定ファイルが減り、長期的なメンテナンス性が大幅に向上します。
:::

::card[Bun 公式ドキュメント]{url="https://bun.sh" desc="Bun のバンドラーや HTTP サーバーの公式リファレンス"}
::card[Lit 公式ドキュメント]{url="https://lit.dev" desc="軽量で高速な Web Components ライブラリ"}
