<<< html{lang="ja" data-theme="light" class="sl-theme-light"}
	<<< head
		<__title[Bun + Lit Stack Docs]__>
		<__meta{name="viewport" content="width=device-width, initial-scale=1.0"}__>
		<__meta{name="description" content="Bun + Lit + Markdown で作る静的ドキュメントサイト"}__>

	<<< header
		[📚 Bun + Lit Stack Docs](./index.html)
		<__theme-toggle__>

	<<< main
		# 📚 技術ドキュメント一覧

		Pug より爆速で書ける超拡張 Markdown 静的サイトジェネレーターです。

		## 記事・サンプル
		- **[Bun + Lit + Shoelace + Zag.js + Open Props で単一HTMLを作る](./intro.html)**
			TypeScript や Vite を使わず、Bun と Web 標準技術だけで作る静的サイト環境の解説
		- **[全プラグイン＆独自構文サンプル集](./syntax-guide.html)**
			Mermaid 図解、KaTeX 数式、タブ、タイムラインなどの記述サンプル

		## 使い方・お作法ガイド（`guides/`）
		- **[1. 全体の仕組みとフォルダ構成](./guides/architecture.html)**
			1つの `.md` が `.html` になる変換フローと、全フォルダ・ファイルの役割一覧
		- **[2. 独自構文リファレンス・お作法集](./guides/syntax.html)**
			ブロック構文（`<<<`）、インライン構文（`<__...__>`）、厳格なインデントルールのまとめ
		- **[3. コンポーネント作成のお作法](./guides/components.html)**
			`LightDOM` と `LitElement` の使い分け基準とコピペ用テンプレート
		- **[4. CSS・テーマ管理とビルドの仕組み](./guides/css-and-build.html)**
			`src/main.css` のテーマ変数管理と `dev` / `build`（Playwright）の動作仕様
		- **[5. Shadow DOM と Light DOM のお作法](./guides/dom-modes.html)**
			カプセル化と全展開の設計思想の違い・実践的な使い分けガイド

		## 詳細技術リファレンス（`references/`）
		- **[リファレンス①：独自構文（src/syntax/）の作成仕様](./references/syntax-api.html)**
			Marked 拡張オブジェクトの構造、ブロック／インライン構文の作り方、トークン解析 API の詳細
		- **[リファレンス②：コンポーネント（src/components/）の作成仕様](./references/component-api.html)**
			Light DOM と Shadow DOM の API 仕様、属性マッピング、Shoelace / Zag.js 連携ガイド
		- **[リファレンス③：エンジン層（server.js / lib/）の完全内部仕様](./references/engine-internals.html)**
			`server.js` および `lib/` 配下全ファイルの内部動作解説
		- **[リファレンス④：全コンポーネント一覧と使い方カタログ](./references/components-catalog.html)**
			`src/components/` 配下の全レイアウト・UIコンポーネントの属性仕様と記述例まとめ
		- **[リファレンス⑤：lib/ 配下の全クラス・モジュール API 仕様](./references/lib-api.html)**
			`lib/class/` と `lib/module/` の全エクスポート関数・クラス・引数・戻り値・エイリアス仕様


	<<< footer
		© 2026 Bun + Lit Stack Docs
