# AGENTS.md — プロジェクト完全仕様書（AI メンテナンス＆バイブコーディング用ガイド）

このドキュメントは、AI コーディングエージェントがこのリポジトリのコード解析・バグ修正・新機能追加・リファクタリングを行う際に**必ず最初に読むべき正規仕様書**です。

---

## 1. プロジェクト概要と技術スタック

TypeScript・Vite・Webpack を一切使わず、**Bun のネイティブ機能と標準 Web 技術（Web Components + CSS Custom Properties）だけ**で構成された、自己完結型（単一 HTML 出力）の静的サイトジェネレーター（Pug-Markdown ハイブリッド）です。

* **ランタイム / バンドラー / HTTPサーバー**: Bun (`Bun.serve`, `Bun.build`, `HTMLRewriter`, `Bun.Glob`)
* **Markdown パーサー**: `marked` + カスタム構文拡張 (`app/src/syntax/*.js`)
* **UI コンポーネント**: `lit`（Pure JavaScript / JSDoc 不要）
* **アクセシビリティ / 状態機械**: `@zag-js/*` (`#zag-controller` 経由)
* **UI プリミティブ**: `@shoelace-style/shoelace`
* **CSS / デザイントークン**: `open-props` + `app/src/main.css`
* **本番ビルド（CSR プリレンダリング）**: 純粋な Bun（format: iife による単一 HTML 直接出力）

---

## 2. 厳守すべき 5 つの設計原則（絶対に壊してはいけないルール）

AI が修正・追加を行う際は、以下の原則に違反する実装（Vite 導入、TypeScript 化、SPA ルーティング化、外部アセットファイル分割、暗黙のグローバル状態共有など）を**絶対に提案・実装しないでください**。

1. **1 Markdown ＝ 1 HTML の 1 対 1 変換**:
   * `markdown/foo.md` はそのまま `html/foo.html`（実体：`app/dist/foo.html`）になります。サブフォルダ（例：`markdown/guides/intro.md` → `html/guides/intro.html`）にも対応しています。
   * 他の `.md` ファイルを自動スキャンして一覧を生成したり、SQLite 等の外部ストアでページ間データを共有したりする仕組みは廃止済みです。ページ間リンクは Markdown 内に相対リンクで記述します。
2. **完全自己完結型の単一 HTML 出力**:
   * バンドルされた CSS と JS は、外部ファイル参照ではなく `<template id="assets">` を介して `<style>` と `<script type="module">` の**生テキストとしてインライン埋め込み**されます。
   * ローカル画像も `app/src/syntax/image.js` により、`.svg` は生 `<svg>` として、`.webp` / `.png` / `.jpg` 等は Base64 Data URI としてインライン埋め込みされます。
3. **使用コンポーネント限定バンドル**:
   * `app/src/components/` を全件バンドルせず、Markdown 変換後の HTML に実際に登場したカスタムタグ（ハイフン付きタグ）だけを検出して `Bun.build` に渡します。
4. **Light DOM（全展開）優先と使い分け**:
   * ビルド後の静的 HTML ファイル単体で中身がすべて見えるよう、原則として `extends LightDOM`（`#LightDOM`）を使います。
   * 外部 CSS から完全に隔離したい独立ウィジェットのみ `extends LitElement`（Shadow DOM）を使います。
5. **クライアントサイド単一描画（CSR）と LightDOM のシンプル化**:
   * `bun run build` 時、Playwright が CSR 完了後の `<html>` に `IIFE 形式の <script> インライン注入（file:// 直開き対応）` を付与して保存します。Light DOM コンポーネントはこれを見て再描画（`performUpdate`）をスキップし、イベントリスナーのみ再接続します。

---

## 3. ディレクトリ構成と責務境界

ルート直下に作業用シンボリックリンク（`markdown` と `html`）を配置し、最短動線で執筆・確認できるように設計されています。

```text
BunLitMarkDown/
├── markdown -> app/src/markdown  # 記事・ドキュメント本体（執筆・画像追加の作業窓口）
├── html -> app/dist              # ビルドされた単一 HTML 成果物の確認窓口
├── compose.yml                   # Docker Compose 設定（サービス名: bun_lit）
├── README.md                     # リポジトリ概要・クイックスタート・VS Code 注意事項
├── AGENTS.md                     # 本ドキュメント（AI 向け正規仕様書）
├── .vscode/                      # VS Code ワークスペース設定＆独自シンタックス拡張
│   ├── settings.json             # *.md を pug-markdown に紐付け、タブ幅4・警告抑制
│   └── extensions/pug-markdown/  # インデント階層対応の独自シンタックスハイライト定義
└── app/
    ├── server.js                 # エントリーポイント（devサーバー:3480 / build:Playwright出力）
    ├── package.json              # 依存関係と Node/Bun 標準の #imports エイリアス定義
    ├── lib/                      # 【エンジン層】共通基盤（変更時は全体への影響に注意）
    │   ├── class/
    │   │   ├── SiteRenderer.js   # 1ページの Markdown 解析〜アセット注入〜HTML生成の司令塔
    │   │   └── LightDOM.js       # Light DOM コンポーネント用基底クラス（#LightDOM）
    │   └── module/
    │       ├── syntax-helper.js  # src/syntax/*.js を自動スキャンして Marked を構築
    │       ├── component-helper.js# HTML内の使用カスタムタグを検出し Bun.build で生テキスト化
    │       ├── indent-rule.js    # インデント階層の厳格解析と SyntaxError 送出
    │       └── zag-controller.js # Lit ReactiveController と Zag.js のブリッジ（#zag-controller）
    ├── src/                      # 【ユーザー実装層】UI部品・構文ルール・全体CSS
    │   ├── main.css              # グローバルCSS・ライト/ダークテーマ変数・LightDOM部品のスタイル
    │   ├── markdown/             # コンテンツ実体（guides/, references/, images/ 等）
    │   ├── syntax/               # Markdown 独自構文ルール定義（置くと自動読み込み）
    │   │   ├── block-tag.js      # ブロック構文 (<<< 要素名) と単独行コンポーネント
    │   │   ├── inline-tag.js     # インライン構文 (<__要素名[テキスト]{属性}__>)
    │   │   ├── code-block.js     # コードブロック変換 (mermaid -> <md-mermaid>, 他 -> <md-code>)
    │   │   └── image.js          # ローカル画像のインライン展開 (SVG生展開 / 他Base64化)
    │   └── components/           # Web Components 群（タグ名とファイル名が 1対1 対応）
    │       ├── layout/           # 骨格コンポーネント（<layout-html> なら layout/html.js）
    │       │   ├── html.js
    │       │   ├── head.js
    │       │   ├── header.js
    │       │   ├── main.js
    │       │   └── footer.js
    │       ├── md-*.js           # Markdown 独自タグ用コンポーネント（<md-tabs> なら md-tabs.js）
    │       └── *.js              # ハイフン付きカスタム要素（<theme-toggle> なら theme-toggle.js）
    └── dist/                     # bun run build で生成される本番用静的 HTML 実体
```

### `app/package.json` の `#imports` エイリアス
* `#LightDOM` → `./lib/class/LightDOM.js`
* `#zag-controller` → `./lib/module/zag-controller.js`
* `#indent-rule` → `./lib/module/indent-rule.js`

---

## 4. 独自 Pug-Markdown 構文仕様

HTML の閉じタグは存在せず、**インデント（字下げ）の深さ**で階層を判定します。

### 4.1 ブロック構文：`<<< 要素名{属性}`
次の行からインデントを 1 段階深くして中身を記述します。インデントが元の深さに戻ると自動で閉じます。
* **レイアウトタグ** (`html`, `head`, `header`, `main`, `footer`) → `<layout-要素名>` に変換
* **標準 HTML タグ** (`div`, `article`, `section`, `aside`, `nav`) → `<要素名>` そのまま出力
* **それ以外** (`tabs`, `timeline`, `details` 等) → `<md-要素名>` に変換

### 4.2 単体・インライン構文：`<__要素名[テキスト]{属性}__>`
* 1 行単独で書くと `<p>` で囲まれずブロックレベル位置に出力されます（`<__toc-sidebar__>` 等は必ず単独行に記述）。
* 文章中に書くとインライン展開されます。
* 特別扱い:
  * `<__title[文字]__>` → `<meta-title>文字</meta-title>`（`LayoutHead` が `document.title` に反映）
  * `<__meta{...}__>` → `<meta-tag ...>`（`LayoutHead` が `<head>` 内の `<meta>` に反映）
* タグ名規則: ハイフンなし（`button`）は `<md-button>`、ハイフンあり（`theme-toggle`）は `<theme-toggle>` になります。

### 4.3 画像埋め込み：`![alt](パス)` (`app/src/syntax/image.js`)
* `https://...` などの外部 URL はそのまま `<img loading="lazy">` として出力します。
* ローカルパス（`./images/foo.svg` や `../images/foo.webp` 等）は `app/src/markdown/` 基準で自動解決し、`.svg` は `<figure class="inline-svg">` 内に生 `<svg>` として展開、`.webp` / `.png` / `.jpg` 等は Base64 Data URI として `<img>` に埋め込みます。

### 4.4 インデントの厳格ルール (`app/lib/module/indent-rule.js`)
* 各ブロック直後の **1 階層目の行** のインデント（タブ 1 つ、またはスペース N 個）が基準ステップとしてロックされます。
* タブとスペースの混在、基準ステップの倍数以外の字下げ、空ブロックは即座に `SyntaxError` (`[IndentError]`) を投げます。
* フェンスコードブロック（```` ``` ````）内部は `inFence` フラグによりインデント判定をスキップし保護されます。

---

## 5. コンポーネント実装パターン（メンテナンス時の定型）

### パターン A：`LightDOM` 継承（標準・基本）
* `createRenderRoot() { return this; }` により Shadow DOM を作りません。
* `<slot>` は使えないため、親クラスが退避した **`\${this.slotNodes}`** で子要素を展開します。
* `static styles` は効かないため、スタイルは **`app/src/main.css`** に書きます。
* ビルド済み HTML (`this._isPrerendered === true`) では `performUpdate()` がスキップされるため、クリックイベント等は `connectedCallback()` 内で `queueMicrotask` を使って再バインドします。

```javascript
import { html } from 'lit';
import { LightDOM } from '#LightDOM';

export class MdExample extends LightDOM {
	static properties = {
		label: { type: String },
	};

	connectedCallback() {
		super.connectedCallback();
		// dev（初回描画）と build（プリレンダリング後）の両方でイベントを貼る
		queueMicrotask(() => {
			const btn = this.querySelector('button');
			btn?.addEventListener('click', () => console.log(this.label));
		});
	}

	render() {
		return html`
			<div class="md-example">
				<span>\${this.label}</span>
				<div>\${this.slotNodes}</div>
			</div>
		`;
	}
}

customElements.define('md-example', MdExample);
```

### パターン B：`LitElement` 継承（Shadow DOM・完全カプセル化）
外部 CSS から隔離したい独立 UI のみこちらを使います。`static styles = css` と `<slot></slot>` と `@click` が標準通り使えます。

```javascript
import { LitElement, html, css } from 'lit';

export class MdWidget extends LitElement {
	static styles = css`
		:host { display: block; }
	`;

	render() {
		return html`<div class="box"><slot></slot></div>`;
	}
}

customElements.define('md-widget', MdWidget);
```

---

## 6. よくあるバグとトラブルシューティング（AI 診断チェックリスト）

バグ報告を受けたら、まず以下の症状別チェックリストを確認して原因を特定してください。

1. **ビルド後（`html/*.html`）だけ要素が二重に増える・崩れる**
   * **原因**: コンポーネントが `LightDOM` ではなく `LitElement` を直接継承している、または `performUpdate()` をオーバーライドして `super.performUpdate()` を無条件実行している。
   * **対処**: `extends LightDOM` にし、`this._isPrerendered` 時は再描画させない。また `constructor` 内の DOM 操作も `if (!this._isPrerendered)` で囲む。
2. **ビルド後（`html/*.html`）だけボタンやタブのクリックが効かない**
   * **原因**: Lit の `@click=\${...}` は `performUpdate()` スキップ時に再バインドされない。
   * **対処**: `connectedCallback()` 内の `queueMicrotask(() => { ... })` で `querySelector` から `addEventListener` を再接続する（Zag.js 利用時は `this.zag.hostUpdated()` を呼ぶ）。
3. **コンポーネントに書いた CSS（`static styles`）が効かない**
   * **原因**: `extends LightDOM` のコンポーネントに `static styles` を書いている。
   * **対処**: スタイルを `app/src/main.css` に移すか、カプセル化が必要なら `extends LitElement`（Shadow DOM）に変更する。
4. **コンポーネント内に書いた Markdown の中身（テキストや子要素）が消える**
   * **原因**: `extends LightDOM` のコンポーネントで `<slot></slot>` を使っている。
   * **対処**: `<slot></slot>` を `\${this.slotNodes}` に置き換える。
5. **単体コンポーネント（`<__xxx__>`）が `<p>` に囲まれてレイアウトや CSS Grid が崩れる**
   * **原因**: 単独行なのにインライン扱いになっている、または行の前後に余分な文字がある。
   * **対処**: Markdown 側で `<__xxx__>` を独立した 1 行に書く（`app/src/syntax/block-tag.js` の `standaloneComponentBlockExtension` が `<p>` なしで処理する）。
6. **`[IndentError]` が出る**
   * **原因**: `.md` ファイル内でタブとスペースが混在している、または 1 階層目のインデント幅の倍数になっていない。
   * **対処**: `.md` ファイル内のインデントをタブ（`\t`）または半角スペースのどちらかに統一する。

---

## 7. 開発・ビルドコマンド（Docker 環境）

Docker Compose のサービス名は `bun_lit` です。

* **開発サーバー起動（ホットリロード）**: `docker compose up`（`http://localhost:3480`）
* **本番用静的 HTML ビルド**: `docker compose exec bun_lit bun run build`（`html/*.html` を出力）
* **コンテナ再起動（`package.json` や `syntax/` 新規追加時）**: `docker compose restart`
