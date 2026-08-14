'use client';

import React, { useState } from 'react';
import { ImageLibraryDrawer } from './ImageLibraryDrawer';
import { TagSearchDrawer } from './TagSearchDrawer';
import { Library, Database } from 'lucide-react';

export const Toolbox: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'ativos' | 'symbols'>('ativos');

  return (
    <div className="flex h-full select-none font-sans">
      {/* Dark Navy Vertical Icon Navigation Bar (Estilo PI Vision) */}
      <div className="w-12 bg-[#121c2b] border-r border-[#26374e] flex flex-col items-center py-3 space-y-4 shrink-0">
        <button
          onClick={() => setActiveTab('ativos')}
          className={`p-2 rounded-lg transition-colors ${
            activeTab === 'ativos'
              ? 'bg-[#2563eb] text-white shadow'
              : 'text-slate-400 hover:text-slate-200 hover:bg-[#1e2d42]'
          }`}
          title="Ativos / Pesquisa de Tags PI System"
        >
          <Database className="w-5 h-5" />
        </button>
        <button
          onClick={() => setActiveTab('symbols')}
          className={`p-2 rounded-lg transition-colors ${
            activeTab === 'symbols'
              ? 'bg-[#2563eb] text-white shadow'
              : 'text-slate-400 hover:text-slate-200 hover:bg-[#1e2d42]'
          }`}
          title="Biblioteca de Imagens / Símbolos"
        >
          <Library className="w-5 h-5" />
        </button>
      </div>

      {/* Main Drawer Content */}
      {activeTab === 'ativos' ? <TagSearchDrawer /> : <ImageLibraryDrawer />}
    </div>
  );
};
