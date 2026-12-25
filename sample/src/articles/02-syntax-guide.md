---
title: 全プラグイン＆独自構文サンプル集
date: 2026-12-24
tags: [Markdown, Mermaid, KaTeX, Directive, Alert]
---

## 1. GitHub 風アラート（marked-alert）

> [!NOTE]
> 標準的なノート枠です。GitHub の README と同じ記法で書けます。

> [!TIP]
> ヒントやベストプラクティスを紹介するときに便利です。

> [!WARNING]
> 注意事項を強調したいときに使います。

## 2. Mermaid 図解（md-mermaid）

コードブロックの言語に `mermaid` を指定するだけで、ダークモード対応の図解が描画されます。

```mermaid
flowchart LR
  MD[src/articles/*.md] --> Parser[Marked + Plugins]
  Parser --> Lit[Lit Web Components]
  Lit --> Bun[Bun.build]
  Bun --> HTML[dist/index.html 単一ファイル]
```

## 3. 数式（marked-katex-extension）

インライン数式 E = mc² や、ブロック数式もそのまま記述できます。

$$
f(x) = \int_{-\infty}^{\infty} \hat{f}(\xi)\,e^{2 \pi i \xi x} \,d\xi
$$

## 4. 汎用ディレクティブ（marked-directive）

:button[コマンドをコピー]{variant="primary" copy="docker compose run --rm bun bun run build"}

::card[Bun 公式ドキュメント]{url="https://bun.sh" desc="Bun のバンドラーや HTTP サーバーの公式リファレンス"}

:::tabs
### compose.yml
```yaml
services:
  bun:
    image: oven/bun:1-alpine
```

### package.json
```json
{
  "name": "bun-md-article"
}
```
:::

:::timeline
### Step 1: 記事を書く
`src/articles/` に `.md` ファイルを追加します。

### Step 2: 単一HTMLビルド
`bun run build` を実行すると全プラグイン込みの単一 HTML が出力されます。
:::


:::details{summary="クリックして詳細を開く"}
`marked-directive` を使っているため、ネストされた構造も正規表現なしで安全にパースされます。
:::

## 5. 脚注（marked-footnote）

このページは単一HTMLとしてビルドされます[^1]。

[^1]: `build.js` により JS と CSS がすべて Base64 Data URL としてインライン化されます。
