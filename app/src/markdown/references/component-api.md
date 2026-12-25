<<< html{lang="ja" data-theme="light" class="sl-theme-light"}
	<<< head
		<__title[リファレンス②：コンポーネント（src/components/）の作成仕様]__>
		<__meta{name="viewport" content="width=device-width, initial-scale=1.0"}__>
		<__meta{name="description" content="LightDOM と Shadow DOM（LitElement）の両方のAPI仕様・属性マッピング・プリレンダリング対応・Zag.js連携リファレンス"}__>

	<<< header
		[📚 Bun + Lit Stack Docs](../index.html)
		<__theme-toggle__>

	<<< main
		<<< div{class="page-container"}
			<<< div{class="article-card"}
				<<< article-body{class="markdown-body"}
					# リファレンス②：コンポーネントの作成仕様

					`src/components/` に `.js` ファイルを置くと、HTML に該当タグが登場したときだけ自動的にバンドルされます。継承する基底クラスによって **Light DOM** と **Shadow DOM** の2通りの作り方を選べます。

					---

					## 1. Markdown の記述とプロパティの対応関係（共通）

					Markdown 側で書いた `{属性}` や `[テキスト]`、ネストした中身は、HTML 属性や子ノードとしてコンポーネントへそのまま渡ります（Light DOM / Shadow DOM 共通）。

					### Markdown 側の記述例
					```markdown
					<__alert-card[システムメンテナンスのお知らせ]{type="warning" date="2026-12-25"}__>
					```

					### 生成される初期 HTML
					```html
					<alert-card type="warning" date="2026-12-25">システムメンテナンスのお知らせ</alert-card>
					```

					### 属性の型定義（`static properties`）
					```javascript
					static properties = {
						type: { type: String },   // 文字列として受け取る（例: "warning"）
						count: { type: Number },  // 数値として受け取る（例: 10）
						open: { type: Boolean },  // 属性の有無で true / false を受け取る
					};
					```

					---

					## 2. パターン A：Light DOM で作る（`extends LightDOM`）

					HTML にすべての要素を展開したい場合や、`src/main.css` のスタイル・テーマ変数をそのまま当てたい場合は `lib/class/LightDOM.js`（`#LightDOM`）を継承します。

					### `LightDOM` 基底クラスが提供する API

					| メンバー名 | 型 | 説明 |
					| :--- | :--- | :--- |
					| `this.slotNodes` | `Node[]`（ゲッター） | タグの開始〜終了の間に書かれていた初期の子ノード配列。`render()` 内に `${this.slotNodes}` と書くだけで展開できます。 |
					| `this._isPrerendered` | `boolean` | `bun run build` で生成された静的 HTML を開いている場合は `true`、開発サーバー（`dev`）や初回描画時は `false`。 |
					| `performUpdate()` | メソッド | `this._isPrerendered === true` のときは自動的に更新をスキップし、二重描画を防ぎます。 |

					### Light DOM の実装テンプレート（開閉アコーディオンの例）

					```javascript
					import { html } from 'lit';
					import { LightDOM } from '#LightDOM';

					export class MdAccordion extends LightDOM {
						static properties = {
							summary: { type: String },
						};

						connectedCallback() {
							super.connectedCallback();
							// devサーバー（初回描画）でも build済みHTML でも共通でイベントを貼る
							queueMicrotask(() => {
								const trigger = this.querySelector('.acc-trigger');
								const panel = this.querySelector('.acc-panel');
								if (!trigger || !panel) return;

								trigger.addEventListener('click', () => {
									const isOpen = panel.hidden;
									panel.hidden = !isOpen;
									trigger.setAttribute('aria-expanded', String(isOpen));
								});
							});
						}

						render() {
							// スタイルは src/main.css に記述する
							return html`
								<div class="acc-box">
									<button type="button" class="acc-trigger" aria-expanded="false">
										${this.summary}
									</button>
									<div class="acc-panel" hidden>
										${this.slotNodes}
									</div>
								</div>
							`;
						}
					}

					customElements.define('md-accordion', MdAccordion);
					```

					---

					## 3. パターン B：Shadow DOM で作る（`extends LitElement`）

					外部の CSS（`main.css` や `normalize.css`）の影響を完全に遮断し、**1つの `.js` ファイルの中に HTML・JS・CSS をカプセル化したい場合**は、標準の `LitElement` を直接継承します。

					### Shadow DOM 固有のルールと特徴

					1. **CSS は `static styles = css\`...\`` に書く**: コンポーネントの外には一切漏れず、外からの CSS も原則入りません（Open Props の CSS カスタムプロパティ `--surface-1` 等は継承して参照できます）。
					2. **自分自身の装飾は `:host` を使う**: カスタム要素そのものの `display` や余白は `:host { display: block; }` で指定します。
					3. **子要素は標準の `<slot>` で受け取る**: `this.slotNodes` は不要で、HTML 標準の `<slot></slot>` または名前付き `<slot name="...">` を使います。
					4. **プリレンダリング時の二重描画が起きない**: Shadow DOM の中身はブラウザの `ShadowRoot` 内に隔離されるため、`bun run build` で出力された HTML 上で二重に複製される心配がなく、通常の Lit のリアクティブ更新（`@click=${...}` やプロパティ変更による再描画）がそのまま動作します。

					### Shadow DOM の実装テンプレート（カウンター付きカードの破棄されない独立UI例）

					```javascript
					import { LitElement, html, css } from 'lit';

					export class MdCounterCard extends LitElement {
						// Shadow DOM 内に閉じ込められる専用スタイル
						static styles = css`
							:host {
								display: block;
								margin-block: 1rem;
							}
							.card {
								background: var(--surface-1, #ffffff);
								border: 1px solid var(--surface-3, #e2e8f0);
								border-radius: 8px;
								padding: 1rem 1.25rem;
							}
							.header {
								display: flex;
								justify-content: space-between;
								align-items: center;
								margin-bottom: 0.75rem;
							}
							button {
								background: var(--indigo-5, #6366f1);
								color: #ffffff;
								border: none;
								border-radius: 6px;
								padding: 0.4rem 0.8rem;
								cursor: pointer;
								font-weight: bold;
							}
							button:hover {
								opacity: 0.9;
							}
						`;

						static properties = {
							title: { type: String },
							count: { type: Number },
						};

						constructor() {
							super();
							this.title = 'カウンター';
							this.count = 0;
						}

						render() {
							// Shadow DOM では通常の @click やリアクティブ再描画がビルド後もそのまま動く
							return html`
								<div class="card">
									<div class="header">
										<strong>${this.title}</strong>
										<button type="button" @click=${() => this.count++}>
											カウント: ${this.count}
										</button>
									</div>
									<div class="content">
										<!-- Markdown で囲まれた子要素はここに差し込まれる -->
										<slot></slot>
									</div>
								</div>
							`;
						}
					}

					customElements.define('md-counter-card', MdCounterCard);
					```

					---

					## 4. Shoelace UI コンポーネントの組み込み方

					`@shoelace-style/shoelace` の部品を使いたい場合は、使うコンポーネントのファイル先頭で該当部品の JS だけを `import` します（ページで使われたときだけ自動バンドルされます）。

					```javascript
					import { html } from 'lit';
					import { LightDOM } from '#LightDOM';
					import '@shoelace-style/shoelace/dist/components/badge/badge.js';

					export class MdBadge extends LightDOM {
						static properties = {
							variant: { type: String },
						};

						render() {
							return html`
								<sl-badge variant=${this.variant || 'primary'} pill>
									${this.slotNodes}
								</sl-badge>
							`;
						}
					}

					customElements.define('md-badge', MdBadge);
					```

					---

					## 5. Zag.js（`#zag-controller`）の組み込み方

					アクセシビリティ対応のステートマシン（`@zag-js/*`）を使う場合は、`#zag-controller` を利用します（`LightDOM` / `LitElement` どちらでも動作します）。

					```javascript
					import { html } from 'lit';
					import { LightDOM } from '#LightDOM';
					import * as zagSwitch from '@zag-js/switch';
					import { ZagController } from '#zag-controller';

					export class CustomSwitch extends LightDOM {
						zag = new ZagController(
							this,
							zagSwitch.machine,
							{ id: 'my-switch' },
							zagSwitch.connect,
							(api, root) => [
								// Shadow DOM の場合は root が自動的に this.shadowRoot になる
								[root.querySelector('[data-part="root"]'), api.getRootProps()],
								[root.querySelector('[data-part="control"]'), api.getControlProps()],
								[root.querySelector('input'), api.getHiddenInputProps()],
							]
						);

						connectedCallback() {
							super.connectedCallback();
							// LightDOM のプリレンダリング済みHTMLを開いたときのみイベントを再バインド
							if (this._isPrerendered) {
								queueMicrotask(() => this.zag.hostUpdated());
							}
						}

						render() {
							return html`
								<label data-part="root">
									<input />
									<span data-part="control">切替</span>
								</label>
							`;
						}
					}

					customElements.define('custom-switch', CustomSwitch);
					```

			<__toc-sidebar__>

	<<< footer
		© 2026 Bun + Lit Stack Docs
