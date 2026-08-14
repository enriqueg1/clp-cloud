'use client';

import React from 'react';
import { useSCADAStore } from '@/lib/store/useSCADAStore';
import { Grid, Eye, Magnet, Sliders, X } from 'lucide-react';

interface GridSettingsPanelProps {
  onClose?: () => void;
}

export const GridSettingsPanel: React.FC<GridSettingsPanelProps> = ({ onClose }) => {
  const { canvasConfig, setCanvasConfig } = useSCADAStore();

  return (
    <div className="bg-[#141e2c]/95 backdrop-blur-md text-slate-100 border border-[#2b3d56] rounded-xl shadow-2xl p-4 w-72 text-xs font-sans select-none space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-[#24354b] pb-2">
        <div className="flex items-center gap-2 text-sky-400 font-bold">
          <Grid className="w-4 h-4" />
          <span>Grid & Guias SCADA</span>
        </div>
        {onClose && (
          <button
            onClick={onClose}
            className="p-1 hover:bg-[#24354b] rounded text-slate-400 hover:text-white transition-colors"
            title="Fechar"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Snap to Grid & Size Section */}
      <div className="space-y-3 bg-[#192638] p-3 rounded-lg border border-[#273a52]">
        <div className="flex items-center justify-between">
          <label className="font-semibold text-slate-200 flex items-center gap-1.5 cursor-pointer">
            <Magnet className="w-3.5 h-3.5 text-emerald-400" />
            Snap to Grid
          </label>
          <button
            type="button"
            onClick={() => setCanvasConfig({ snapToGrid: !canvasConfig.snapToGrid })}
            className={`w-11 h-5 flex items-center rounded-full p-0.5 transition-colors duration-200 ${
              canvasConfig.snapToGrid ? 'bg-emerald-600' : 'bg-slate-600'
            }`}
          >
            <div
              className={`bg-white w-4 h-4 rounded-full shadow-md transform transition-transform duration-200 ${
                canvasConfig.snapToGrid ? 'translate-x-5' : 'translate-x-0'
              }`}
            />
          </button>
        </div>

        <div>
          <div className="flex justify-between items-center text-[11px] text-slate-300 mb-1">
            <span className="flex items-center gap-1">
              <Sliders className="w-3 h-3 text-slate-400" />
              Grid Size
            </span>
            <span className="font-mono text-emerald-400 font-bold">{canvasConfig.gridSize}px</span>
          </div>
          <input
            type="range"
            min="5"
            max="50"
            step="5"
            value={canvasConfig.gridSize}
            onChange={(e) => setCanvasConfig({ gridSize: Number(e.target.value) })}
            className="w-full h-1.5 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-emerald-500"
          />
        </div>
      </div>

      {/* Guide Lines & Spacing Section */}
      <div className="space-y-3 bg-[#192638] p-3 rounded-lg border border-[#273a52]">
        <div className="flex items-center justify-between">
          <label className="font-semibold text-slate-200 flex items-center gap-1.5 cursor-pointer">
            <Eye className="w-3.5 h-3.5 text-sky-400" />
            Show Guide
          </label>
          <button
            type="button"
            onClick={() => setCanvasConfig({ showGuide: !canvasConfig.showGuide })}
            className={`w-11 h-5 flex items-center rounded-full p-0.5 transition-colors duration-200 ${
              canvasConfig.showGuide ? 'bg-sky-600' : 'bg-slate-600'
            }`}
          >
            <div
              className={`bg-white w-4 h-4 rounded-full shadow-md transform transition-transform duration-200 ${
                canvasConfig.showGuide ? 'translate-x-5' : 'translate-x-0'
              }`}
            />
          </button>
        </div>

        <div>
          <div className="flex justify-between items-center text-[11px] text-slate-300 mb-1">
            <span className="flex items-center gap-1">
              <Sliders className="w-3 h-3 text-slate-400" />
              Guide Spacing
            </span>
            <span className="font-mono text-sky-400 font-bold">{canvasConfig.guideSpacing ?? 50}px</span>
          </div>
          <input
            type="range"
            min="10"
            max="200"
            step="10"
            value={canvasConfig.guideSpacing ?? 50}
            onChange={(e) => setCanvasConfig({ guideSpacing: Number(e.target.value) })}
            className="w-full h-1.5 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-sky-500"
          />
        </div>
      </div>
    </div>
  );
};
