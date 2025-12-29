'use client';

import { useRef, useState, useEffect } from 'react';
import type { MagicCircleConfig } from '@/types/magic';
import { generatePathsFromLayers } from '@/lib/math-engine';

interface ExportSystemProps {
  config: MagicCircleConfig;
}

export default function ExportSystem({ config }: ExportSystemProps) {
  const svgRef = useRef<SVGSVGElement>(null);
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    setIsMounted(true);
  }, []);

  const exportSVG = () => {
    if (!svgRef.current) return;

    const paths = generatePathsFromLayers(config.layers);
    const viewBox = `0 0 ${config.viewBoxSize} ${config.viewBoxSize}`;
    const centerX = config.centerX;
    const centerY = config.centerY;

    const svgContent = `
<svg viewBox="${viewBox}" xmlns="http://www.w3.org/2000/svg">
  <g transform="translate(${centerX}, ${centerY})">
    ${paths
      .map((pathData) => {
        const stroke = pathData.layer.strokeColor || pathData.layer.stroke;
        return `<path d="${pathData.d}" fill="${pathData.layer.fill || 'none'}" stroke="${stroke}" stroke-width="${pathData.layer.strokeWidth}" opacity="${pathData.layer.opacity}" />`;
      })
      .join('\n    ')}
  </g>
</svg>`.trim();

    const blob = new Blob([svgContent], { type: 'image/svg+xml' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `magic-circle-${Date.now()}.svg`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const exportPNG = () => {
    if (!svgRef.current) return;

    const svg = svgRef.current;
    const svgData = new XMLSerializer().serializeToString(svg);
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    const img = new Image();

    canvas.width = config.viewBoxSize;
    canvas.height = config.viewBoxSize;

    img.onload = () => {
      if (ctx) {
        ctx.fillStyle = '#0f172a'; // slate-950
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(img, 0, 0);
        canvas.toBlob((blob) => {
          if (blob) {
            const url = URL.createObjectURL(blob);
            const link = document.createElement('a');
            link.href = url;
            link.download = `magic-circle-${Date.now()}.png`;
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
            URL.revokeObjectURL(url);
          }
        });
      }
    };

    const svgBlob = new Blob([svgData], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(svgBlob);
    img.src = url;
  };

  const DownloadIcon = () => (
    <svg
      className="w-4 h-4"
      fill="none"
      stroke="currentColor"
      viewBox="0 0 24 24"
      xmlns="http://www.w3.org/2000/svg"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={2}
        d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"
      />
    </svg>
  );

  return (
    <div className="flex flex-col gap-2">
      <div className="flex gap-2">
        <button
          onClick={exportSVG}
          className="flex items-center justify-center gap-1.5 flex-1 px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-amber-400 rounded text-sm transition-colors border border-slate-600"
        >
          <DownloadIcon />
          <span>SVG</span>
        </button>
        <button
          onClick={exportPNG}
          className="flex items-center justify-center gap-1.5 flex-1 px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-amber-400 rounded text-sm transition-colors border border-slate-600"
        >
          <DownloadIcon />
          <span>PNG</span>
        </button>
      </div>
      {/* 非表示のSVG参照（PNGエクスポート用） */}
      {isMounted && (
        <svg
          ref={svgRef}
          viewBox={`0 0 ${config.viewBoxSize} ${config.viewBoxSize}`}
          className="hidden"
          xmlns="http://www.w3.org/2000/svg"
        >
          <g transform={`translate(${config.centerX}, ${config.centerY})`}>
            {generatePathsFromLayers(config.layers).map((pathData) => {
              const stroke = pathData.layer.strokeColor || pathData.layer.stroke;
              return (
                <path
                  key={pathData.layer.id}
                  d={pathData.d}
                  fill={pathData.layer.fill || 'none'}
                  stroke={stroke}
                  strokeWidth={pathData.layer.strokeWidth}
                  opacity={pathData.layer.opacity}
                />
              );
            })}
          </g>
        </svg>
      )}
    </div>
  );
}

