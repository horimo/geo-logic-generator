/**
 * 魔法陣のレイヤータイプ
 */
export type LayerType = 'hypotrochoid' | 'epitrochoid' | 'polygon' | 'star';

/**
 * 魔法陣のレイヤー定義
 */
export interface Layer {
  id: string;
  name?: string; // レイヤー名（オプション）
  type: LayerType;
  // トロコイド系のパラメータ
  R?: number; // 外円の半径（polygonの場合は半径としても使用可能）
  r?: number; // 内円の半径
  d?: number; // 描画点の距離
  // 多角形・星形のパラメータ
  sides?: number; // 辺の数
  radius?: number; // 半径
  // 共通パラメータ
  rotation: number; // 回転角度（ラジアン）
  stroke: string; // 線の色
  strokeColor?: string; // 線の色（strokeのエイリアス）
  strokeWidth: number; // 線の太さ
  fill?: string; // 塗りつぶし色（オプション）
  opacity: number; // 不透明度
  visible: boolean; // 表示/非表示
  // アニメーション
  animateStroke?: boolean; // ストロークアニメーションの有効/無効
}

/**
 * 魔法陣の全体設定
 */
export interface MagicCircleConfig {
  layers: Layer[];
  centerX: number;
  centerY: number;
  viewBoxSize: number;
}

/**
 * SVGパス生成の結果
 */
export interface PathData {
  d: string;
  layer: Layer;
}

