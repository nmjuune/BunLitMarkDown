<<< html{lang="ja" data-theme="light" class="sl-theme-light"}
	<<< head
		<__title[2. 独自構文リファレンス・お作法集]__>
		<__meta{name="viewport" content="width=device-width, initial-scale=1.0"}__>
		<__meta{name="description" content="ブロック構文・インライン構文・インデントの厳格ルールまとめ"}__>

	<<< header
		[📚 Bun + Lit Stack Docs](../index.html)
		<__theme-toggle__>

	<<< main
		<<< div{class="page-container"}
			<<< div{class="article-card"}
				<<< article-body{class="markdown-body"}
					# 2. 独自構文リファレンス・お作法集

					このシステムでは、標準の Markdown に加えて **「ブロック構文（`<<<`）」** と **「単体・インライン構文（`<__...__>`）」** の2種類だけを使います。HTMLの閉じタグは不要です。

					---

					## 1. ブロック構文：`<<< 要素名{属性}`

					中身を持つ要素は `<<< 要素名` で始め、次の行から**インデント（字下げ）を1段階深く**して中身を書きます。インデントが元の深さに戻った時点で自動的に閉じられます。

					### 要素名による変換ルールの違い（お作法①）

					`src/syntax/block-tag.js` により、書いた要素名に応じて出力される HTML タグが3パターンに分かれます。

					| 分類 | 対象となる要素名 | 出力される HTML タグ |
					| :--- | :--- | :--- |
					| **レイアウト骨格** | `html`, `head`, `header`, `main`, `footer` | `<layout-html>`, `<layout-head>` など |
					| **標準HTMLタグ** | `div`, `article`, `section`, `aside`, `nav` | `<div>`, `<article>` など（そのまま出力） |
					| **UIコンポーネント** | 上記以外のすべて（`tabs`, `timeline`, `tip` など） | `<md-tabs>`, `<md-timeline>`, `<md-tip>` など |

					### 属性の書き方

					要素名の直後に `{キー="値"}` を並べます（半角スペース区切り）。属性値は必ずダブルクォーテーション `"` で囲みます。

					```markdown
					<<< div{class="page-container" id="main-area"}
						中身をここに書く
					```

					---

					## 2. インライン・単体構文：`<__要素名[テキスト]{属性}__>`

					中身を持たない部品やメタ情報は `<__` と `__>` で囲みます。

					* **1行単独で書いた場合**: `<p>` タグで囲まれず、そのまま HTML タグとして出力されます（`<__toc-sidebar__>` などは必ず単独行に書きます）。
					* **文章の途中に書いた場合**: インライン要素として文章内に展開されます。

					### 特殊な名前（`<head>` 制御用）

					* `<__title[ページタイトル]__>` → `<meta-title>ページタイトル</meta-title>` に変換され、`LayoutHead` が `document.title` に反映します。
					* `<__meta{name="description" content="..."}__>` → `<meta-tag ...>` に変換され、`LayoutHead` が `<head>` 内の `<meta>` タグとして追加します。

					### コンポーネントのタグ名ルール（お作法②）

					* **ハイフンを含まない名前**（例：`<__button[押す]__>`）→ 自動的に `md-` が付いて `<md-button>押す</md-button>` になります。
					* **ハイフンを含む名前**（例：`<__theme-toggle__>`）→ そのまま `<theme-toggle></theme-toggle>` になります。

					---

					## 3. インデントの厳格ルール（お作法③）

					`lib/module/indent-rule.js` が以下のルールを厳密にチェックし、違反すると `SyntaxError`（`[IndentError]`）になります。

					1. **1階層目のインデントが基準になる**:
						ブロックの直後に書いた最初の行の字下げ（例：タブ1つ、または半角スペース2つ）がそのブロックの「1段階の幅」としてロックされます。
					2. **タブとスペースの混在禁止**:
						最初にタブを使ったら最後までタブのみ、スペースを使ったらスペースのみで統一する必要があります。
					3. **基準幅の倍数で字下げする**:
						タブ1つ基準なら次はタブ2つ、スペース2つ基準なら次はスペース4つというように、必ず基準の倍数でネストします（中途半端な字下げはエラーになります）。
					4. **空ブロック禁止**:
						`<<< main` の直下にインデントされた中身が1行もない場合はエラーになります。

					![Pug-Markdown インデント解析の仕組み図](../images/indent-parser-flow.svg)

			<__toc-sidebar__>

	<<< footer
		© 2026 Bun + Lit Stack Docs
