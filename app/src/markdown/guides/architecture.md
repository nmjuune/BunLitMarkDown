<<< html{lang="ja" data-theme="light" class="sl-theme-light"}
	<<< head
		<__title[1. 全体の仕組みとフォルダ構成]__>
		<__meta{name="viewport" content="width=device-width, initial-scale=1.0"}__>
		<__meta{name="description" content="このプロジェクトの全体像と各ファイルの役割解説"}__>

	<<< header
		[📚 Bun + Lit Stack Docs](../index.html)
		<__theme-toggle__>

	<<< main
		<<< div{class="page-container"}
			<<< div{class="article-card"}
				<<< article-body{class="markdown-body"}
					# 1. 全体の仕組みとフォルダ構成

					このプロジェクトは、**「1つの `.md` ファイルが、そのまま 1つの自己完結型 `.html` ファイルになる」** 静的サイトジェネレーターです。フレームワーク特有のルーティングやページ間の暗黙のデータ共有はありません。

					---

					## 変換の流れ（Markdown → HTML）

					```mermaid
					flowchart TD
						MD["src/markdown/〇〇.md"] --> Parser["1. Marked + src/syntax/*.js\n独自構文をHTMLタグへ変換"]
						Parser --> Scan["2. component-helper.js\nHTML内のカスタムタグを検出"]
						Scan --> Build["3. Bun.build\n使われているJSとmain.cssをバンドル"]
						Build --> Inject["4. HTMLRewriter\nベースHTMLのtemplateへ流し込み"]
						Inject --> Dev["dev: そのままブラウザへ返却"]
						Inject --> Prod["build: Playwrightで展開後 dist/〇〇.html に保存"]
					```

					![システム構成図](../images/architecture-flow.svg)

					---

					## フォルダとファイルの役割一覧

					``` text
					app/
					├── server.js                  # 入り口（devサーバー起動 と build処理の実行）
					├── package.json               # 依存パッケージと #エイリアス定義（#LightDOM 等）
					├── lib/                       # 【エンジン層】プロジェクトの土台（普段は触らない）
					│   ├── class/
					│   │   ├── SiteRenderer.js    # 1つの .md を受け取り HTML を組み立てる司令塔
					│   │   └── LightDOM.js        # Light DOM 用コンポーネントの基底クラス
					│   └── module/
					│       ├── syntax-helper.js   # src/syntax/*.js を読み込んで Marked を作る
					│       ├── component-helper.js# HTML内の使用タグだけを検出して Bun.build する
					│       ├── indent-rule.js     # インデント階層の判定とエラーチェック
					│       └── zag-controller.js  # Lit で Zag.js（スイッチ等）を動かす接続器
					├── src/                       # 【ユーザー作業層】普段編集する場所
					│   ├── main.css               # サイト全体のスタイル・テーマ変数
					│   ├── markdown/              # 記事・ページ本体（ファイル名＝出力HTML名）
					│   ├── syntax/                # Markdownの独自構文ルール定義
					│   └── components/            # Web Components（Lit）の部品群
					│       └── layout/            # html, head, header, main, footer の骨格部品
					└── dist/                      # bun run build で出力される本番用静的HTML
					```

					---

					## 設計上の3つの約束事

					1. **1ファイル完結**: `index.md` は `index.html`、`intro.md` は `intro.html` になります。別ファイルの情報を自動でかき集める機能はありません。
					2. **使った部品だけを読み込む**: ページ内に `<__theme-toggle__>` や `<<< tabs` を書いたときだけ、その部品の JS がバンドルされます。
					3. **継承元で描画モードを選べる**: 基底クラスを `LightDOM` にするか `LitElement` にするかを選ぶだけで、コンポーネント単位で Light DOM と Shadow DOM を使い分けられます。

			<__toc-sidebar__>

	<<< footer
		© 2026 Bun + Lit Stack Docs
