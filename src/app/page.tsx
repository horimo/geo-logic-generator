'use client';

import { useState } from 'react';
import MagicCanvas from '@/components/MagicCanvas';
import ControlPanel from '@/components/ControlPanel';
import ExportSystem from '@/components/ExportSystem';
import type { Layer, MagicCircleConfig } from '@/types/magic';

// 初期レイヤーのプリセット（数学的に美しい3層構成）
const initialLayers: Layer[] = [
  {
    id: 'layer-outer',
    name: 'Guardian Ring',
    type: 'polygon',
    R: 240,
    r: 0,
    d: 0, // polygonの場合はRを半径として使用
    sides: 24,
    stroke: '#D4AF37',
    strokeColor: '#D4AF37',
    strokeWidth: 3,
    opacity: 1,
    rotation: 0,
    visible: true,
  },
  {
    id: 'layer-main',
    name: 'Rose of Logic',
    type: 'hypotrochoid',
    R: 150,
    r: 60,
    d: 130,
    stroke: '#FBBF24',
    strokeColor: '#FBBF24',
    strokeWidth: 1.5,
    opacity: 0.8,
    rotation: 0,
    visible: true,
  },
  {
    id: 'layer-inner',
    name: 'Ethereal Lace',
    type: 'epitrochoid',
    R: 60,
    r: 12,
    d: 24,
    stroke: '#A855F7',
    strokeColor: '#A855F7',
    strokeWidth: 0.8,
    opacity: 0.6,
    rotation: 0,
    visible: true,
  },
];

const VIEW_BOX_SIZE = 600;
const CENTER_X = VIEW_BOX_SIZE / 2;
const CENTER_Y = VIEW_BOX_SIZE / 2;

export default function Home() {
  const [layers, setLayers] = useState<Layer[]>(initialLayers);
  const [isCanvasExpanded, setIsCanvasExpanded] = useState(false);

  const config: MagicCircleConfig = {
    layers,
    centerX: CENTER_X,
    centerY: CENTER_Y,
    viewBoxSize: VIEW_BOX_SIZE,
  };

  return (
    <main className="min-h-screen p-6 bg-slate-950">
      <div className="max-w-7xl mx-auto">
        {/* ヘッダー */}
        <header className="mb-8 text-center">
          <h1 className="text-4xl font-bold text-amber-400 mb-2">
            Geo-Logic Generator
          </h1>
          <p className="text-slate-400 text-lg">
            純粋な数学的ロジックで幾何学魔法陣を生成
          </p>
        </header>

        {/* 2ペインレイアウト */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* 左ペイン: キャンバス */}
          <div className={`flex flex-col gap-4 sticky top-6 self-start z-10 bg-slate-950 lg:bg-transparent pb-4 lg:pb-0 transition-all duration-300 ${
            isCanvasExpanded ? 'lg:col-span-2' : ''
          }`}>
            <div className={`relative bg-slate-950 rounded-lg border border-slate-800 overflow-hidden shadow-lg transition-all duration-300 ${
              isCanvasExpanded 
                ? 'w-full aspect-square' 
                : 'w-full aspect-square lg:aspect-square max-h-[200px] lg:max-h-none'
            }`}>
              <MagicCanvas config={config} />
              {/* スマホ表示時の展開/折りたたみボタン */}
              <button
                onClick={() => setIsCanvasExpanded(!isCanvasExpanded)}
                className="lg:hidden absolute top-2 right-2 z-20 px-3 py-1.5 bg-slate-800/90 hover:bg-slate-700 text-amber-400 rounded-lg text-sm font-semibold border border-slate-600 transition-colors"
                aria-label={isCanvasExpanded ? '折りたたむ' : '展開する'}
              >
                {isCanvasExpanded ? '▲ 折りたたむ' : '▼ 展開'}
              </button>
            </div>
            <div className={`flex-shrink-0 ${!isCanvasExpanded ? 'hidden lg:block' : ''}`}>
              <ExportSystem config={config} />
            </div>
          </div>

          {/* 右ペイン: コントロールパネル */}
          <div className={`lg:max-h-[calc(100vh-120px)] lg:overflow-y-auto lg:sticky lg:top-6 lg:self-start transition-all duration-300 ${
            isCanvasExpanded ? 'lg:col-span-2' : ''
          }`}>
            <ControlPanel layers={layers} onLayersChange={setLayers} />
          </div>
        </div>
      </div>
    </main>
  );
}

