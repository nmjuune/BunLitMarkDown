<<< html{lang="ja" data-theme="light" class="sl-theme-light"}
	<<< head
		<__title[全プラグイン＆独自構文サンプル集]__>
		<__meta{name="viewport" content="width=device-width, initial-scale=1.0"}__>
		<__meta{name="description" content="Mermaid図解、KaTeX数式、タブ、タイムラインなどの記述サンプル"}__>
		<__meta{property="og:title" content="全プラグイン＆独自構文サンプル集"}__>
		<__meta{property="og:type" content="article"}__>

	<<< header
		[📚 Bun + Lit Stack Docs](./index.html)
		<__theme-toggle__>

	<<< main
		<<< div{class="page-container"}
			<<< div{class="article-card"}
				<<< article-body{class="markdown-body"}
					# 全プラグイン＆独自構文サンプル集

					📅 2026-12-24　`#Markdown` `#Mermaid` `#KaTeX` `#Directive` `#Alert`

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
						MD[src/markdown/*.md] --> Parser[Marked + Plugins]
						Parser --> Lit[Lit Web Components]
						Lit --> Bun[Bun.build]
						Bun --> HTML[dist/*.html 静的ファイル]
					```

					## 3. 数式（marked-katex-extension）

					インライン数式 $E = mc^2$ や、ブロック数式もそのまま記述できます。

					$$
					f(x) = \int_{-\infty}^{\infty} \hat{f}(\xi)\,e^{2 \pi i \xi x} \,d\xi
					$$

					## 4. 独自構文（ブロック＆インライン）

					<__button[コマンドをコピー]{variant="primary" copy="docker compose run --rm bun bun run build"}__>

					<__card[Bun 公式ドキュメント]{url="https://bun.sh" desc="Bun のバンドラーや HTTP サーバーの公式リファレンス"}__>

					<<< tabs
						### compose.yml
						```yaml
						services:
						  bun:
						    image: oven/bun:1-alpine
						    working_dir: /app
						    ports:
						      - "3480:3480"
						    volumes:
						      - .:/app
						      - node_modules:/app/node_modules
						```

						### package.json
						```json
						{
						"name": "bun-md-article"
						}
						```

					<<< timeline
						### Step 1: 記事を書く
						`src/markdown/` に `.md` ファイルを追加します。

						### Step 2: 静的HTMLビルド
						`bun run build` を実行すると全プラグイン込みの静的 HTML が出力されます。

					<<< details{summary="クリックして詳細を開く"}
						閉じタグなしのインデント階層ルールにより、ネストされた構造も安全にパースされます。
			<__toc-sidebar__>

	<<< footer
		© 2026 Bun + Lit Stack Docs
