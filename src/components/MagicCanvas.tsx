'use client';

import { useMemo, useState, useEffect } from 'react';
import { generatePathsFromLayers } from '@/lib/math-engine';
import type { Layer, MagicCircleConfig } from '@/types/magic';

interface MagicCanvasProps {
  config: MagicCircleConfig;
}

export default function MagicCanvas({ config }: MagicCanvasProps) {
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    setIsMounted(true);
  }, []);

  const paths = useMemo(() => {
    if (!isMounted) return [];
    return generatePathsFromLayers(config.layers);
  }, [config.layers, isMounted]);

  const viewBox = `0 0 ${config.viewBoxSize} ${config.viewBoxSize}`;
  const centerX = config.centerX;
  const centerY = config.centerY;

  return (
    <div className="flex items-center justify-center w-full h-full bg-slate-950 rounded-lg border border-slate-800">
      <svg
        viewBox={viewBox}
        className="w-full h-full"
        xmlns="http://www.w3.org/2000/svg"
        style={{
          transition: 'all 0.3s ease-in-out',
        }}
      >
        {/* 座標系の原点を中央に移動 */}
        <g transform={`translate(${centerX}, ${centerY})`}>
          {paths.map((pathData) => {
            const stroke = pathData.layer.strokeColor || pathData.layer.stroke;
            const shouldAnimate = pathData.layer.animateStroke ?? false;
            return (
              <path
                key={pathData.layer.id}
                d={pathData.d}
                fill={pathData.layer.fill || 'none'}
                stroke={stroke}
                strokeWidth={pathData.layer.strokeWidth}
                opacity={pathData.layer.opacity}
                className={shouldAnimate ? 'animate-stroke' : ''}
                style={{
                  transition: 'all 0.3s ease-in-out',
                }}
              />
            );
          })}
        </g>
      </svg>
    </div>
  );
}

