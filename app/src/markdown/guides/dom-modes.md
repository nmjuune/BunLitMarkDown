<<< html{lang="ja" data-theme="light" class="sl-theme-light"}
	<<< head
		<__title[5. Shadow DOM と Light DOM のお作法]__>
		<__meta{name="viewport" content="width=device-width, initial-scale=1.0"}__>
		<__meta{name="description" content="LitElement（Shadow DOM）と LightDOM の設計思想とお作法の違い"}__>

	<<< header
		[📚 Bun + Lit Stack Docs](../index.html)
		<__theme-toggle__>

	<<< main
		<<< div{class="page-container"}
			<<< div{class="article-card"}
				<<< article-body{class="markdown-body"}
					# 5. Shadow DOM と Light DOM のお作法

					このプロジェクトでは、**継承する基底クラスを変えるだけ**でコンポーネントごとに Shadow DOM と Light DOM を自由に使い分けることができます。両者は設計思想が真逆であるため、お作法も明確に分かれます。

					---

					## 1. Shadow DOM と Light DOM の比較一覧

					| 比較項目 | Shadow DOM（`extends LitElement`） | Light DOM（`extends LightDOM`） |
					| :--- | :--- | :--- |
					| **基本思想** | **カプセル化**（内部構造やスタイルを外から隠し、衝突を防ぐ） | **全展開**（すべてのタグを通常の HTML として表に出す） |
					| **継承するクラス** | `import { LitElement } from 'lit'` | `import { LightDOM } from '#LightDOM'` |
					| **CSS の書く場所** | コンポーネント内の **`static styles = css\`...\``** | 外の共通 CSS（**`src/main.css`**） |
					| **CSS のスコープ** | 自動でその部品だけに閉じる（`:host` が使える） | ページ全体に効くため、固有のクラス名で衝突を防ぐ |
					| **子要素の受け取り** | HTML 標準の **`<slot></slot>`** | 基底クラスが提供する **`\${this.slotNodes}`** |
					| **内部要素の取得** | `this.shadowRoot.querySelector(...)` | `this.querySelector(...)` |
					| **ビルド後の HTML** | 中身が展開されず空タグになる（JS実行後に描画） | すべての HTML 要素が展開された状態で保存される |

					![Light DOM と Shadow DOM のアーキテクチャ比較図](../images/dom-comparison.svg)

					---

					## 2. 実践的な使い分けの判断基準

					### `extends LightDOM` を選ぶべきケース（推奨・基本）
					* **SEO や HTML 単体での可読性を重視する要素**: 記事本文、目次、ヘッダー、フッター、見出し構造など。
					* **ページ全体の CSS と連動させたい要素**: Open Props の変数や、`src/main.css` のクラス（`.markdown-body` 等）をそのまま内部のタグに適用したい場合。
					* **Markdown の要素をラップするコンテナ**: タブ（`<<< tabs`）やタイムライン（`<<< timeline`）のように、Markdown で書かれた見出しやリストを受け取って整形する場合。

					### `extends LitElement`（Shadow DOM）を選ぶべきケース
					* **デザインを完全に独立させたいUI部品**: 外部の CSS（`normalize.css` や `main.css`）の影響を一切受けたくない複雑なボタン、ダイアログ、専用ツールなど。
					* **コンポーネント単位で完結させたい場合**: `main.css` を汚さず、1つの `.js` ファイルの中に HTML・JS・CSS をすべて閉じ込めて管理したい場合。

					---

					## 3. お作法のまとめ（2つの世界の違い）

					### Shadow DOM（`LitElement`）で絶対にやってはいけないこと
					* `src/main.css` に書いたクラス名（例：`.btn-primary`）がそのまま効くと思うこと（Shadow DOM の壁で遮断されます）。
					* `document.querySelector(...)` で自分の内部要素を探そうとすること（`this.shadowRoot.querySelector(...)` を使います）。

					### Light DOM（`LightDOM`）で絶対にやってはいけないこと
					* `static styles = css\`...\`` にスタイルを書くこと（ShadowRoot がないためブラウザに無視されます。必ず `src/main.css` に書きます）。
					* `<slot></slot>` を使うこと（ブラウザに無視されて中身が消えます。必ず `\${this.slotNodes}` を使います）。
					* プリレンダリング後（`this._isPrerendered === true`）のイベント再接続を忘れること（クリックで動く部品は `connectedCallback()` 内で `addEventListener` を再接続します）。

			<__toc-sidebar__>

	<<< footer
		© 2026 Bun + Lit Stack Docs
