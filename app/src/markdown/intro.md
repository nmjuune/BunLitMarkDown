<<< html{lang="ja" data-theme="light" class="sl-theme-light"}
	<<< head
		<__title[Bun + Lit + Shoelace + Zag.js + Open Props で単一HTMLを作る]__>
		<__meta{name="viewport" content="width=device-width, initial-scale=1.0"}__>
		<__meta{name="description" content="TypeScriptやViteを使わず、BunとWeb標準技術だけで作る静的サイト環境の解説"}__>
		<__meta{property="og:title" content="Bun + Lit + Shoelace + Zag.js + Open Props で単一HTMLを作る"}__>
		<__meta{property="og:type" content="article"}__>

	<<< header
		[📚 Bun + Lit Stack Docs](./index.html)
		<__theme-toggle__>

	<<< main
		<<< div{class="page-container"}
			<<< div{class="article-card"}
				<<< article-body{class="markdown-body"}
					# Bun + Lit + Shoelace + Zag.js + Open Props で単一HTMLを作る

					📅 2026-12-23　`#Bun` `#Lit` `#Shoelace` `#Zag.js` `#OpenProps` `#Markdown`

					---

					## この技術スタックの概要

					TypeScript や Vite などの重いビルドツールを一切使わず、**Bun のネイティブ機能と標準 Web 技術（Web Components + CSS Custom Properties）だけ**で構築した Markdown ドリブンのドキュメント環境です。

					<<< tip{title="このページの仕組み"}
						1つの `.md` ファイルがそのまま 1つの `.html` ファイルに1対1で対応します。`<<< head` や `<<< header`、`<<< main`、`<<< footer` を使って、HTML を1から書く感覚で爆速でページを構築できます。

					## クイックスタート

					<__button[起動コマンドをコピー]{variant="primary" copy="docker compose up"}__>

			<__toc-sidebar__>

	<<< footer
		© 2026 Bun + Lit Stack Docs
