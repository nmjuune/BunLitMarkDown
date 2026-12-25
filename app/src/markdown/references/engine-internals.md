<<< html{lang="ja" data-theme="light" class="sl-theme-light"}
	<<< head
		<__title[リファレンス③：エンジン層（server.js / lib/）の完全内部仕様]__>
		<__meta{name="viewport" content="width=device-width, initial-scale=1.0"}__>
		<__meta{name="description" content="ブラックボックスをゼロにするための server.js および lib/ 配下全ファイルの内部動作解説"}__>

	<<< header
		[📚 Bun + Lit Stack Docs](../index.html)
		<__theme-toggle__>

	<<< main
		<<< div{class="page-container"}
			<<< div{class="article-card"}
				<<< article-body{class="markdown-body"}
					# リファレンス③：エンジン層の完全内部仕様

					裏側で「何が・どの順番で・なぜ動いているか」を 100% 把握できるよう、`server.js` と `lib/` 配下の全ファイルの役割と内部処理をすべて公開します。

					---

					## 1. `server.js`（エントリーポイント＆ビルド実行）

					プロジェクトの唯一の入り口です。`npm_lifecycle_event`（`bun run dev` か `bun run build` か）を見て動作を切り替えます。

					### 内部で行っている処理のすべて
					1. **`startServer({ port, minify })`**:
						* `Bun.serve` で HTTP サーバーを立ち上げます。
						* リクエスト URL（例：`/intro.html` や `/`）から拡張子 `.html` と先頭 `/` を取り除き、ページID（`intro` や `index`）を取り出します。
						* `site.renderPage(pageId, { minify })` を呼び、返ってきた HTML 文字列を `Content-Type: text/html` で返します。
					2. **`tasks.dev()`**:
						* ポート `3480`・`minify: false` でサーバーを起動し続けます（`bun --watch` によりファイル保存時に自動再起動）。
					3. **`tasks.build()`**:
						* `dist/` フォルダを一度削除して作り直します。
						* ビルド専用の一時サーバーをポート `3481`・`minify: true` で起動します。
						* Playwright（Chromium）をヘッドレス起動し、`site.getPageIds()` で取得した全ページ（`index`, `intro`, ...）へ順番にアクセスします。
						* `waitUntil: 'networkidle'` ＋ `300ms` 待機し、ブラウザ上で Lit コンポーネントや Mermaid 図解の描画（CSR）が完全に終わるのを待ちます。
						* `document.documentElement.dataset.prerendered = 'true'` を `<html>` に刻印し、二重描画防止フラグを立てます。
						* `page.content()` で展開済みの最終 HTML を丸ごと取得し、`dist/{id}.html` へ書き出します。

					---

					## 2. `lib/class/SiteRenderer.js`（1ページ変換の司令塔）

					1つの `.md` ファイルを 1つの `.html` ファイルへ変換するパイプラインです。

					### 内部で行っている 4 ステップ
					1. **Markdown 読み込み**: `src/markdown/{pageId}.md` をテキストとして読み込みます（存在しなければ `null` を返して 404 にします）。
					2. **HTML 断片への変換**: `createMarkdownParser(this.syntaxDir)` で作ったパーサーに `marked.parse(rawMd)` を実行させ、独自構文（`<<<` や `<__...__>`）を含む Markdown を HTML 文字列（`compiledHtml`）に変換します。
					3. **使用アセットのビルド**: `buildUsedAssets({ compiledHtml, ... })` を呼び、**このページの HTML 内に実際に登場したカスタムタグだけの JS** と `main.css` をバンドルして生の文字列 `{ cssText, jsTexts }` を受け取ります。
					4. **`HTMLRewriter` による流し込み**:
						* ベースとなる最小 HTML（`BASE_TEMPLATE`）の中にある 2 つの目印（`<template id="assets"></template>` と `<template id="body"></template>`）を `HTMLRewriter` で捉え、`el.replace(..., { html: true })` で中身に置き換えます（`<template>` タグ自体は消滅します）。

					---

					## 3. `lib/module/syntax-helper.js`（構文ローダー）

					`Marked` インスタンスを組み立てるファクトリ関数です。

					### 内部で行っている処理のすべて
					1. `src/syntax/*.js` をスキャンし、すべての `export` を走査します。
					2. `tokenizer` プロパティを持つオブジェクトは `extensions` 配列（新しい記号の解析用）へ、それ以外は `otherPlugins` 配列（既存レンダラーの上書き用）へ自動分類します。
					3. 標準導入済みのプラグイン（`markedAlert`、`markedKatex`、`gfmHeadingId`）と合体させて `new Marked(...)` を返します。

					---

					## 4. `lib/module/component-helper.js`（使用コンポーネント限定バンドラー）

					ページで使われている部品だけを検出して `Bun.build` にかけるモジュールです。

					### 内部で行っている処理のすべて
					1. **`extractUsedComponentTags(compiledHtml)`**:
						* 正規表現 `/<([a-z][a-z0-9]*-[a-z0-9-]*)/g` を使い、HTML 文字列の中から**ハイフンを含むタグ名**（カスタム要素の必須ルール）を重複なしで抽出します（例：`layout-html`, `md-tabs`, `theme-toggle`）。
					2. **ファイルパスの解決と実在チェック**:
						* `layout-` で始まるタグ（例：`layout-header`）は `src/components/layout/header.js` へマッピングします。
						* それ以外のタグ（例：`md-tabs`）は `src/components/md-tabs.js` へマッピングします。
						* `Bun.file(fullPath).exists()` でファイルが実在するものだけを `jsFiles` 配列に追加します（存在しない未知のハイフンタグがあってもエラーにならず無視されます）。
					3. **`Bun.build` によるインライン用コード生成**:
						* `entryCss`（`src/main.css`）を `Bun.build({ target: 'browser', minify })` でコンパイルし、`@import` された Open Props や Shoelace の CSS をすべて 1 本の文字列（`cssText`）に展開します。
						* `jsFiles` の各ファイルを `Bun.build({ target: 'browser', minify })` でそれぞれ自己完結型の ES Module 文字列（`jsTexts`）にバンドルします。
						* HTML 内の `<script>` タグが途中で閉じられる事故を防ぐため、JS 文字列内の `</script>` だけを `<\/script>` にエスケープして返します。

					---

					## 5. `lib/module/indent-rule.js`（インデント階層パーサー）

					閉じタグなしのインデント構文（`<<< 要素名`）の境界判定と構文エラー検出を行うモジュールです。

					### 内部で行っているアルゴリズム
					1. 開始行（`<<< 要素名`）のインデント幅（`baseWidth`）を基準とします。
					2. 2行目以降を 1 行ずつ走査します。
						* **コードブロック（```` ``` ````）保護**: `inFence` フラグを持ち、コードブロック内部にいる間は空行や浅いインデントがあってもブロックを終了せず、閉じの ```` ``` ```` が来るまで無条件で取り込みます。
						* **終了判定**: インデント幅が `baseWidth` 以下に戻った行が見つかった瞬間にループを終了（ブロッククローズ）します。
					3. **厳格バリデーション**:
						* 最初に現れた 1 階層目の行から「使用文字（タブか半角スペースか）」と「1段階の幅（`stepSize`）」を記憶します。
						* 以降の行で文字種の混在や `stepSize` の倍数違反が見つかった場合、即座に `SyntaxError`（`[IndentError]`）を投げて処理を停止します。
					4. **デデント（字下げ除去）**:
						* 取り込んだ全行の先頭から `baseWidth + stepSize` 文字分だけを削り取り、次のネスト階層がトップレベルとして再帰パースできるようにして返します。

					![Pug-Markdown インデント解析の仕組み図](../images/indent-parser-flow.svg)

					---

					## 6. `lib/class/LightDOM.js`（Light DOM 基底クラス）

					すべての Light DOM コンポーネントが継承する親クラスです。

					### 内部で行っている処理のすべて
					1. `createRenderRoot() { return this; }`: Lit 標準の `this.attachShadow({ mode: 'open' })` を上書きし、カスタム要素自身をレンダリング先（Light DOM）にします。
					2. `constructor()`:
						* `document.documentElement.dataset.prerendered === 'true'` をチェックし、`this._isPrerendered` に保存します。
						* 初回描画時（`!this._isPrerendered`）のみ、ブラウザがパースした初期の子ノード（`this.childNodes`）を配列 `this._slotNodes` に退避します（Lit の初回 `render()` が走る前に退避しないと消えるため）。
					3. `get slotNodes()`: 子クラスから `\${this.slotNodes}` で退避済みノードを参照するためのゲッターです。
					4. `performUpdate()`: `this._isPrerendered === true` の場合、`super.performUpdate()` を呼ばずに即座に `return` することで、Playwright がすでに展開した DOM を Lit が上書き・二重複製するのを防ぎます。

					---

					## 7. `lib/module/zag-controller.js`（Zag.js 接続コントローラー）

					Lit のライフサイクルと Zag.js のステートマシンを接続する `ReactiveController` です。

					### 内部で行っている処理のすべて
					1. コンストラクタで `host.addController(this)` を呼び、コンポーネントの更新タイミング（`hostConnected` / `hostUpdated` / `hostDisconnected`）を購読します。
					2. `VanillaMachine` で Zag.js のマシンを初期化し、状態が変わるたびに `host.requestUpdate()` を呼んで Lit を再描画させます。
					3. `hostUpdated()`（またはプリレンダリング時の手動呼び出し）のタイミングで、コネクタ関数（`zagSwitch.connect` 等）から最新の `api` を生成し、指定された DOM 要素に対して `spreadProps(el, props)` で `aria-*` 属性や `onclick` イベントリスナーを一括適用します。

			<__toc-sidebar__>

	<<< footer
		© 2026 Bun + Lit Stack Docs
