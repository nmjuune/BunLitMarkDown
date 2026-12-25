<<< html{lang="ja" data-theme="light" class="sl-theme-light"}
	<<< head
		<__title[リファレンス⑤：lib/ 配下の全クラス・モジュール API 仕様]__>
		<__meta{name="viewport" content="width=device-width, initial-scale=1.0"}__>
		<__meta{name="description" content="lib/class と lib/module の全エクスポート関数・クラス・引数・戻り値・エイリアス仕様"}__>

	<<< header
		[📚 Bun + Lit Stack Docs](../index.html)
		<__theme-toggle__>

	<<< main
		<<< div{class="page-container"}
			<<< div{class="article-card"}
				<<< article-body{class="markdown-body"}
					# リファレンス⑤：`lib/` 配下の全クラス・モジュール API 仕様

					`lib/` 配下に格納されている全クラス（`lib/class/`）および全モジュール（`lib/module/`）のファイルパス、`#imports` エイリアス、引数・戻り値の仕様をまとめています。

					---

					## 0. ファイル一覧と `#imports` エイリアス早見表

					| ファイルパス | エイリアス（`package.json`） | エクスポート名 | 役割 |
					| :--- | :--- | :--- | :--- |
					| `lib/class/SiteRenderer.js` | なし（相対パス指定） | `SiteRenderer` (class) | 1つの `.md` を 1つの完結型 `.html` へ変換する |
					| `lib/class/LightDOM.js` | `#LightDOM` | `LightDOM` (class) | Light DOM コンポーネント用の共通基底クラス |
					| `lib/module/syntax-helper.js` | なし（相対パス指定） | `createMarkdownParser` (async fn) | `src/syntax/*.js` を自動ロードして `Marked` を生成する |
					| `lib/module/component-helper.js` | なし（相対パス指定） | `extractUsedComponentTags`, `buildUsedAssets` | 使用カスタムタグの検出と `Bun.build` による生テキスト化 |
					| `lib/module/indent-rule.js` | `#indent-rule` | `extractIndentedBlock` (fn) | インデント階層の境界判定と厳格バリデーション |
					| `lib/module/zag-controller.js` | `#zag-controller` | `ZagController` (class) | Lit と `@zag-js/*` ステートマシンを繋ぐコントローラー |

					---

					## 1. `lib/class/SiteRenderer.js`

					1ページ単位の変換パイプラインを担うメインクラスです（主に `server.js` から呼び出されます）。

					### コンストラクタ：`new SiteRenderer(options)`

					| 引数プロパティ | 型 | 説明 |
					| :--- | :--- | :--- |
					| `options.markdownDir` | `string` | `.md` ファイルが格納されたディレクトリパス（例：`./src/markdown`） |
					| `options.syntaxDir` | `string` | 独自構文定義のディレクトリパス（例：`./src/syntax`） |
					| `options.componentsDir` | `string` | Web Components のディレクトリパス（例：`./src/components`） |
					| `options.entryJs` | `string` | 全ページ共通のエントリー JS パス |
					| `options.entryCss` | `string` | 全ページ共通のエントリー CSS パス（例：`./src/main.css`） |

					### メソッド一覧

					#### ① `async getPageIds()`
					* **引数**: なし
					* **戻り値**: `Promise<string[]>`（例：`['index', 'intro', 'guides/syntax']`）
					* **動作**: `markdownDir` 配下の `**/*.md` を再帰スキャンし、拡張子 `.md` を除いた正規化済みページ ID のソート済み配列を返します。

					#### ② `async renderPage(pageId, options)`
					* **引数**:
						* `pageId` (`string`): 対象ページ ID（例：`'guides/syntax'`）
						* `options.minify` (`boolean`, 省略時 `false`): バンドルする JS / CSS を圧縮するかどうか
					* **戻り値**: `Promise<string | null>`（完成した HTML 文字列。ファイルが存在しない場合や `..` による不正パスの場合は `null`）
					* **動作**: Markdown のパース → 使用コンポーネントの抽出と `Bun.build` → `HTMLRewriter` による `<template id="assets">` と `<template id="body">` への置換を一括実行します。

					---

					## 2. `lib/class/LightDOM.js`（エイリアス：`#LightDOM`）

					Shadow DOM を使わず、通常の DOM（Light DOM）へ全展開するコンポーネントを作る際の親クラスです。

					### 呼び出し方
					```javascript
					import { html } from 'lit';
					import { LightDOM } from '#LightDOM';

					export class MyComponent extends LightDOM {
						render() {
							return html`<div class="box">${this.slotNodes}</div>`;
						}
					}
					```

					### 提供プロパティ・メソッド

					| メンバー | 種別 | 型 | 説明 |
					| :--- | :--- | :--- | :--- |
					| `this.slotNodes` | Getter | `Node[]` | タグの開始〜終了の間に書かれていた初期の子ノード配列。`<slot>` の代わりに `${this.slotNodes}` で展開します。 |
					| `this._isPrerendered` | Property | `boolean` | `document.documentElement.dataset.prerendered === 'true'` のとき `true`（ビルド済み静的 HTML 閲覧時）。 |
					| `createRenderRoot()` | Method | `this` | ShadowRoot を作らず、カスタム要素自身をレンダリング先として返します。 |
					| `performUpdate()` | Method | `void` | `this._isPrerendered === true` のときは再描画をスキップし、要素の二重複製を防ぎます。 |

					---

					## 3. `lib/module/syntax-helper.js`

					`src/syntax/*.js` を自動スキャンして `Marked` インスタンスを構築するファクトリ関数です。

					### `async createMarkdownParser(syntaxDir)`

					* **引数**: `syntaxDir` (`string`) — 構文拡張ファイルが置かれたディレクトリパス
					* **戻り値**: `Promise<Marked>` — 全プラグインと独自構文が登録済みの `Marked` インスタンス
					* **内部仕様**:
						* `syntaxDir/*.js` の全 `export` を走査します（配列エクスポートにも対応）。
						* `item.tokenizer` を持つオブジェクトは `{ extensions }` に、それ以外はプラグイン引数（`markedAlert`, `markedKatex`, `gfmHeadingId` と並列）に登録されます。

					---

					## 4. `lib/module/component-helper.js`

					HTML 内に使われているコンポーネントだけを特定し、単一 HTML 埋め込み用の文字列へバンドルするモジュールです。

					### ① `extractUsedComponentTags(html)`
					* **引数**: `html` (`string`) — Markdown から変換された HTML 文字列
					* **戻り値**: `string[]` — HTML 内に登場したハイフン付きタグ名の重複なし配列（例：`['layout-html', 'md-tabs', 'theme-toggle']`）

					### ② `async buildUsedAssets(params)`
					* **引数**:
						* `params.compiledHtml` (`string`): 変換済み HTML
						* `params.componentsDir` (`string`): コンポーネント格納ディレクトリ
						* `params.entryJs` (`string`): 共通エントリー JS
						* `params.entryCss` (`string`): 共通エントリー CSS
						* `params.minify` (`boolean`): 圧縮フラグ
					* **戻り値**: `Promise<{ cssText: string, jsTexts: string[] }>`
					* **ファイル解決ルール**:
						* `layout-〇〇` → `{componentsDir}/layout/〇〇.js`
						* それ以外の `xxx-yyy` → `{componentsDir}/xxx-yyy.js`
						* ファイルが実在するものだけを `Bun.build({ target: 'browser', format: 'esm' })` にかけ、HTML 破損防止のため `</script>` を `<\/script>` にエスケープした文字列として返します。

					---

					## 5. `lib/module/indent-rule.js`（エイリアス：`#indent-rule`）

					独自ブロック構文（`<<< 要素名`）のインデント階層を切り出すパーサーユーティリティです。

					### `extractIndentedBlock(lines, baseWs, tagName)`

					```javascript
					import { extractIndentedBlock } from '#indent-rule';

					const { endLineIdx, dedentedBody } = extractIndentedBlock(lines, baseWs, 'tabs');
					```

					* **引数**:
						* `lines` (`string[]`): ブロック開始行をインデックス `0` とする残りの全行配列
						* `baseWs` (`string`): 開始行の行頭空白文字列（例：`"\t"` や `"  "`）
						* `tagName` (`string`, 省略時 `'block'`): エラーメッセージに表示するタグ名
					* **戻り値**: `{ endLineIdx: number, dedentedBody: string }`
						* `endLineIdx`: このブロックが終了した行のインデックス（`lines` 基準）
						* `dedentedBody`: 1階層分のインデント（`baseWidth + stepSize`）を先頭から削り取った中身テキスト
					* **例外（`SyntaxError`）**:
						* タブと半角スペースが混在している場合
						* 1階層目で確定したインデント幅（`stepSize`）の倍数になっていない行がある場合
						* ブロック配下に中身が 1 行もない場合
					* **コードブロック保護**: フェンスコードブロック（```` ``` ````）の内部にいる間は `inFence` フラグが有効になり、空行や浅いインデントがあっても閉じの ```` ``` ```` まで無条件で取り込みます。

					---

					## 6. `lib/module/zag-controller.js`（エイリアス：`#zag-controller`）

					Lit の `ReactiveController` を使い、アクセシビリティ対応ステートマシン（`@zag-js/*`）を接続するブリッジクラスです。

					### コンストラクタ：`new ZagController(host, machine, context, connect, getBindings)`

					| 引数 | 型 | 説明 |
					| :--- | :--- | :--- |
					| `host` | `LitElement` | 接続先のコンポーネントインスタンス（通常 `this`） |
					| `machine` | `Function` | Zag.js のマシン生成関数（例：`zagSwitch.machine`） |
					| `context` | `Object` | マシンへ渡す初期設定（`{ id: '...', defaultChecked: true, ... }`） |
					| `connect` | `Function` | Zag.js のコネクタ関数（例：`zagSwitch.connect`） |
					| `getBindings` | `(api, root) => Array<[Element, Object]>` | 最新の `api` とルート要素を受け取り、`[対象DOM要素, propsオブジェクト]` のペア配列を返す関数 |

					### 公開プロパティ・メソッド

					* **`this.zag.api`**: 現在の状態に応じた最新の Zag.js API オブジェクト（`api.checked` などの状態参照に使用）。
					* **`this.zag.hostUpdated()`**: DOM 要素へ `aria-*` 属性やイベントリスナーを手動で再適用するメソッド（`LightDOM` 継承コンポーネントのプリレンダリング後イベント再接続時に `connectedCallback()` 内から呼び出します）。

			<__toc-sidebar__>

	<<< footer
		© 2026 Bun + Lit Stack Docs
