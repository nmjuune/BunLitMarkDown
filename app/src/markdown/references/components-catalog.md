<<< html{lang="ja" data-theme="light" class="sl-theme-light"}
	<<< head
		<__title[リファレンス④：全コンポーネント一覧と使い方カタログ]__>
		<__meta{name="viewport" content="width=device-width, initial-scale=1.0"}__>
		<__meta{name="description" content="src/components 配下の全レイアウト・UIコンポーネントの仕様と記述例まとめ"}__>

	<<< header
		[📚 Bun + Lit Stack Docs](../index.html)
		<__theme-toggle__>

	<<< main
		<<< div{class="page-container"}
			<<< div{class="article-card"}
				<<< article-body{class="markdown-body"}
					# リファレンス④：全コンポーネント一覧と使い方カタログ

					`src/components/` 配下に用意されている全コンポーネント（骨格レイアウト・UI部品）の役割、属性仕様、Markdown での具体的な記述例をまとめています。

					---

					## 1. レイアウト骨格コンポーネント（`src/components/layout/`）

					ページの骨組みを構成するコンポーネントです。`<<< html` のように記述すると、自動的に `<layout-html>` へ変換されます。

					| コンポーネントファイル | Markdown 構文 | 役割・仕様 |
					| :--- | :--- | :--- |
					| `layout/html.js` | `<<< html{lang="ja" ...}` | ページ全体のルート。指定した属性（`lang` や `data-theme`）を `<html>` へ同期し、`localStorage` のテーマ設定を優先適用します。 |
					| `layout/head.js` | `<<< head` | `<head>` 制御用コンテナ。配下の `<__title__>` と `<__meta__>` を実際の `<head>` 内へ展開します。 |
					| `layout/header.js` | `<<< header` | 画面上部に追従（`sticky`）するナビゲーションバー（`<header class="site-header">`）を生成します。 |
					| `layout/main.js` | `<<< main` | ページのメインコンテンツ領域（`<main class="content-main">`）を生成します。 |
					| `layout/footer.js` | `<<< footer` | 画面最下部のフッター領域（`<footer class="site-footer">`）を生成します。 |

					### 基本ページ骨格の記述例

					```markdown
					<<< html{lang="ja" data-theme="light" class="sl-theme-light"}
						<<< head
							<__title[ページタイトル]__>
							<__meta{name="viewport" content="width=device-width, initial-scale=1.0"}__>
							<__meta{name="description" content="ページの説明文"}__>

						<<< header
							[📚 サイト名](../index.html)
							<__theme-toggle__>

						<<< main
							# ここに本文を書く

						<<< footer
							© 2026 Bun + Lit Stack Docs
					```

					---

					## 2. メタ情報・ナビゲーション系コンポーネント

					### ① `meta-title.js` / `meta-tag.js`（ページタイトル・メタタグ）
					`<<< head` の内部に単独行で記述します。

					* **構文**: `<__title[表示したいタイトル]__>` / `<__meta{name="..." content="..."}__>`
					* **仕様**: `LayoutHead` によって読み取られ、`document.title` および `<head>` 内の `<meta>` タグへ反映されます。

					### ② `theme-toggle.js`（ライト／ダークモード切替スイッチ）
					`<<< header` 内に配置する Zag.js（`@zag-js/switch`）ベースのテーマ切替スイッチです。

					* **構文**: `<__theme-toggle__>`
					* **属性**: なし
					* **仕様**: クリックすると `data-theme`（`light` / `dark`）と `sl-theme-*` クラスを切り替え、`localStorage` に選択状態を保存します。

					### ③ `toc-sidebar.js`（追従目次サイドバー）
					記事内の `h2` と `h3` 見出しを自動収集し、スムーズスクロール付きの追従目次を生成します。

					* **構文**: `<__toc-sidebar__>`（必ず単独行に記述）
					* **属性**: なし
					* **仕様**: `.page-container` の 2 列目（右側）に配置すると、スクロールに追従（`sticky`）する目次カードとして表示されます。

					```markdown
					<<< main
						<<< div{class="page-container"}
							<<< div{class="article-card"}
								<<< article-body{class="markdown-body"}
									# 記事タイトル
									## 見出し1
									### 小見出し1-1

							<__toc-sidebar__>
					```

					---

					## 3. コンテンツ装飾・UI コンポーネント（`md-*.js`）

					記事本文の中で使うインタラクティブ部品やレイアウト部品です。

					### ① `md-button.js`（ボタン・ワンクリックコピー）
					Shoelace の `<sl-button>` をラップしたボタンコンポーネントです。

					* **構文**: `<__button[ボタン文字]{variant="primary" copy="コピーする文字列"}__>`
					* **属性**:
						* `variant`: `"default"` / `"primary"` / `"success"` / `"neutral"` / `"warning"` / `"danger"`
						* `copy`: 指定するとクリック時にその文字列をクリップボードへコピーし、一時的に「✅ コピーしました」と表示します。

					```markdown
					<__button[起動コマンドをコピー]{variant="primary" copy="docker compose up"}__>
					```

					### ② `md-card.js`（リンクカード）
					タイトルと説明文付きの外部・内部リンクカードを表示します。

					* **構文**: `<__card[カードタイトル]{url="リンク先URL" desc="説明文"}__>`
					* **属性**:
						* `url`: 遷移先の URL（`http` から始まる場合は別タブで開きます）
						* `desc`: カード下部に表示する補足説明テキスト

					```markdown
					<__card[Bun 公式ドキュメント]{url="https://bun.sh" desc="Bun の公式リファレンスとガイド"}__>
					```

					### ③ `md-tabs.js`（タブ切り替えコンテナ）
					複数のコンテンツをタブで切り替えて表示します。

					* **構文**: `<<< tabs`（ブロック構文）
					* **内部ルール**: 配下に書いた **`### 見出し` がタブのラベル** になり、次の `###` までの要素がそのタブのパネル中身になります。

					```markdown
					<<< tabs
						### タブA
						タブAの中身をここに書きます。

						### タブB
						```javascript
						console.log('タブBのコードブロックも入れられます');
						```
					```

					### ④ `md-timeline.js`（タイムライン・ステップ表示）
					手順や時系列の出来事を縦線とドット付きのタイムライン形式で表示します。

					* **構文**: `<<< timeline`（ブロック構文）
					* **内部ルール**: 配下に書いた **`### 見出し` が各ステップのタイトル** になり、その下の段落がステップの説明文になります。

					```markdown
					<<< timeline
						### Step 1: ファイル作成
						`src/markdown/` に `.md` ファイルを追加します。

						### Step 2: ビルド実行
						`bun run build` で単一 HTML を出力します。
					```

					### ⑤ `md-details.js`（折りたたみアコーディオン）
					クリックで開閉できる折りたたみボックスを表示します。

					* **構文**: `<<< details{summary="見出しテキスト"}`（ブロック構文）
					* **属性**:
						* `summary`: 閉じているときに表示されるクリック見出し

					```markdown
					<<< details{summary="詳細仕様を表示する"}
						折りたたまれた中身です。リストやコードブロックも自由に入れられます。
					```

					### ⑥ `md-code.js`（コピーボタン付きコードブロック）
					通常のフェンスコードブロック（```` ```js ```` 等）を書くと `src/syntax/code-block.js` によって自動的に `<md-code>` でラップされます。

					* **仕様**: Highlight.js によるシンタックスハイライトに加え、右上に `<sl-copy-button>` を自動配置します（手動で `<<< code` と書く必要はありません）。

					### ⑦ `md-mermaid.js`（Mermaid 図解レンダラー）
					言語に `mermaid` を指定したコードブロック（```` ```mermaid ````）を書くと自動的に `<md-mermaid>` へ変換されます。

					* **仕様**: 現在のテーマ（ライト／ダークモード）を自動判定し、フローチャートやシーケンス図を SVG として描画します。

			<__toc-sidebar__>

	<<< footer
		© 2026 Bun + Lit Stack Docs
