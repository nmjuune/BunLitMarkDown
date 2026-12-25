# BunLitMarkDown

Pug のようなインデント階層構文と Markdown の軽快さを融合し、**TypeScript や Vite を使わずに単一の自己完結型 HTML ファイル（`html/*.html`）を生成する** 静的サイトジェネレーターです。

> **⚠️ 開発背景（バイブコーディング製）について**
> このプロジェクトは、AI との対話（バイブコーディング）を通じて設計・実装した実験的かつ実用特化型の自作ツールです。
> 既存の汎用フレームワークのような網羅性よりも、「1つの `.md` ファイルがそのまま1つの完結した `.html` になる透明性」と「閉じタグ不要の爆速な記述体験」を最優先して作られています。

---

## 主な特徴

* **最短動線のディレクトリ設計**:
  * リポジトリ直下に `markdown/`（`app/src/markdown` へのシンボリックリンク）と `html/`（`app/dist` へのシンボリックリンク）を配置しています。
  * 深い階層へ潜ることなく、**「`markdown/` を書いて、出力された `html/` をすぐ確認する」** という直感的なワークフローで作業できます。
* **閉じタグ不要の Pug-Markdown ハイブリッド構文**:
  * `<<< 要素名{属性}` のインデント階層でレイアウトやコンテナを記述（字下げが戻ると自動で閉じます）。
  * `<__要素名[テキスト]{属性}__>` で独自 Web Components やメタタグを直感的に配置。
* **1 Markdown ＝ 1 単一 HTML（完全自己完結出力）**:
  * `markdown/〇〇.md` がそのまま `html/〇〇.html`（実体：`app/dist/〇〇.html`）になります。
  * バンドルされた CSS / JS / ローカル画像（SVG・Base64）はすべて HTML 内にインライン展開されるため、外部アセットのパス切れが起きません。
* **使った部品だけを自動バンドル**:
  * ページ内で実際に使用したカスタム要素（Lit / Shoelace / Zag.js）だけを検出し、`Bun.build` で最小限のバンドルを生成します。
* **Chromium 不要の超高速ビルド（oven/bun:1-alpine）**:
  * 本番ビルド（`bun run build`）時はヘッドレス Chromium でコンポーネントや Mermaid 図解を展開済みの状態にしてから静的 HTML として保存します。

---

## 技術スタック

* **ランタイム / バンドラー / サーバー**: Bun (`Bun.serve`, `Bun.build`, `HTMLRewriter`)
* **Markdown パーサー**: Marked + カスタム拡張 (`app/src/syntax/*.js`)
* **UI コンポーネント**: Lit (Pure JS), Shoelace, Zag.js
* **CSS / デザイントークン**: Open Props + `app/src/main.css`
* **静的 HTML プリレンダリング**: oven/bun:1-alpine (IIFE インラインバンドル)

---

## ディレクトリ構成と「普段触ればいい場所」

普段の記事執筆・画像追加・ビルド結果の確認は、ルート直下の **`markdown/`** と **`html/`** だけで完結します。UI 部品やデザインを拡張したい場合のみ `app/src/` を触ります。

```text
BunLitMarkDown/
├── markdown -> app/src/markdown  # ★【普段触る場所】記事・ドキュメント本体（執筆・画像追加）
├── html -> app/dist              # ★【すぐ確認できる場所】ビルドされた単一 HTML 成果物
├── compose.yaml                  # Docker Compose 設定
├── README.md                     # 本ドキュメント
├── AGENTS.md                     # AI メンテナンス・バイブコーディング用完全仕様書
├── .vscode/                      # VS Code ワークスペース設定＆独自シンタックス拡張
└── sample/                       # プロトタイプサンプル（使うときはcompose.yaml記載のマウントを有効にすること。）
└── app/
    ├── server.js                 # 【触らなくてOK】開発サーバー & ビルド実行スクリプト
    ├── package.json              # 依存パッケージ & #imports エイリアス定義
    ├── lib/                      # 【触らなくてOK】エンジン層（SiteRenderer, LightDOM 等）
    ├── src/                      # 【拡張時に触る場所】UI部品・構文ルール・全体CSS
    │   ├── main.css              # サイト全体のスタイル・テーマ変数
    │   ├── markdown/             # （ルート直下 markdown/ の実体）
    │   ├── syntax/               # Markdown 独自構文ルール（置くと自動読み込み）
    │   └── components/           # Web Components 部品（置くと自動読み込み）
    │       └── layout/           # 骨格コンポーネント（html, head, header, main, footer）
    └── dist/                     # （ルート直下 html/ の実体）
```

---

## クイックスタート（Docker 環境）

### 1. 開発サーバーの起動（ホットリロード）

```bash
docker compose up
```

起動後、ブラウザで `http://localhost:3480` にアクセスし、ルート直下の `markdown/` 内のファイルを編集すると即座にプレビューが更新されます。

### 2. 本番用静的 HTML のビルド

```bash
docker compose exec bun_lit bun run build
```

ビルド完了後、ルート直下の **`html/`**（実体：`app/dist/`）にすべての CSS・JS・画像がインライン化された単一 HTML ファイル群が出力されます。ブラウザで直接開いて確認したり、そのまま GitHub Pages 等へデプロイできます。

---

## 独自の記述構文（クイックリファレンス）

タブ文字（`\t`）または統一されたスペース幅によるインデントで階層を表現します（タブとスペースの混在はエラーになります）。

```markdown
<<< html{lang="ja" data-theme="light" class="sl-theme-light"}
	<<< head
		<__title[ページタイトル]__>
		<__meta{name="viewport" content="width=device-width, initial-scale=1.0"}__>

	<<< header
		[📚 Bun + Lit Stack Docs](./index.html)
		<__theme-toggle__>

	<<< main
		<<< div{class="page-container"}
			<<< div{class="article-card"}
				<<< article-body{class="markdown-body"}
					# 見出し

					通常通り **Markdown** や数式（$E=mc^2$）、Mermaid図解が書けます。

					<__button[コマンドをコピー]{variant="primary" copy="docker compose up"}__>

					<<< tabs
						### タブ1
						タブ1の中身

						### タブ2
						タブ2の中身

			<__toc-sidebar__>

	<<< footer
		© 2026 Bun + Lit Stack Docs
```

詳しい仕様やコンポーネント一覧は、`markdown/guides/` および `markdown/references/` 配下のドキュメントを参照してください。

---

## ⚠️ VS Code で使用する際の注意事項（重要）

本プロジェクト独自の `<<<` や `<__...__>` 構文、および深いタブインデントは、標準の Markdown バリデータやフォーマッタと干渉するため、以下の点にご注意ください。

### 1. ルートフォルダ（`BunLitMarkDown/`）を VS Code で開くこと
リポジトリ直下の `.vscode/settings.json` に、以下のワークスペース限定設定が含まれています。
* `.md` ファイルをこのプロジェクト内でのみ `Pug Markdown` 言語モードとして扱う設定
* タブインデント（幅4）の強制と、保存時の自動フォーマット（インデント破壊）の無効化
* 標準 Markdown バリデータ（HTMLタグ閉じ忘れ警告）および `indentRainbow` / `markdownlint` の警告抑制

※ `app/` フォルダ単体ではなく、必ず `.vscode/` と `markdown/` / `html/` シンボリックリンクが含まれる **ルートフォルダ（`BunLitMarkDown/`）** を VS Code で開いてください。

### 2. 独自シンタックスハイライト拡張の有効化（任意・推奨）
深いインデント階層内でも見出し・コードブロック・独自構文を正しく色分けするためのローカル拡張機能が `.vscode/extensions/pug-markdown` に同梱されています。

有効化する場合は、リポジトリルートで以下のコマンドを 1 回だけ実行し、VS Code で `Developer: Reload Window` を実行してください。

```bash
ln -sf "$(pwd)/.vscode/extensions/pug-markdown" ~/.vscode/extensions/pug-markdown-syntax
```

* この拡張機能はワークスペースの `.vscode/settings.json` が有効な場合のみ `.md` に適用されるため、**他のリポジトリの通常の Markdown ファイルには影響しません**。

### 3. AI を使った継続メンテナンスについて
リポジトリ直下の `AGENTS.md` に、AI コーディングエージェント向けの設計原則・禁止事項・トラブルシューティングがまとめられています（多くの AI ツールはルート直下の `AGENTS.md` を自動読み込みします）。AI に機能追加や修正を依頼する際は、`AGENTS.md` を参照させてください。
