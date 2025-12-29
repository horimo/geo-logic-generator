'use client';

import { useState } from 'react';
import type { Layer, LayerType } from '@/types/magic';

interface ControlPanelProps {
  layers: Layer[];
  onLayersChange: (layers: Layer[]) => void;
}


export default function ControlPanel({ layers, onLayersChange }: ControlPanelProps) {
  const [expandedLayer, setExpandedLayer] = useState<string | null>(layers[0]?.id || null);
  const [draggedLayerId, setDraggedLayerId] = useState<string | null>(null);
  const [dragOverLayerId, setDragOverLayerId] = useState<string | null>(null);

  const updateLayer = (layerId: string, updates: Partial<Layer>) => {
    const updatedLayers = layers.map(layer =>
      layer.id === layerId ? { ...layer, ...updates } : layer
    );
    onLayersChange(updatedLayers);
  };


  const addLayer = () => {
    const newLayer: Layer = {
      id: `layer-${Date.now()}`,
      type: 'polygon',
      sides: 6,
      radius: 100,
      rotation: 0,
      stroke: '#fbbf24',
      strokeWidth: 2,
      opacity: 1,
      visible: true,
    };
    onLayersChange([...layers, newLayer]);
    setExpandedLayer(newLayer.id);
  };

  const removeLayer = (layerId: string) => {
    const layer = layers.find(l => l.id === layerId);
    const layerName = layer?.name || 
      (layer?.type === 'hypotrochoid' && '内トロコイド') ||
      (layer?.type === 'epitrochoid' && '外トロコイド') ||
      (layer?.type === 'polygon' && '多角形') ||
      (layer?.type === 'star' && '星形') ||
      'レイヤー';
    
    if (window.confirm(`「${layerName}」を削除してもよろしいですか？`)) {
      onLayersChange(layers.filter(layer => layer.id !== layerId));
    }
  };

  const toggleLayerVisibility = (layerId: string) => {
    const layer = layers.find(l => l.id === layerId);
    if (layer) {
      updateLayer(layerId, { visible: !layer.visible });
    }
  };

  // レイヤーを上に移動
  const moveLayerUp = (layerId: string) => {
    const index = layers.findIndex(l => l.id === layerId);
    if (index > 0) {
      const newLayers = [...layers];
      [newLayers[index - 1], newLayers[index]] = [newLayers[index], newLayers[index - 1]];
      onLayersChange(newLayers);
    }
  };

  // レイヤーを下に移動
  const moveLayerDown = (layerId: string) => {
    const index = layers.findIndex(l => l.id === layerId);
    if (index < layers.length - 1) {
      const newLayers = [...layers];
      [newLayers[index], newLayers[index + 1]] = [newLayers[index + 1], newLayers[index]];
      onLayersChange(newLayers);
    }
  };

  // ドラッグ開始
  const handleDragStart = (e: React.DragEvent, layerId: string) => {
    setDraggedLayerId(layerId);
    e.dataTransfer.effectAllowed = 'move';
    e.dataTransfer.setData('text/html', layerId);
  };

  // ドラッグオーバー
  const handleDragOver = (e: React.DragEvent, layerId: string) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    if (draggedLayerId && draggedLayerId !== layerId) {
      setDragOverLayerId(layerId);
    }
  };

  // ドラッグリーブ
  const handleDragLeave = () => {
    setDragOverLayerId(null);
  };

  // ドロップ
  const handleDrop = (e: React.DragEvent, targetLayerId: string) => {
    e.preventDefault();
    setDragOverLayerId(null);
    
    if (!draggedLayerId || draggedLayerId === targetLayerId) {
      setDraggedLayerId(null);
      return;
    }

    const draggedIndex = layers.findIndex(l => l.id === draggedLayerId);
    const targetIndex = layers.findIndex(l => l.id === targetLayerId);

    if (draggedIndex === -1 || targetIndex === -1) {
      setDraggedLayerId(null);
      return;
    }

    const newLayers = [...layers];
    const [removed] = newLayers.splice(draggedIndex, 1);
    newLayers.splice(targetIndex, 0, removed);
    onLayersChange(newLayers);
    setDraggedLayerId(null);
  };

  // ドラッグ終了
  const handleDragEnd = () => {
    setDraggedLayerId(null);
    setDragOverLayerId(null);
  };

  return (
    <div className="w-full bg-slate-900 rounded-lg border border-slate-800 p-6">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-bold text-amber-400">レイヤー制御</h2>
        <button
          onClick={addLayer}
          className="px-4 py-2 bg-amber-600 hover:bg-amber-700 text-white rounded-lg transition-colors font-semibold"
        >
          + レイヤー追加
        </button>
      </div>

      <div className="space-y-4">
        {layers.map((layer) => (
          <div
            key={layer.id}
            onDragOver={(e) => handleDragOver(e, layer.id)}
            onDragLeave={handleDragLeave}
            onDrop={(e) => handleDrop(e, layer.id)}
            className={`bg-slate-800 rounded-lg border overflow-hidden transition-all ${
              draggedLayerId === layer.id
                ? 'opacity-50 border-amber-500'
                : dragOverLayerId === layer.id
                ? 'border-amber-400 border-2 shadow-lg shadow-amber-500/50'
                : 'border-slate-700'
            }`}
          >
            <div 
              className="flex items-center justify-between p-4 bg-slate-800 cursor-pointer hover:bg-slate-750 transition-colors"
              onClick={() => setExpandedLayer(expandedLayer === layer.id ? null : layer.id)}
            >
              <div className="flex items-center gap-3 flex-1">
                <div
                  draggable
                  onDragStart={(e) => handleDragStart(e, layer.id)}
                  onDragEnd={handleDragEnd}
                  className="cursor-move flex-shrink-0 text-slate-500 hover:text-amber-400 transition-colors select-none"
                  onClick={(e) => e.stopPropagation()}
                  title="ドラッグして移動"
                >
                  ⋮⋮
                </div>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    toggleLayerVisibility(layer.id);
                  }}
                  className={`w-5 h-5 rounded border-2 flex-shrink-0 ${
                    layer.visible
                      ? 'bg-amber-500 border-amber-400'
                      : 'bg-slate-700 border-slate-600'
                  }`}
                  aria-label={layer.visible ? '非表示' : '表示'}
                />
                <span className="text-amber-300 font-semibold flex-1">
                  {layer.name || (
                    <>
                      {layer.type === 'hypotrochoid' && '内トロコイド'}
                      {layer.type === 'epitrochoid' && '外トロコイド'}
                      {layer.type === 'polygon' && '多角形'}
                      {layer.type === 'star' && '星形'}
                    </>
                  )}
                </span>
                <span className="text-slate-400 text-sm">
                  {expandedLayer === layer.id ? '▼' : '▶'}
                </span>
              </div>
              <div className="flex items-center gap-2 ml-2">
                <div className="flex flex-col gap-0.5">
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      moveLayerUp(layer.id);
                    }}
                    disabled={layers.findIndex(l => l.id === layer.id) === 0}
                    className="text-slate-400 hover:text-amber-400 transition-colors px-1.5 disabled:opacity-30 disabled:cursor-not-allowed"
                    title="上に移動"
                    aria-label="上に移動"
                  >
                    ↑
                  </button>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      moveLayerDown(layer.id);
                    }}
                    disabled={layers.findIndex(l => l.id === layer.id) === layers.length - 1}
                    className="text-slate-400 hover:text-amber-400 transition-colors px-1.5 disabled:opacity-30 disabled:cursor-not-allowed"
                    title="下に移動"
                    aria-label="下に移動"
                  >
                    ↓
                  </button>
                </div>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    removeLayer(layer.id);
                  }}
                  className="text-red-400 hover:text-red-300 transition-colors px-2"
                >
                  削除
                </button>
              </div>
            </div>

            {expandedLayer === layer.id && (
              <div className="p-4 space-y-4 bg-slate-800/50 border-t border-slate-700">
                {/* レイヤー名編集 */}
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-2">
                    レイヤー名
                  </label>
                  <input
                    type="text"
                    value={layer.name || ''}
                    onChange={(e) => updateLayer(layer.id, { name: e.target.value })}
                    placeholder={
                      layer.type === 'hypotrochoid' ? '内トロコイド' :
                      layer.type === 'epitrochoid' ? '外トロコイド' :
                      layer.type === 'polygon' ? '多角形' :
                      layer.type === 'star' ? '星形' : 'レイヤー名'
                    }
                    className="w-full px-3 py-2 bg-slate-700 text-amber-300 rounded-lg border border-slate-600 focus:border-amber-500 focus:outline-none placeholder:text-slate-500"
                  />
                </div>

                {/* タイプ選択 */}
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-2">
                    タイプ
                  </label>
                  <select
                    value={layer.type}
                    onChange={(e) => updateLayer(layer.id, { type: e.target.value as LayerType })}
                    className="w-full px-3 py-2 bg-slate-700 text-amber-300 rounded-lg border border-slate-600 focus:border-amber-500 focus:outline-none"
                  >
                    <option value="hypotrochoid">内トロコイド</option>
                    <option value="epitrochoid">外トロコイド</option>
                    <option value="polygon">多角形</option>
                    <option value="star">星形</option>
                  </select>
                </div>

                {/* トロコイド系のパラメータ */}
                {(layer.type === 'hypotrochoid' || layer.type === 'epitrochoid') && (
                  <>
                    <div>
                      <div className="flex items-center justify-between mb-2">
                        <label className="text-sm font-medium text-slate-300">
                          外円半径 R:
                        </label>
                        <input
                          type="number"
                          min="10"
                          max="200"
                          value={layer.R ?? 100}
                          onChange={(e) => {
                            const newValue = Math.min(200, Math.max(10, Number(e.target.value) || 10));
                            updateLayer(layer.id, { R: newValue });
                          }}
                          className="w-20 px-2 py-1 text-sm bg-slate-800 border border-slate-600 rounded text-slate-200 focus:outline-none focus:ring-2 focus:ring-amber-400"
                        />
                      </div>
                      <div className="slider-track-container">
                        <div className="slider-track-bg" />
                        <div
                          className="slider-track-active"
                          style={{
                            width: `${Math.min(100, Math.max(0, ((layer.R ?? 100) - 10) / (200 - 10) * 100))}%`,
                          }}
                        />
                        <input
                          type="range"
                          min="10"
                          max="200"
                          value={layer.R ?? 100}
                          onChange={(e) => {
                            const newValue = Number(e.target.value);
                            updateLayer(layer.id, { R: newValue });
                          }}
                          className="slider-input"
                        />
                      </div>
                    </div>
                    <div>
                      <div className="flex items-center justify-between mb-2">
                        <label className="text-sm font-medium text-slate-300">
                          内円半径 r:
                        </label>
                        <input
                          type="number"
                          min="5"
                          max="100"
                          value={layer.r ?? 50}
                          onChange={(e) => {
                            const newValue = Math.min(100, Math.max(5, Number(e.target.value) || 5));
                            updateLayer(layer.id, { r: newValue });
                          }}
                          className="w-20 px-2 py-1 text-sm bg-slate-800 border border-slate-600 rounded text-slate-200 focus:outline-none focus:ring-2 focus:ring-amber-400"
                        />
                      </div>
                      <div className="slider-track-container">
                        <div className="slider-track-bg" />
                        <div
                          className="slider-track-active"
                          style={{
                            width: `${Math.min(100, Math.max(0, ((layer.r ?? 50) - 5) / (100 - 5) * 100))}%`,
                          }}
                        />
                        <input
                          type="range"
                          min="5"
                          max="100"
                          value={layer.r ?? 50}
                          onChange={(e) =>
                            updateLayer(layer.id, { r: Number(e.target.value) })
                          }
                          className="slider-input"
                        />
                      </div>
                    </div>
                    <div>
                      <div className="flex items-center justify-between mb-2">
                        <label className="text-sm font-medium text-slate-300">
                          描画点距離 d:
                        </label>
                        <input
                          type="number"
                          min="0"
                          max="150"
                          value={layer.d ?? 50}
                          onChange={(e) => {
                            const newValue = Math.min(150, Math.max(0, Number(e.target.value) || 0));
                            updateLayer(layer.id, { d: newValue });
                          }}
                          className="w-20 px-2 py-1 text-sm bg-slate-800 border border-slate-600 rounded text-slate-200 focus:outline-none focus:ring-2 focus:ring-amber-400"
                        />
                      </div>
                      <div className="slider-track-container">
                        <div className="slider-track-bg" />
                        <div
                          className="slider-track-active"
                          style={{
                            width: `${Math.min(100, Math.max(0, ((layer.d ?? 50) - 0) / (150 - 0) * 100))}%`,
                          }}
                        />
                        <input
                          type="range"
                          min="0"
                          max="150"
                          value={layer.d ?? 50}
                          onChange={(e) =>
                            updateLayer(layer.id, { d: Number(e.target.value) })
                          }
                          className="slider-input"
                        />
                      </div>
                    </div>
                  </>
                )}

                {/* 多角形・星形のパラメータ */}
                {(layer.type === 'polygon' || layer.type === 'star') && (
                  <>
                    <div>
                      <div className="flex items-center justify-between mb-2">
                        <label className="text-sm font-medium text-slate-300">
                          辺の数:
                        </label>
                        <input
                          type="number"
                          min="3"
                          max="20"
                          value={layer.sides ?? 6}
                          onChange={(e) => {
                            const newValue = Math.min(20, Math.max(3, Number(e.target.value) || 3));
                            updateLayer(layer.id, { sides: newValue });
                          }}
                          className="w-20 px-2 py-1 text-sm bg-slate-800 border border-slate-600 rounded text-slate-200 focus:outline-none focus:ring-2 focus:ring-amber-400"
                        />
                      </div>
                      <div className="slider-track-container">
                        <div className="slider-track-bg" />
                        <div
                          className="slider-track-active"
                          style={{
                            width: `${Math.min(100, Math.max(0, ((layer.sides ?? 6) - 3) / (20 - 3) * 100))}%`,
                          }}
                        />
                        <input
                          type="range"
                          min="3"
                          max="20"
                          value={layer.sides ?? 6}
                          onChange={(e) =>
                            updateLayer(layer.id, { sides: Number(e.target.value) })
                          }
                          className="slider-input"
                        />
                      </div>
                    </div>
                    <div>
                      <div className="flex items-center justify-between mb-2">
                        <label className="text-sm font-medium text-slate-300">
                          半径:
                        </label>
                        <input
                          type="number"
                          min="10"
                          max="200"
                          value={layer.radius ?? 100}
                          onChange={(e) => {
                            const newValue = Math.min(200, Math.max(10, Number(e.target.value) || 10));
                            updateLayer(layer.id, { radius: newValue });
                          }}
                          className="w-20 px-2 py-1 text-sm bg-slate-800 border border-slate-600 rounded text-slate-200 focus:outline-none focus:ring-2 focus:ring-amber-400"
                        />
                      </div>
                      <div className="slider-track-container">
                        <div className="slider-track-bg" />
                        <div
                          className="slider-track-active"
                          style={{
                            width: `${Math.min(100, Math.max(0, ((layer.radius ?? 100) - 10) / (200 - 10) * 100))}%`,
                          }}
                        />
                        <input
                          type="range"
                          min="10"
                          max="200"
                          value={layer.radius ?? 100}
                          onChange={(e) =>
                            updateLayer(layer.id, { radius: Number(e.target.value) })
                          }
                          className="slider-input"
                        />
                      </div>
                    </div>
                  </>
                )}

                {/* 共通パラメータ */}
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <label className="text-sm font-medium text-slate-300">
                      回転角度:
                    </label>
                    <div className="flex items-center gap-1">
                      <input
                        type="number"
                        min="0"
                        max="360"
                        step="0.1"
                        value={((layer.rotation * 180) / Math.PI).toFixed(1)}
                        onChange={(e) => {
                          const degrees = Math.min(360, Math.max(0, Number(e.target.value) || 0));
                          const radians = (degrees * Math.PI) / 180;
                          updateLayer(layer.id, { rotation: radians });
                        }}
                        className="w-20 px-2 py-1 text-sm bg-slate-800 border border-slate-600 rounded text-slate-200 focus:outline-none focus:ring-2 focus:ring-amber-400"
                      />
                      <span className="text-sm text-slate-400">°</span>
                    </div>
                  </div>
                  <div className="slider-track-container">
                    <div className="slider-track-bg" />
                    <div
                      className="slider-track-active"
                      style={{
                        width: `${Math.min(100, Math.max(0, (layer.rotation / (2 * Math.PI)) * 100))}%`,
                      }}
                    />
                    <input
                      type="range"
                      min="0"
                      max={2 * Math.PI}
                      step={0.01}
                      value={layer.rotation}
                      onChange={(e) =>
                        updateLayer(layer.id, { rotation: Number(e.target.value) })
                      }
                      className="slider-input"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-2">
                    線の色
                  </label>
                  <input
                    type="color"
                    value={layer.strokeColor || layer.stroke}
                    onChange={(e) => {
                      const color = e.target.value;
                      updateLayer(layer.id, { stroke: color, strokeColor: color });
                    }}
                    className="w-full h-10 rounded-lg border border-slate-600"
                  />
                </div>

                <div>
                  <div className="flex items-center justify-between mb-2">
                    <label className="text-sm font-medium text-slate-300">
                      線の太さ:
                    </label>
                    <input
                      type="number"
                      min="0.5"
                      max="10"
                      step="0.5"
                      value={layer.strokeWidth}
                      onChange={(e) => {
                        const newValue = Math.min(10, Math.max(0.5, Number(e.target.value) || 0.5));
                        updateLayer(layer.id, { strokeWidth: newValue });
                      }}
                      className="w-20 px-2 py-1 text-sm bg-slate-800 border border-slate-600 rounded text-slate-200 focus:outline-none focus:ring-2 focus:ring-amber-400"
                    />
                  </div>
                  <div className="slider-track-container">
                    <div className="slider-track-bg" />
                    <div
                      className="slider-track-active"
                      style={{
                        width: `${Math.min(100, Math.max(0, ((layer.strokeWidth - 0.5) / (10 - 0.5)) * 100))}%`,
                      }}
                    />
                    <input
                      type="range"
                      min="0.5"
                      max="10"
                      step="0.5"
                      value={layer.strokeWidth}
                      onChange={(e) =>
                        updateLayer(layer.id, { strokeWidth: Number(e.target.value) })
                      }
                      className="slider-input"
                    />
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-2">
                    <label className="text-sm font-medium text-slate-300">
                      不透明度:
                    </label>
                    <div className="flex items-center gap-1">
                      <input
                        type="number"
                        min="0"
                        max="100"
                        step="1"
                        value={Math.round(layer.opacity * 100)}
                        onChange={(e) => {
                          const percent = Math.min(100, Math.max(0, Number(e.target.value) || 0));
                          updateLayer(layer.id, { opacity: percent / 100 });
                        }}
                        className="w-20 px-2 py-1 text-sm bg-slate-800 border border-slate-600 rounded text-slate-200 focus:outline-none focus:ring-2 focus:ring-amber-400"
                      />
                      <span className="text-sm text-slate-400">%</span>
                    </div>
                  </div>
                  <div className="slider-track-container">
                    <div className="slider-track-bg" />
                    <div
                      className="slider-track-active"
                      style={{
                        width: `${Math.min(100, Math.max(0, (layer.opacity / 1) * 100))}%`,
                      }}
                    />
                    <input
                      type="range"
                      min="0"
                      max="1"
                      step={0.01}
                      value={layer.opacity}
                      onChange={(e) =>
                        updateLayer(layer.id, { opacity: Number(e.target.value) })
                      }
                      className="slider-input"
                    />
                  </div>
                </div>

                {/* ストロークアニメーション */}
                <div className="flex items-center justify-between p-3 bg-slate-700/50 rounded-lg">
                  <label className="text-sm font-medium text-slate-300">
                    ストロークアニメーション
                  </label>
                  <button
                    onClick={() =>
                      updateLayer(layer.id, { animateStroke: !layer.animateStroke })
                    }
                    className={`px-4 py-2 rounded-lg transition-colors font-semibold text-sm ${
                      layer.animateStroke
                        ? 'bg-amber-600 hover:bg-amber-700 text-white'
                        : 'bg-slate-600 hover:bg-slate-500 text-slate-300'
                    }`}
                  >
                    {layer.animateStroke ? 'ON' : 'OFF'}
                  </button>
                </div>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

