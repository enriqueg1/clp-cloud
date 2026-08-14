'use client';

import React, { useState, useMemo } from 'react';
import { useSCADAStore } from '@/lib/store/useSCADAStore';
import { TagDefinition, SCADAElementType } from '@/types/scada';
import {
  Search,
  X,
  Box,
  ChevronRight,
  ChevronDown,
  Activity,
  Type,
  BarChart2,
  SlidersVertical,
  SlidersHorizontal,
  Gauge,
  CircleDot,
  Database,
} from 'lucide-react';

// Custom PI Vision Diamond Icon for Tags
const TagDiamondIcon = () => (
  <svg viewBox="0 0 24 24" className="w-4 h-4 fill-slate-400 stroke-slate-500 shrink-0">
    <path d="M12 2L22 12L12 22L2 12Z" />
  </svg>
);

const mockDatabases = [
  { id: 'db1', name: 'BD_TESTE', checked: true },
];

export const TagSearchDrawer: React.FC = () => {
  const { tags, addElement, activeDragWidgetType, setActiveDragWidgetType } = useSCADAStore();
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedDb, setSelectedDb] = useState<string>('BD_TESTE');
  const [dbState, setDbState] = useState(mockDatabases);

  // Helper for wildcard match (e.g. "sp*z5m03*")
  const matchWildcard = (text: string, pattern: string): boolean => {
    if (!pattern) return true;
    const cleanPattern = pattern.trim().toLowerCase();
    if (!cleanPattern) return true;
    
    // Convert wildcard pattern like "sp*z5m03*" into regex
    const regexPattern = '^' + cleanPattern.replace(/\*/g, '.*').replace(/\?/g, '.') + '$';
    try {
      const regex = new RegExp(regexPattern, 'i');
      return regex.test(text);
    } catch {
      return text.toLowerCase().includes(cleanPattern.replace(/\*/g, ''));
    }
  };

  const filteredTags = useMemo(() => {
    if (!searchQuery.trim()) {
      return tags;
    }
    return tags.filter(
      (t) =>
        matchWildcard(t.tag_name, searchQuery) ||
        matchWildcard(t.description || '', searchQuery) ||
        t.tag_name.toLowerCase().includes(searchQuery.toLowerCase())
    );
  }, [tags, searchQuery]);

  const toggleDbChecked = (dbId: string) => {
    setDbState((prev) =>
      prev.map((db) => (db.id === dbId ? { ...db, checked: !db.checked } : db))
    );
  };

  const handleDragStart = (e: React.DragEvent, tag: TagDefinition) => {
    e.dataTransfer.setData('application/json', JSON.stringify(tag));
    e.dataTransfer.setData('text/plain', tag.tag_name);
    e.dataTransfer.effectAllowed = 'copy';
  };

  const handleDoubleClickTag = (tag: TagDefinition) => {
    // Quick insert active widget type pre-bound to tag on double click
    if (activeDragWidgetType === 'trend_chart') {
      addElement('trend_chart');
    } else {
      addElement(activeDragWidgetType);
    }
  };

  const selectWidgetType = (type: SCADAElementType) => {
    setActiveDragWidgetType(type);
  };

  const getButtonClass = (type: SCADAElementType) => {
    const isSelected = activeDragWidgetType === type;
    return `p-1 rounded transition-all ${
      isSelected
        ? 'bg-[#2563eb] text-white ring-2 ring-blue-400 font-bold shadow-md scale-105'
        : 'hover:bg-[#324763] hover:text-white text-slate-300'
    }`;
  };

  return (
    <aside className="w-72 bg-[#dce3ec] border-r border-slate-400 flex flex-col h-full select-none font-sans text-slate-800 shadow-xl">
      {/* Drawer Header Title */}
      <div className="p-3 bg-[#1e2c40] text-white flex items-center gap-2 border-b border-slate-700">
        <Box className="w-5 h-5 text-sky-400" />
        <h2 className="text-sm font-bold tracking-wide">Ativos</h2>
      </div>

      {/* Visual Tool Shortcut Icons Bar (Estilo PI Vision Imagens 3 e 4) */}
      <div className="bg-[#24354a] p-1.5 flex items-center justify-between border-b border-slate-700 text-slate-300">
        <button
          onClick={() => selectWidgetType('trend_chart')}
          className={getButtonClass('trend_chart')}
          title="Gráfico de Tendência (Ativo para Arraste)"
        >
          <Activity className="w-4 h-4 text-sky-400" />
        </button>
        <button
          onClick={() => selectWidgetType('dynamic_text')}
          className={getButtonClass('dynamic_text')}
          title="Valor / Texto Dinâmico (Ativo para Arraste)"
        >
          <Type className="w-4 h-4 text-emerald-400" />
        </button>
        <button
          onClick={() => selectWidgetType('bar_chart')}
          className={getButtonClass('bar_chart')}
          title="Gráfico de Barras (Ativo para Arraste)"
        >
          <BarChart2 className="w-4 h-4 text-amber-400" />
        </button>
        <button
          onClick={() => selectWidgetType('vertical_gauge')}
          className={getButtonClass('vertical_gauge')}
          title="Barra Vertival (Ativo para Arraste)"
        >
          <SlidersVertical className="w-4 h-4 text-sky-300" />
        </button>
        <button
          onClick={() => selectWidgetType('horizontal_gauge')}
          className={getButtonClass('horizontal_gauge')}
          title="Barra Horizontal (Ativo para Arraste)"
        >
          <SlidersHorizontal className="w-4 h-4 text-blue-300" />
        </button>
        <button
          onClick={() => selectWidgetType('radial_gauge')}
          className={getButtonClass('radial_gauge')}
          title="Indicador Radial (Ativo para Arraste)"
        >
          <Gauge className="w-4 h-4 text-purple-400" />
        </button>
        <button
          onClick={() => selectWidgetType('status_light')}
          className={getButtonClass('status_light')}
          title="Sinaleiro / Multi-State (Ativo para Arraste)"
        >
          <CircleDot className="w-4 h-4 text-cyan-400" />
        </button>
      </div>

      {/* Search Input Container (Estilo PI Vision Imagens 3 e 4) */}
      <div className="p-2.5 bg-[#dce3ec] border-b border-slate-300">
        <div className="relative flex items-center bg-white border border-slate-400 rounded focus-within:border-blue-600 focus-within:ring-1 focus-within:ring-blue-600 shadow-sm">
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search in PI System"
            className="w-full pl-2.5 pr-8 py-1 text-xs text-slate-800 bg-transparent focus:outline-none placeholder-slate-500 font-sans"
          />
          {searchQuery ? (
            <button
              onClick={() => setSearchQuery('')}
              className="absolute right-7 p-1 text-slate-400 hover:text-slate-700"
              title="Limpar busca"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          ) : null}
          <div className="bg-[#24354a] text-white p-1.5 rounded-r flex items-center justify-center shrink-0">
            <Search className="w-3.5 h-3.5" />
          </div>
        </div>
      </div>

      {/* Content Area: Database view vs Tag Search Results view */}
      <div className="flex-1 overflow-y-auto p-1.5 space-y-1">
        {!searchQuery.trim() ? (
          /* Initial Databases List View (Imagem 3) */
          <div className="space-y-1">
            <div className="text-[11px] font-bold text-slate-600 px-2 py-1 uppercase tracking-wider">
              Bancos de Dados
            </div>
            {dbState.map((db) => (
              <div key={db.id} className="space-y-0.5">
                <div className="flex items-center justify-between px-2 py-1 hover:bg-slate-200/80 rounded cursor-pointer text-xs">
                  <div className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      checked={db.checked}
                      onChange={() => toggleDbChecked(db.id)}
                      className="rounded text-blue-600 focus:ring-blue-500 cursor-pointer"
                    />
                    <Database className="w-4 h-4 text-slate-600" />
                    <span className="font-semibold text-slate-800">{db.name}</span>
                  </div>
                  <button
                    onClick={() => setSelectedDb(selectedDb === db.name ? '' : db.name)}
                    className="p-0.5 text-slate-600 hover:text-slate-900"
                  >
                    {selectedDb === db.name ? (
                      <ChevronDown className="w-4 h-4" />
                    ) : (
                      <ChevronRight className="w-4 h-4" />
                    )}
                  </button>
                </div>

                {/* Sub-tree of tags under selected database */}
                {selectedDb === db.name && (
                  <div className="ml-5 space-y-0.5 border-l border-slate-300 pl-2 py-1">
                    {filteredTags.map((tag) => (
                      <div
                        key={tag.id}
                        draggable
                        onDragStart={(e) => handleDragStart(e, tag)}
                        onDoubleClick={() => handleDoubleClickTag(tag)}
                        className="flex items-center gap-2 px-2 py-1 hover:bg-sky-100 rounded cursor-grab active:cursor-grabbing text-xs text-slate-800 group transition-colors"
                        title="Arraste para o Canvas ou dê duplo clique para inserir"
                      >
                        <TagDiamondIcon />
                        <span className="font-mono text-[11px] truncate group-hover:text-blue-700">
                          {tag.tag_name}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        ) : (
          /* Active Search Results View (Imagem 4) */
          <div className="space-y-0.5">
            <div className="text-[10px] font-bold text-slate-500 px-2 py-1 uppercase tracking-wider flex items-center justify-between">
              <span>Resultados ({filteredTags.length})</span>
              <span className="font-mono text-slate-400">{searchQuery}</span>
            </div>
            {filteredTags.length > 0 ? (
              filteredTags.map((tag) => (
                <div
                  key={tag.id}
                  draggable
                  onDragStart={(e) => handleDragStart(e, tag)}
                  onDoubleClick={() => handleDoubleClickTag(tag)}
                  className="flex items-center gap-2 px-2 py-1.5 hover:bg-sky-200/70 border border-transparent hover:border-sky-300 rounded cursor-grab active:cursor-grabbing text-xs text-slate-800 group transition-all"
                  title={`Tag: ${tag.tag_name} (${tag.unit})\n${tag.description}\nArraste para soltar no Canvas ou no Painel.`}
                >
                  <TagDiamondIcon />
                  <div className="flex-1 min-w-0">
                    <div className="font-mono text-[11.5px] font-semibold text-slate-800 group-hover:text-blue-800 truncate">
                      {tag.tag_name}
                    </div>
                    {tag.description && (
                      <div className="text-[10px] text-slate-500 truncate">{tag.description}</div>
                    )}
                  </div>
                  {tag.unit && (
                    <span className="text-[10px] text-slate-500 font-mono bg-slate-200 px-1 rounded">
                      {tag.unit}
                    </span>
                  )}
                </div>
              ))
            ) : (
              <div className="p-4 text-center text-xs text-slate-500">
                Nenhuma tag encontrada para &quot;{searchQuery}&quot;
              </div>
            )}
          </div>
        )}
      </div>

      {/* Footer Info */}
      <div className="p-2 bg-[#ccd6e3] border-t border-slate-300 text-[10px] text-slate-600 flex items-center justify-between">
        <span>BD_TESTE Connected</span>
        <span className="font-bold text-emerald-700">● LIVE</span>
      </div>
    </aside>
  );
};
