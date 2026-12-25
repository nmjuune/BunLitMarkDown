<<< html{lang="ja" data-theme="light" class="sl-theme-light"}
	<<< head
		<__title[リファレンス①：独自構文（src/syntax/）の作成仕様]__>
		<__meta{name="viewport" content="width=device-width, initial-scale=1.0"}__>
		<__meta{name="description" content="Marked拡張オブジェクトの構造と独自Markdown構文の作り方詳細"}__>

	<<< header
		[📚 Bun + Lit Stack Docs](../index.html)
		<__theme-toggle__>

	<<< main
		<<< div{class="page-container"}
			<<< div{class="article-card"}
				<<< article-body{class="markdown-body"}
					# リファレンス①：独自構文の作成仕様

					`src/syntax/` フォルダに `.js` ファイルを置くと、`lib/module/syntax-helper.js` が起動時に自動スキャンして `Marked` に登録します。設定ファイルへの手動登録は不要です。

					---

					## 1. 自動登録の仕組み（`syntax-helper.js` の判定基準）

					`syntax-helper.js` は `src/syntax/*.js` から `export` されたオブジェクト（配列も可）をすべて調べ、プロパティの有無で登録先を自動振り分けします。

					| エクスポートしたオブジェクトの特徴 | 登録先 | 用途 |
					| :--- | :--- | :--- |
					| `tokenizer` プロパティを持つ | `Marked` の `extensions` 配列 | 新しい独自記号（`<<<` や `<__...__>` 等）を追加するとき |
					| `renderer` 等のみを持つ | `Marked` のプラグイン引数 | 標準 Markdown（コードブロック、リンク、画像等）の HTML 出力を変えたいとき |

					---

					## 2. パターン A：新しい「ブロック構文」を作る

					行単位のまとまり（段落・コンテナ・独自ブロック）を解析する場合は `level: 'block'` を指定します。

					### 必須プロパティと処理の流れ

					1. `name`: 拡張の一意な名前（文字列）。
					2. `level: 'block'`: ブロック要素として解析する指定。
					3. `start(src)`: 残りテキスト `src` の中で、この構文が始まるインデックス位置を返す（高速化のためのヒント）。
					4. `tokenizer(src)`: `src` の**先頭**が自分の構文に一致するか正規表現で判定し、一致したら `{ type: name, raw: '消費した生文字列', ...独自データ }` を返す。一致しなければ `undefined` を返す。
					5. `renderer(token)`: `tokenizer` が返した `token` を受け取り、最終的な HTML 文字列を返す。

					### 実装テンプレート（インデント対応ブロックを作る場合）

					```javascript
					import { extractIndentedBlock } from '#indent-rule';

					export const customBlockExtension = {
						name: 'customBlock',
						level: 'block',
						start(src) {
							const match = /^[ \t]*@@@/m.exec(src);
							return match ? match.index : undefined;
						},
						tokenizer(src) {
							// 例: @@@ タイトル の行と、その配下のインデントブロックを抽出
							const openMatch = /^([ \t]*)@@@[ \t]+(.+?)[ \t]*(?:\r?\n|$)/.exec(src);
							if (!openMatch) return;

							const baseWs = openMatch[1];
							const title = openMatch[2];
							const lines = src.split(/\r?\n/);

							// #indent-rule を使って配下のインデント範囲を厳格抽出
							const { endLineIdx, dedentedBody } = extractIndentedBlock(lines, baseWs, '@@@');

							// 中身をさらに Markdown としてパースしたい場合は this.lexer.blockTokens を使う
							const tokens = [];
							this.lexer.blockTokens(dedentedBody, tokens);

							return {
								type: 'customBlock',
								raw: lines.slice(0, endLineIdx + 1).join('\n'),
								title,
								tokens,
							};
						},
						renderer(token) {
							// token.tokens を HTML に変換するには this.parser.parse() を呼ぶ
							const innerHtml = this.parser.parse(token.tokens);
							return `<md-custom-box title="\${token.title}">\({innerHtml}</md-custom-box>\n`; 					}, 				}; 				```  				---  				## 3. パターン B：新しい「インライン構文」を作る  				文章の途中や単語単位で展開する記号を作る場合は `level: 'inline'` を指定します。  				```javascript 				export const customInlineExtension = { 					name: 'customInline', 					level: 'inline', 					start(src) { 						const idx = src.indexOf('[['); 						return idx >= 0 ? idx : undefined; 					}, 					tokenizer(src) { 						// 例: [[バッジ文字]] を <md-badge> に変換 						const match = /^\[\[([^\]]+)\]\]/.exec(src); 						if (match) { 							// 中身に **太字** などのインラインMarkdownを許可する場合は inlineTokens を使う 							const tokens = []; 							this.lexer.inlineTokens(match[1], tokens);  							return { 								type: 'customInline', 								raw: match[0], 								tokens, 							}; 						} 					}, 					renderer(token) { 						// インライン用トークンのHTML化は this.parser.parseInline() を使う 						return `<md-badge>\){this.parser.parseInline(token.tokens)}</md-badge>`;
						},
					};
					```

					---

					## 4. パターン C：標準 Markdown の HTML 出力を変更する

					新しい記号は作らず、標準のリンク（`[text](url)`）や画像（`![alt](src)`）、見出しなどの出力 HTML だけをカスタマイズしたい場合は `renderer` のみを定義します。

					```javascript
					export const externalLinkExtension = {
						renderer: {
							link(token) {
								// http から始まる外部リンクだけ target="_blank" を自動付与
								if (token.href.startsWith('http')) {
									const text = this.parser.parseInline(token.tokens);
									return `<a href="\${token.href}" target="_blank" rel="noopener noreferrer">\${text} ↗</a>`;
								}
								// false を返すと Marked 標準のレンダリングにフォールバックする
								return false;
							},
						},
					};
					```

					---

					## 5. トークン解析 API 早見表

					| メソッド | 呼び出し場所 | 役割 |
					| :--- | :--- | :--- |
					| `this.lexer.blockTokens(mdStr, tokens)` | `tokenizer` 内 | 複数行の Markdown（見出し・リスト・コードブロック等）をトークン配列へ分解する |
					| `this.lexer.inlineTokens(mdStr, tokens)` | `tokenizer` 内 | 1行内の装飾（`**太字**`・`` `コード` ``・リンク等）をトークン配列へ分解する |
					| `this.parser.parse(tokens)` | `renderer` 内 | `blockTokens` で作った配列を HTML 文字列へ変換する |
					| `this.parser.parseInline(tokens)` | `renderer` 内 | `inlineTokens` で作った配列を HTML 文字列へ変換する |

			<__toc-sidebar__>

	<<< footer
		© 2026 Bun + Lit Stack Docs
