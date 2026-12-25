<<< html{lang="ja" data-theme="light" class="sl-theme-light"}
	<<< head
		<__title[4. CSS・テーマ管理とビルドの仕組み]__>
		<__meta{name="viewport" content="width=device-width, initial-scale=1.0"}__>
		<__meta{name="description" content="src/main.css のスタイル管理と dev / build の動作仕様"}__>

	<<< header
		[📚 Bun + Lit Stack Docs](../index.html)
		<__theme-toggle__>

	<<< main
		<<< div{class="page-container"}
			<<< div{class="article-card"}
				<<< article-body{class="markdown-body"}
					# 4. CSS・テーマ管理とビルドの仕組み

					スタイル管理とビルド処理の仕組みをまとめています。

					---

					## 1. CSS の管理ルール（`src/main.css`）

					全コンポーネントを Light DOM で描画しているため、CSS は原則として **`src/main.css` に一括記述** します（`Bun.build` によって自動で1本にまとめられ、各 HTML の `<head>` 内に `<style>` として直接埋め込まれます）。

					### ベースに読み込まれているライブラリ
					* **Open Props**（`open-props/style`, `open-props/normalize`）: `--size-4`、`--radius-3`、`--indigo-5` などのデザイントークンを提供します。
					* **Shoelace**（`light.css`, `dark.css`）: `<sl-copy-button>` や `<sl-details>` などの UI 部品用テーマです。
					* **Highlight.js / KaTeX**: コードブロックの色付けと数式表示用のスタイルです。

					### ライト／ダークモードの切り替え仕組み
					1. `<html data-theme="light" class="sl-theme-light">` と `data-theme="dark"` に応じて、`--surface-1`（背景）、`--text-1`（文字色）などの CSS 変数が切り替わります。
					2. `<__theme-toggle__>` をクリックすると `localStorage.setItem('theme', 'dark' | 'light')` に保存され、別ページへ移動しても選択したモードが維持されます。

					---

					## 2. 開発サーバー（`dev`）と本番ビルド（`build`）の違い

					どちらも入り口は `server.js` ですが、用途によって動きが異なります。

					| コマンド | 動作の仕組み | 用途 |
					| :--- | :--- | :--- |
					| `bun run dev` | ポート `3480` で HTTP サーバーを起動。アクセスされた瞬間に `.md` を変換し、ブラウザ側（CSR）でコンポーネントを展開して表示します。 | 執筆・デザイン調整（保存すると即座に反映） |
					| `bun run build` | 一時サーバー（`3481`）を立ち上げ、Playwright（Chromium）が全ページへアクセス。CSR 完了後に `data-prerendered="true"` を付けて `dist/*.html` へ保存します。 | 公開用の完全静的 HTML ファイル出力 |

					---

					## 3. 公開・デプロイ方法

					`bun run build` を実行すると `dist/` フォルダの中に `index.html` や各記事の `.html` が出力されます。

					* **外部の `.js` や `.css` ファイルは一切生成されません**（すべて1つの HTML ファイル内にインライン化されています）。
					* そのため、`dist/` フォルダの中身をそのまま GitHub Pages、Cloudflare Pages、Netlify、あるいはレンタルサーバーにアップロードするだけで公開できます。

			<__toc-sidebar__>

	<<< footer
		© 2026 Bun + Lit Stack Docs
