<<< html{lang="ja" data-theme="light" class="sl-theme-light"}
	<<< head
		<__title[3. コンポーネント作成のお作法]__>
		<__meta{name="viewport" content="width=device-width, initial-scale=1.0"}__>
		<__meta{name="description" content="LightDOM と LitElement の使い分けとコピペ用テンプレート"}__>

	<<< header
		[📚 Bun + Lit Stack Docs](../index.html)
		<__theme-toggle__>

	<<< main
		<<< div{class="page-container"}
			<<< div{class="article-card"}
				<<< article-body{class="markdown-body"}
					# 3. コンポーネント作成のお作法

					新しい独自タグ（例：`<<< alert-box` や `<__badge[NEW]__>`）を追加するときは、`src/components/` に `.js` ファイルを1つ置くだけで自動認識されます。

					---

					## 1. ファイル名の命名ルール

					`lib/module/component-helper.js` は、HTML に登場したタグ名から以下のルールでファイルを自動検索します。

					* **Markdown で `<<< sample` や `<__sample__>` と書く**
						→ HTML では `<md-sample>` になる
						→ ファイルは **`src/components/md-sample.js`** に置く
					* **Markdown で `<__my-widget__>`（ハイフン付き）と書く**
						→ HTML では `<my-widget>` になる
						→ ファイルは **`src/components/my-widget.js`** に置く

					---

					## 2. どちらのクラスを継承すべきか？（使い分け基準）

					コンポーネントを作るときは、**用途に合わせて親クラス（`LightDOM` か `LitElement`）を選びます**。

					| 選び方 | 継承するクラス | 向いているコンポーネントの例 |
					| :--- | :--- | :--- |
					| **基本はこちら（全展開）** | `extends LightDOM` (`#LightDOM`) | レイアウト枠、目次、タブ、タイムライン、リンクカードなど。**静的HTMLに中身をそのまま残したい部品**や、`src/main.css` のテーマ変数をそのまま当てたい部品。 |
					| **カプセル化したいとき** | `extends LitElement` (`lit`) | 複雑な計算機、専用プレイヤー、外部CSSに絶対干渉されたくない独立ウィジェット。**コンポーネント内に CSS を閉じ込めたい部品**。 |

					---

					## 3. コピペ用テンプレート A：`LightDOM` 継承（標準・全展開）

					`LightDOM`（`lib/class/LightDOM.js`）を継承すると、以下の3つがすべて自動処理されます。
					1. Shadow DOM の無効化（`createRenderRoot() { return this; }`）
					2. 初期の子要素の退避（`this.slotNodes` ゲッターでそのまま展開可能）
					3. ビルド済み静的 HTML（`data-prerendered="true"`）を開いたときの二重描画防止

					```javascript
					import { html } from 'lit';
					import { LightDOM } from '#LightDOM';

					export class MdSample extends LightDOM {
						static properties = {
							title: { type: String },
						};

						connectedCallback() {
							super.connectedCallback();
							// ビルド済みHTMLを開いたときのクリックイベント再接続（必要な場合のみ）
							if (this._isPrerendered) {
								queueMicrotask(() => {
									// this.querySelector('button')?.addEventListener('click', ...);
								});
							}
						}

						render() {
							// スタイルは src/main.css に記述する
							return html`
								<div class="md-sample-box">
									${this.title ? html`<strong>\${this.title}</strong>` : ''}
									<div class="md-sample-body">${this.slotNodes}</div>
								</div>
							`;
						}
					}

					customElements.define('md-sample', MdSample);
					```

					---

					## 4. コピペ用テンプレート B：`LitElement` 継承（Shadow DOM・カプセル化）

					コンポーネント内に `static styles = css` を書いてスタイルを完全に閉じ込めたい場合は、公式の `LitElement` をそのまま継承します。

					```javascript
					import { LitElement, html, css } from 'lit';

					export class MdIsolatedWidget extends LitElement {
						static styles = css`
							:host {
								display: block;
								padding: 1rem;
								border: 1px solid var(--surface-3);
								border-radius: 8px;
							}
						`;

						static properties = {
							label: { type: String },
						};

						render() {
							return html`
								<div class="widget-header">${this.label}</div>
								<!-- Shadow DOM では標準の <slot> がそのまま使える -->
								<slot></slot>
							`;
						}
					}

					customElements.define('md-isolated-widget', MdIsolatedWidget);
					```

			<__toc-sidebar__>

	<<< footer
		© 2026 Bun + Lit Stack Docs
