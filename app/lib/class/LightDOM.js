// lib/class/LightDOM.js
import { LitElement } from 'lit';

/**
 * Light DOM コンポーネント用の共通基底クラス（#LightDOM）
 *
 * 【このクラスを継承する理由】
 * 1. Lit 標準の Shadow DOM を無効化し、通常の HTML（Light DOM）として展開する。
 *    これにより src/main.css のスタイルやテーマ変数が内部の要素へそのまま適用される。
 * 2. Shadow DOM 専用の <slot> が使えない代わりに、初期の子ノードを自動退避し、
 *    サブクラスの render() 内で `${this.slotNodes}` として展開できるようにする。
 */
export class LightDOM extends LitElement {
	/**
	 * ShadowRoot を作成せず、カスタム要素自身（this）をレンダリング先にする
	 */
	createRenderRoot() {
		return this;
	}

	constructor() {
		super();
		// 初回描画（render）が走ると中身が上書きされるため、
		// コンストラクタ時点で初期の子ノード（テキストや子要素）を配列に退避しておく
		this._slotNodes = Array.from(this.childNodes);
	}

	/**
	 * 退避した初期の子ノード配列を返すゲッター
	 * サブクラスの render() 内では <slot></slot> の代わりに ${this.slotNodes} を使用する
	 */
	get slotNodes() {
		return this._slotNodes || [];
	}

	/**
	 * 互換性維持用フラグ（CSR 単一 HTML 出力構成では常に初回描画となるため false を返す）
	 */
	get _isPrerendered() {
		return false;
	}
}
