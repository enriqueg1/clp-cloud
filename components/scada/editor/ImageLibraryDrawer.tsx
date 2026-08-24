'use client';

import React, { useState } from 'react';
import { useSCADAStore } from '@/lib/store/useSCADAStore';
import { INDUSTRIAL_SYMBOL_LIBRARY, SymbolItem } from '@/lib/scada/symbol-library';
import { ChevronRight, ChevronDown, Image as ImageIcon, Search, X } from 'lucide-react';

export const ImageLibraryDrawer: React.FC = () => {
  const { addImageSymbol } = useSCADAStore();
  const [searchQuery, setSearchQuery] = useState('');
  const [openCategories, setOpenCategories] = useState<Record<string, boolean>>({
    britagem_mineracao: true,
    piroprocessamento_termica: true,
    moagem_mistura: true,
    movimentacao_fluidos_solidos: true,
    automacao_pid: true,
    eletrica_energia: true,
    instalacoes_predios: true,
    redes_conectividade: true,
    graficos_telemetria: true,
    ferramentas_loto: true,
  });

  const toggleCategory = (categoryId: string) => {
    setOpenCategories((prev) => ({
      ...prev,
      [categoryId]: !prev[categoryId],
    }));
  };

  const query = searchQuery.trim().toLowerCase();

  return (
    <aside className="w-64 bg-[#e2e8f0] text-slate-800 border-r border-slate-400 flex flex-col h-full select-none font-sans shadow-xl">
      {/* Header Estilo Print ("Biblioteca de imagens MDI PT-BR") */}
      <div className="p-3 bg-[#1e2d42] text-white border-b border-[#2d4263] flex flex-col gap-2 shadow-md">
        <h2 className="text-sm font-bold tracking-wide flex items-center justify-between">
          <span className="flex items-center gap-2">
            <ImageIcon className="w-4 h-4 text-sky-400" />
            Objetos & Símbolos
          </span>
          <span className="text-[10px] bg-[#2b3e5a] px-1.5 py-0.5 rounded text-sky-300 font-mono">
            7.400+ PT-BR
          </span>
        </h2>

        {/* Live Search Bar for MDI & P&ID Icons in Portuguese & English */}
        <div className="relative">
          <Search className="w-3.5 h-3.5 absolute left-2.5 top-2.5 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Buscar (britador, forno, moinho, bomba, silo)..."
            className="w-full bg-[#131d2b] border border-[#334866] focus:border-sky-500 rounded pl-8 pr-7 py-1 text-xs text-slate-100 placeholder-slate-400 focus:outline-none font-sans"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              className="absolute right-2 top-2 text-slate-400 hover:text-white"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Collapsible Accordion List or Search Results */}
      <div className="flex-1 overflow-y-auto text-xs">
        {INDUSTRIAL_SYMBOL_LIBRARY.map((cat) => {
          const filteredSymbols = query
            ? cat.symbols.filter(
                (s) =>
                  s.name.toLowerCase().includes(query) ||
                  (s.nameEn && s.nameEn.toLowerCase().includes(query)) ||
                  s.category.toLowerCase().includes(query) ||
                  s.id.toLowerCase().includes(query)
              )
            : cat.symbols;

          if (query && filteredSymbols.length === 0) return null;

          const isOpen = query ? true : !!openCategories[cat.id];

          // Limit displayed items per category in idle mode to keep DOM lightweight, full list on search
          const displayedSymbols = query ? filteredSymbols : filteredSymbols.slice(0, 120);

          return (
            <div key={cat.id} className="border-b border-slate-300">
              {/* Category Header Bar */}
              <button
                onClick={() => toggleCategory(cat.id)}
                className="w-full text-left px-3 py-2 bg-[#cbd5e1] hover:bg-[#bfe0ff] text-slate-900 font-semibold flex items-center justify-between transition-colors border-t border-slate-200"
              >
                <div className="flex items-center gap-2 truncate">
                  {isOpen ? (
                    <ChevronDown className="w-3.5 h-3.5 text-slate-600 shrink-0" />
                  ) : (
                    <ChevronRight className="w-3.5 h-3.5 text-slate-600 shrink-0" />
                  )}
                  <span className="truncate">{cat.title}</span>
                </div>
                <span className="text-[10px] bg-slate-200 px-1.5 py-0.5 rounded text-slate-700 font-bold shrink-0">
                  {filteredSymbols.length}
                </span>
              </button>

              {/* Symbols Grid when Expanded */}
              {isOpen && (
                <div className="p-3 bg-[#f1f5f9] grid grid-cols-3 gap-2">
                  {displayedSymbols.map((sym: SymbolItem) => (
                    <button
                      key={sym.id}
                      draggable
                      onDragStart={(e) => {
                        e.dataTransfer.setData('application/json', JSON.stringify({ type: 'symbol', symbol: sym }));
                        e.dataTransfer.effectAllowed = 'copy';
                      }}
                      onClick={() => addImageSymbol(sym)}
                      title={`${sym.name} ${sym.nameEn ? `(${sym.nameEn})` : ''} - Clique ou arraste para adicionar ao Canvas`}
                      className="flex flex-col items-center justify-center p-2 bg-white hover:bg-sky-100 border border-slate-300 hover:border-sky-500 rounded transition-all group shadow-sm min-h-[64px] cursor-grab active:cursor-grabbing"
                    >
                      <svg
                        viewBox={sym.viewBox || '0 0 24 24'}
                        className="w-7 h-7 text-slate-800 group-hover:text-sky-600 group-hover:scale-110 transition-transform"
                      >
                        <path
                          d={sym.svgPath}
                          fill="currentColor"
                        />
                      </svg>
                      <span className="text-[9px] font-medium text-slate-700 group-hover:text-sky-700 text-center truncate max-w-[65px] mt-1 leading-tight">
                        {sym.name}
                      </span>
                    </button>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </aside>
  );
};
