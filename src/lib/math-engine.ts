import type { Layer, PathData } from '@/types/magic';

/**
 * 最大公約数を計算（周期計算に使用）
 */
function gcd(a: number, b: number): number {
  return b === 0 ? a : gcd(b, a % b);
}

/**
 * 内トロコイド（Hypotrochoid）のパスを生成
 * 数学的定義: x = (R - r) * cos(t) + d * cos((R - r) / r * t)
 *            y = (R - r) * sin(t) - d * sin((R - r) / r * t)
 */
function generateHypotrochoid(
  R: number,
  r: number,
  d: number,
  rotation: number,
  steps: number = 1000
): string {
  const points: string[] = [];
  const period = (2 * Math.PI * r) / gcd(R - r, r);
  const stepSize = period / steps;

  for (let i = 0; i <= steps; i++) {
    const t = i * stepSize;
    const cosT = Math.cos(t);
    const sinT = Math.sin(t);
    const ratio = (R - r) / r;
    const cosRatioT = Math.cos(ratio * t);
    const sinRatioT = Math.sin(ratio * t);

    let x = (R - r) * cosT + d * cosRatioT;
    let y = (R - r) * sinT - d * sinRatioT;

    // 回転変換
    const cosRot = Math.cos(rotation);
    const sinRot = Math.sin(rotation);
    const xRot = x * cosRot - y * sinRot;
    const yRot = x * sinRot + y * cosRot;

    if (i === 0) {
      points.push(`M ${xRot} ${yRot}`);
    } else {
      points.push(`L ${xRot} ${yRot}`);
    }
  }

  return points.join(' ') + ' Z';
}

/**
 * 外トロコイド（Epitrochoid）のパスを生成
 * 数学的定義: x = (R + r) * cos(t) - d * cos((R + r) / r * t)
 *            y = (R + r) * sin(t) - d * sin((R + r) / r * t)
 */
function generateEpitrochoid(
  R: number,
  r: number,
  d: number,
  rotation: number,
  steps: number = 1000
): string {
  const points: string[] = [];
  const period = (2 * Math.PI * r) / gcd(R + r, r);
  const stepSize = period / steps;

  for (let i = 0; i <= steps; i++) {
    const t = i * stepSize;
    const cosT = Math.cos(t);
    const sinT = Math.sin(t);
    const ratio = (R + r) / r;
    const cosRatioT = Math.cos(ratio * t);
    const sinRatioT = Math.sin(ratio * t);

    let x = (R + r) * cosT - d * cosRatioT;
    let y = (R + r) * sinT - d * sinRatioT;

    // 回転変換
    const cosRot = Math.cos(rotation);
    const sinRot = Math.sin(rotation);
    const xRot = x * cosRot - y * sinRot;
    const yRot = x * sinRot + y * cosRot;

    if (i === 0) {
      points.push(`M ${xRot} ${yRot}`);
    } else {
      points.push(`L ${xRot} ${yRot}`);
    }
  }

  return points.join(' ') + ' Z';
}

/**
 * 正多角形のパスを生成
 */
function generatePolygon(
  sides: number,
  radius: number,
  rotation: number
): string {
  const points: string[] = [];
  const angleStep = (2 * Math.PI) / sides;

  for (let i = 0; i <= sides; i++) {
    const angle = i * angleStep + rotation;
    const x = radius * Math.cos(angle);
    const y = radius * Math.sin(angle);

    if (i === 0) {
      points.push(`M ${x} ${y}`);
    } else {
      points.push(`L ${x} ${y}`);
    }
  }

  return points.join(' ') + ' Z';
}

/**
 * 星形のパスを生成
 */
function generateStar(
  sides: number,
  radius: number,
  rotation: number,
  innerRadiusRatio: number = 0.5
): string {
  const points: string[] = [];
  const angleStep = (2 * Math.PI) / sides;
  const innerRadius = radius * innerRadiusRatio;

  for (let i = 0; i <= sides * 2; i++) {
    const angle = (i * angleStep) / 2 + rotation;
    const isOuter = i % 2 === 0;
    const r = isOuter ? radius : innerRadius;
    const x = r * Math.cos(angle);
    const y = r * Math.sin(angle);

    if (i === 0) {
      points.push(`M ${x} ${y}`);
    } else {
      points.push(`L ${x} ${y}`);
    }
  }

  return points.join(' ') + ' Z';
}

/**
 * レイヤーからSVGパスデータを生成
 */
export function generatePathFromLayer(layer: Layer): string {
  if (!layer.visible) {
    return '';
  }

  switch (layer.type) {
    case 'hypotrochoid':
      if (layer.R !== undefined && layer.r !== undefined && layer.d !== undefined) {
        return generateHypotrochoid(layer.R, layer.r, layer.d, layer.rotation);
      }
      break;

    case 'epitrochoid':
      if (layer.R !== undefined && layer.r !== undefined && layer.d !== undefined) {
        return generateEpitrochoid(layer.R, layer.r, layer.d, layer.rotation);
      }
      break;

    case 'polygon':
      if (layer.sides !== undefined) {
        // Rが指定されていればそれをradiusとして使用、なければradiusを使用
        const radius = layer.R !== undefined ? layer.R : layer.radius;
        if (radius !== undefined) {
          return generatePolygon(layer.sides, radius, layer.rotation);
        }
      }
      break;

    case 'star':
      if (layer.sides !== undefined && layer.radius !== undefined) {
        return generateStar(layer.sides, layer.radius, layer.rotation);
      }
      break;
  }

  return '';
}

/**
 * 複数のレイヤーからパスデータの配列を生成
 */
export function generatePathsFromLayers(layers: Layer[]): PathData[] {
  return layers
    .filter(layer => layer.visible)
    .map(layer => ({
      d: generatePathFromLayer(layer),
      layer,
    }))
    .filter(pathData => pathData.d !== '');
}

