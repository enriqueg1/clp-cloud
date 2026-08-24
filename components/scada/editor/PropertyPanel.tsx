'use client';

import React, { useState } from 'react';
import { useSCADAStore } from '@/lib/store/useSCADAStore';
import { ConditionalRule, SCADAElement, PenConfig, ShapePartConfig, PartMultistateRule, TelemetryPoint } from '@/types/scada';
import {
  Sliders,
  Database,
  ShieldAlert,
  Trash2,
  Plus,
  ArrowUp,
  ArrowDown,
  Link as LinkIcon,
  ChevronDown,
  AlignLeft,
  AlignCenter,
  AlignRight,
  AlignStartVertical,
  AlignCenterVertical,
  AlignEndVertical,
  Sparkles,
  CheckCircle2,
  UploadCloud,
  X,
  Activity,
  FolderPlus,
  FolderMinus,
} from 'lucide-react';

const TagDiamondIcon = () => (
  <svg viewBox="0 0 24 24" className="w-4 h-4 fill-slate-400 stroke-slate-500 shrink-0">
    <path d="M12 2L22 12L12 22L2 12Z" />
  </svg>
);

// PI Vision Exact Trend Inspector (Image 2)
const TrendChartInspector: React.FC<{
  element: SCADAElement;
  updateElement: (id: string, updates: Partial<SCADAElement>) => void;
  showToast: (msg: string) => void;
}> = ({ element, updateElement, showToast }) => {
  const pens: PenConfig[] = element.pens && element.pens.length > 0
    ? element.pens
    : [
        {
          id: 'pen-1',
          tagName: element.binding?.tagName || 'SP-R8M03M1I1',
          label: element.binding?.tagName || 'SP-R8M03M1I1',
          color: '#ec4899',
          thickness: 2,
          style: 'solid',
          marker: 'none',
        },
      ];

  const [selectedPenId, setSelectedPenId] = useState<string>(pens[0]?.id || '');
  const [isDragOverTraces, setIsDragOverTraces] = useState(false);

  const selectedPen = pens.find((p) => p.id === selectedPenId) || pens[0];

  const updatePens = (newPens: PenConfig[]) => {
    updateElement(element.id, { pens: newPens });
  };

  const updateSelectedPen = (updates: Partial<PenConfig>) => {
    if (!selectedPen) return;
    const updated = pens.map((p) => (p.id === selectedPen.id ? { ...p, ...updates } : p));
    updatePens(updated);
  };

  const handleAddPen = (tagName?: string) => {
    const name = tagName || `TAG_${pens.length + 1}`;
    const colors = ['#ec4899', '#eab308', '#38bdf8', '#22c55e', '#a855f7', '#f97316'];
    const newPen: PenConfig = {
      id: `pen-${Date.now()}`,
      tagName: name,
      label: name,
      color: colors[pens.length % colors.length],
      thickness: 2,
      style: 'solid',
      marker: 'none',
    };
    const next = [...pens, newPen];
    updatePens(next);
    setSelectedPenId(newPen.id);
    showToast(`Pena ${name} adicionada!`);
  };

  const handleMovePen = (dir: 'up' | 'down' | 'top' | 'bottom') => {
    if (!selectedPen) return;
    const idx = pens.findIndex((p) => p.id === selectedPen.id);
    if (idx === -1) return;

    const next = [...pens];
    if (dir === 'up' && idx > 0) {
      const temp = next[idx];
      next[idx] = next[idx - 1];
      next[idx - 1] = temp;
    } else if (dir === 'down' && idx < next.length - 1) {
      const temp = next[idx];
      next[idx] = next[idx + 1];
      next[idx + 1] = temp;
    } else if (dir === 'top' && idx > 0) {
      const [item] = next.splice(idx, 1);
      next.unshift(item);
    } else if (dir === 'bottom' && idx < next.length - 1) {
      const [item] = next.splice(idx, 1);
      next.push(item);
    }
    updatePens(next);
  };

  const handleDeletePen = () => {
    if (pens.length <= 1) {
      showToast('O gráfico deve manter pelo menos 1 pena.');
      return;
    }
    const filtered = pens.filter((p) => p.id !== selectedPen?.id);
    updatePens(filtered);
    setSelectedPenId(filtered[0]?.id || '');
    showToast('Pena removida.');
  };

  const handleTraceDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOverTraces(false);
    const dataStr = e.dataTransfer.getData('application/json');
    let tagName = e.dataTransfer.getData('text/plain');
    if (dataStr) {
      try {
        const parsed = JSON.parse(dataStr);
        tagName = parsed.tag_name || tagName;
      } catch {}
    }
    if (tagName) {
      handleAddPen(tagName);
    }
  };

  return (
    <div className="space-y-4 text-xs font-sans text-slate-800">
      {/* Tipo de escala (Imagem 2) */}
      <div className="space-y-2 pb-3 border-b border-slate-300">
        <label className="font-bold text-slate-700 block">Tipo de escala</label>
        <div className="flex gap-2">
          <button className="p-2 bg-white border-2 border-blue-600 rounded flex items-center justify-center shadow-sm">
            <svg viewBox="0 0 24 24" className="w-6 h-6 stroke-blue-600 fill-none stroke-2">
              <rect x="2" y="2" width="20" height="20" rx="2" />
              <line x1="2" y1="8" x2="22" y2="8" strokeDasharray="2 2" />
              <line x1="2" y1="16" x2="22" y2="16" strokeDasharray="2 2" />
              <line x1="8" y1="2" x2="8" y2="22" strokeDasharray="2 2" />
            </svg>
          </button>
          <button className="p-2 bg-white border border-slate-300 hover:border-slate-400 rounded flex items-center justify-center">
            <svg viewBox="0 0 24 24" className="w-6 h-6 stroke-slate-600 fill-none stroke-2">
              <rect x="2" y="2" width="20" height="20" rx="2" />
              <line x1="8" y1="2" x2="8" y2="22" />
            </svg>
          </button>
          <button className="p-2 bg-white border border-slate-300 hover:border-slate-400 rounded flex items-center justify-center">
            <svg viewBox="0 0 24 24" className="w-6 h-6 stroke-slate-600 fill-none stroke-2">
              <path d="M12 4v16m0 0l-4-4m4 4l4-4" />
            </svg>
          </button>
        </div>
      </div>

      {/* Intervalo de escala (Imagem 2) */}
      <div className="space-y-2 pb-3 border-b border-slate-300">
        <label className="font-bold text-slate-700 block">Intervalo de escala</label>
        <div className="flex gap-2">
          <button className="p-2 bg-white border-2 border-blue-600 rounded flex items-center justify-center shadow-sm">
            <svg viewBox="0 0 24 24" className="w-6 h-6 stroke-blue-600 fill-none stroke-2">
              <path d="M3 18L9 8L15 14L21 6" />
            </svg>
          </button>
          <button className="p-2 bg-white border border-slate-300 hover:border-slate-400 rounded flex items-center justify-center">
            <svg viewBox="0 0 24 24" className="w-6 h-6 stroke-slate-600 fill-none stroke-2">
              <path d="M3 14L10 10L16 16L21 12" />
            </svg>
          </button>
        </div>
      </div>

      {/* Opções de traço (Penas - Imagem 2) */}
      <div className="space-y-2.5">
        <div className="flex items-center justify-between">
          <label className="font-bold text-slate-800 text-xs flex items-center gap-1">
            <ChevronDown className="w-4 h-4 text-slate-600" />
            Opções de traço (Penas)
          </label>
          <span className="text-[10px] text-slate-500 font-mono">{pens.length} ativas</span>
        </div>

        {/* Trace Listbox & Drag Drop Zone */}
        <div
          onDragOver={(e) => {
            e.preventDefault();
            setIsDragOverTraces(true);
          }}
          onDragLeave={() => setIsDragOverTraces(false)}
          onDrop={handleTraceDrop}
          className={`bg-white border rounded shadow-inner min-h-[90px] max-h-[140px] overflow-y-auto p-1 transition-all ${
            isDragOverTraces ? 'border-blue-600 bg-blue-50/80 ring-2 ring-blue-400' : 'border-slate-400'
          }`}
        >
          {pens.map((pen) => (
            <div
              key={pen.id}
              onClick={() => setSelectedPenId(pen.id)}
              className={`flex items-center justify-between px-2 py-1.5 rounded cursor-pointer text-xs transition-colors mb-0.5 ${
                pen.id === selectedPen?.id
                  ? 'bg-slate-300 font-semibold text-slate-900 shadow-sm'
                  : 'hover:bg-slate-100 text-slate-700'
              }`}
            >
              <div className="flex items-center gap-2 truncate">
                <span
                  className="w-3.5 h-3.5 rounded-sm shrink-0 border border-slate-400"
                  style={{ backgroundColor: pen.color || '#38bdf8' }}
                />
                <span className="font-mono text-[11px] truncate">{pen.label || pen.tagName}</span>
              </div>
            </div>
          ))}

          {isDragOverTraces && (
            <div className="p-2 text-center text-xs font-bold text-blue-700 border-2 border-dashed border-blue-500 rounded bg-blue-100/50 mt-1">
              Solte a Tag aqui para adicionar nova pena
            </div>
          )}
        </div>

        {/* Action Controls Toolbar under Trace List (▲ ▼ Top Bottom ✕ +) */}
        <div className="flex items-center gap-1 bg-slate-200 p-1 border border-slate-300 rounded">
          <button
            onClick={() => handleMovePen('up')}
            className="flex-1 py-1 bg-white hover:bg-slate-100 text-slate-700 border border-slate-300 rounded flex items-center justify-center font-bold text-xs"
            title="Mover para cima"
          >
            ▲
          </button>
          <button
            onClick={() => handleMovePen('down')}
            className="flex-1 py-1 bg-white hover:bg-slate-100 text-slate-700 border border-slate-300 rounded flex items-center justify-center font-bold text-xs"
            title="Mover para baixo"
          >
            ▼
          </button>
          <button
            onClick={() => handleMovePen('top')}
            className="flex-1 py-1 bg-white hover:bg-slate-100 text-slate-700 border border-slate-300 rounded flex items-center justify-center font-bold text-xs"
            title="Mover para o topo"
          >
            ▲▲
          </button>
          <button
            onClick={() => handleMovePen('bottom')}
            className="flex-1 py-1 bg-white hover:bg-slate-100 text-slate-700 border border-slate-300 rounded flex items-center justify-center font-bold text-xs"
            title="Mover para o fundo"
          >
            ▼▼
          </button>
          <button
            onClick={handleDeletePen}
            className="flex-1 py-1 bg-white hover:bg-red-50 text-red-600 border border-slate-300 rounded flex items-center justify-center font-bold text-xs"
            title="Excluir pena selecionada"
          >
            ✕
          </button>
          <button
            onClick={() => handleAddPen()}
            className="flex-1 py-1 bg-blue-600 hover:bg-blue-700 text-white rounded flex items-center justify-center font-bold text-xs shadow"
            title="Adicionar nova pena"
          >
            +
          </button>
        </div>

        {/* Selected Trace Customization Controls (Imagem 2) */}
        {selectedPen && (
          <div className="space-y-3 pt-2 bg-slate-100 p-2.5 border border-slate-300 rounded">
            <div>
              <label className="font-semibold text-slate-700 block mb-1">Rótulo da legenda</label>
              <input
                type="text"
                value={selectedPen.label || selectedPen.tagName}
                onChange={(e) => updateSelectedPen({ label: e.target.value })}
                className="w-full bg-white border border-slate-400 rounded px-2 py-1 text-xs text-slate-800 font-mono focus:outline-none focus:border-blue-600"
              />
            </div>

            <div className="flex items-center justify-between">
              <label className="font-semibold text-slate-700">Cor</label>
              <div className="flex items-center gap-2">
                <input
                  type="color"
                  value={selectedPen.color || '#38bdf8'}
                  onChange={(e) => updateSelectedPen({ color: e.target.value })}
                  className="w-8 h-8 rounded border border-slate-400 bg-white cursor-pointer"
                />
                <input
                  type="text"
                  value={selectedPen.color || '#38bdf8'}
                  onChange={(e) => updateSelectedPen({ color: e.target.value })}
                  className="w-24 bg-white border border-slate-400 rounded px-2 py-1 text-xs text-slate-800 font-mono"
                />
              </div>
            </div>

            <div>
              <div className="flex justify-between items-center mb-1">
                <label className="font-semibold text-slate-700">Espessura</label>
                <span className="font-mono text-slate-600">{selectedPen.thickness || 2}px</span>
              </div>
              <input
                type="range"
                min="1"
                max="8"
                step="1"
                value={selectedPen.thickness || 2}
                onChange={(e) => updateSelectedPen({ thickness: Number(e.target.value) })}
                className="w-full h-1.5 bg-slate-300 rounded-lg appearance-none cursor-pointer accent-[#2563eb]"
              />
            </div>

            <div>
              <label className="font-semibold text-slate-700 block mb-1">Estilo</label>
              <select
                value={selectedPen.style || 'solid'}
                onChange={(e) => updateSelectedPen({ style: e.target.value as any })}
                className="w-full bg-white border border-slate-400 rounded px-2 py-1.5 text-xs text-slate-800 focus:outline-none focus:border-blue-600"
              >
                <option value="solid">————— Sólido (Solid)</option>
                <option value="dashed">- - - - Tracejado (Dashed)</option>
                <option value="dotted">. . . . . Pontilhado (Dotted)</option>
              </select>
            </div>

            <div>
              <label className="font-semibold text-slate-700 block mb-1">Marcador</label>
              <select
                value={selectedPen.marker || 'none'}
                onChange={(e) => updateSelectedPen({ marker: e.target.value as any })}
                className="w-full bg-white border border-slate-400 rounded px-2 py-1.5 text-xs text-slate-800 focus:outline-none focus:border-blue-600"
              >
                <option value="none">Nenhuma</option>
                <option value="circle">● Círculo</option>
                <option value="square">■ Quadrado</option>
                <option value="triangle">▲ Triângulo</option>
              </select>
            </div>
          </div>
        )}
      </div>

      <div className="pt-3 border-t border-slate-300 space-y-2">
        <button className="w-full py-1.5 bg-slate-200 hover:bg-slate-300 text-slate-800 font-semibold rounded text-xs">
          Redefinir
        </button>
        <button className="w-full py-1.5 bg-[#1e2d42] hover:bg-[#2b3e5a] text-white font-semibold rounded text-xs shadow">
          Salvar configuração padrão
        </button>
      </div>
    </div>
  );
};

export const PropertyPanel: React.FC = () => {
  const {
    elements,
    selectedElementIds,
    updateElement,
    deleteElement,
    reorderZIndex,
    telemetryData,
    activeInspectorTab,
    setActiveInspectorTab,
    alignElements,
    copyMultiState,
    pasteMultiState,
    multiStateClipboard,
  } = useSCADAStore();

  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const [isDragOverTag, setIsDragOverTag] = useState(false);

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 2000);
  };

  const selectedElements = elements.filter((el) => selectedElementIds.includes(el.id));
  const selectedElement = selectedElements[0];

  if (selectedElementIds.length === 0) {
    return (
      <aside className="w-72 bg-[#dbe2ed] text-slate-800 border-l border-slate-400 p-6 flex flex-col justify-center items-center text-center select-none font-sans shadow-xl">
        <Sliders className="w-10 h-10 mb-3 stroke-1 text-slate-500" />
        <h3 className="text-sm font-bold text-slate-700">Nenhum Elemento Selecionado</h3>
        <p className="text-xs text-slate-600 mt-1 max-w-[200px]">
          Clique em um objeto ou arraste uma caixa no Canvas para selecionar e alinhar elementos.
        </p>
      </aside>
    );
  }

  if (selectedElements.length > 1) {
    return (
      <aside className="w-80 bg-[#dbe2ed] text-slate-900 border-l border-slate-400 flex flex-col h-full select-none font-sans shadow-2xl p-4 space-y-5">
        <div className="p-3 border-b border-slate-300 bg-[#1e2d42] text-white rounded">
          <span className="text-[10px] uppercase font-bold text-sky-400 tracking-wider">Seleção Múltipla</span>
          <h3 className="text-sm font-bold mt-0.5">{selectedElements.length} Elementos Selecionados</h3>
        </div>

        {toastMsg && (
          <div className="px-3 py-1.5 bg-emerald-600 text-white rounded text-xs font-bold flex items-center gap-1.5 shadow">
            <CheckCircle2 className="w-4 h-4" /> {toastMsg}
          </div>
        )}

        <div className="space-y-2 bg-purple-50 p-3 border border-purple-300 rounded text-xs">
          <span className="font-bold text-purple-900 block flex items-center gap-1.5">
            <Sparkles className="w-4 h-4 text-purple-600" /> Multi-State em Lote
          </span>
          <div className="flex gap-2">
            <button
              onClick={() => {
                copyMultiState(selectedElements[0].id);
                showToast('Multi-State copiado!');
              }}
              className="flex-1 py-1.5 bg-purple-600 hover:bg-purple-700 text-white rounded font-medium text-center shadow"
            >
              Copiar
            </button>
            <button
              onClick={() => {
                pasteMultiState();
                showToast('Multi-State aplicado a todos!');
              }}
              disabled={!multiStateClipboard}
              className="flex-1 py-1.5 bg-purple-600 hover:bg-purple-700 text-white rounded font-medium disabled:opacity-40 text-center shadow"
            >
              Colar em Todos
            </button>
          </div>
        </div>

        <div className="space-y-3 bg-white p-3 border border-slate-300 rounded text-xs">
          <span className="font-bold text-slate-700 block">Ações de Alinhamento Rápido</span>
          <div className="grid grid-cols-3 gap-2">
            <button
              onClick={() => alignElements('left')}
              className="flex flex-col items-center p-2 bg-slate-100 hover:bg-sky-100 rounded border border-slate-300"
            >
              <AlignLeft className="w-4 h-4 text-slate-700" />
              <span className="text-[10px] mt-1">Esquerda</span>
            </button>
            <button
              onClick={() => alignElements('center')}
              className="flex flex-col items-center p-2 bg-slate-100 hover:bg-sky-100 rounded border border-slate-300"
            >
              <AlignCenter className="w-4 h-4 text-slate-700" />
              <span className="text-[10px] mt-1">Centro</span>
            </button>
            <button
              onClick={() => alignElements('right')}
              className="flex flex-col items-center p-2 bg-slate-100 hover:bg-sky-100 rounded border border-slate-300"
            >
              <AlignRight className="w-4 h-4 text-slate-700" />
              <span className="text-[10px] mt-1">Direita</span>
            </button>
            <button
              onClick={() => alignElements('top')}
              className="flex flex-col items-center p-2 bg-slate-100 hover:bg-sky-100 rounded border border-slate-300"
            >
              <AlignStartVertical className="w-4 h-4 text-slate-700" />
              <span className="text-[10px] mt-1">Topo</span>
            </button>
            <button
              onClick={() => alignElements('middle')}
              className="flex flex-col items-center p-2 bg-slate-100 hover:bg-sky-100 rounded border border-slate-300"
            >
              <AlignCenterVertical className="w-4 h-4 text-slate-700" />
              <span className="text-[10px] mt-1">Meio</span>
            </button>
            <button
              onClick={() => alignElements('bottom')}
              className="flex flex-col items-center p-2 bg-slate-100 hover:bg-sky-100 rounded border border-slate-300"
            >
              <AlignEndVertical className="w-4 h-4 text-slate-700" />
              <span className="text-[10px] mt-1">Fundo</span>
            </button>
          </div>
        </div>



        <button
          onClick={() => deleteElement()}
          className="w-full py-2 bg-red-600 hover:bg-red-500 text-white font-semibold rounded text-xs flex items-center justify-center gap-2 shadow"
        >
          <Trash2 className="w-4 h-4" /> Excluir Todos os Selecionados
        </button>
      </aside>
    );
  }

  const isLine = selectedElement.type === 'line' || selectedElement.type === 'pipe';
  const isStaticText = selectedElement.type === 'static_text';
  const isTrendChart = selectedElement.type === 'trend_chart';

  const handleBindingChange = (key: string, val: string | number) => {
    updateElement(selectedElement.id, {
      binding: {
        ...selectedElement.binding,
        [key]: val,
      },
    });
  };

  const addConditionalRule = () => {
    const newRule: ConditionalRule = {
      id: `rule-${Date.now()}`,
      field: 'value',
      operator: '>',
      targetValue: 80,
      action: 'change_color',
      color: '#ef4444',
    };
    updateElement(selectedElement.id, {
      conditionals: [...(selectedElement.conditionals || []), newRule],
    });
  };

  const updateConditionalRule = (ruleId: string, updates: Partial<ConditionalRule>) => {
    const updated = (selectedElement.conditionals || []).map((r) =>
      r.id === ruleId ? { ...r, ...updates } : r
    );
    updateElement(selectedElement.id, { conditionals: updated });
  };

  const removeConditionalRule = (ruleId: string) => {
    const updated = (selectedElement.conditionals || []).filter((r) => r.id !== ruleId);
    updateElement(selectedElement.id, { conditionals: updated });
  };

  const handleTagDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOverTag(false);
    const dataStr = e.dataTransfer.getData('application/json');
    let tagName = e.dataTransfer.getData('text/plain');
    let unit = '';
    if (dataStr) {
      try {
        const parsed = JSON.parse(dataStr);
        tagName = parsed.tag_name || tagName;
        unit = parsed.unit || '';
      } catch {}
    }
    if (tagName) {
      handleBindingChange('tagName', tagName);
      if (unit) handleBindingChange('unit', unit);
      showToast(`Tag ${tagName} vinculada!`);
    }
  };

  const currentTelemetry = selectedElement.binding?.tagName
    ? telemetryData[selectedElement.binding.tagName]
    : null;

  return (
    <aside className="w-80 bg-[#dbe2ed] text-slate-900 border-l border-slate-400 flex flex-col h-full select-none font-sans shadow-2xl">
      {/* Header Supervisório Web */}
      <div className="p-3 border-b border-slate-300 bg-[#1e2d42] text-white flex items-center justify-between">
        <div className="flex items-center gap-2">
          <h3 className="text-sm font-bold tracking-wide flex items-center gap-1.5">
            {isTrendChart
              ? 'Configurar tendência'
              : isLine
              ? 'Format Line'
              : isStaticText
              ? 'Format Text'
              : 'Format Shape'}
            <ChevronDown className="w-4 h-4 text-slate-300" />
          </h3>
        </div>
        <div className="flex items-center gap-1">
          <button
            onClick={() => reorderZIndex(selectedElement.id, 'up')}
            className="p-1 hover:bg-[#2b3e5a] text-slate-300 hover:text-white rounded"
            title="Trazer para frente"
          >
            <ArrowUp className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={() => reorderZIndex(selectedElement.id, 'down')}
            className="p-1 hover:bg-[#2b3e5a] text-slate-300 hover:text-white rounded"
            title="Enviar para trás"
          >
            <ArrowDown className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={() => deleteElement(selectedElement.id)}
            className="p-1 hover:bg-red-500/20 text-slate-300 hover:text-red-400 rounded"
            title="Excluir"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {toastMsg && (
        <div className="m-2 px-3 py-1.5 bg-emerald-600 text-white rounded text-xs font-bold flex items-center gap-1.5 shadow">
          <CheckCircle2 className="w-4 h-4" /> {toastMsg}
        </div>
      )}

      {/* Tabs */}
      <div className="flex border-b border-slate-300 bg-[#ccd6e3]">
        <button
          onClick={() => setActiveInspectorTab('transform')}
          className={`flex-1 py-2 text-xs font-semibold flex items-center justify-center gap-1 transition-colors border-b-2 ${
            activeInspectorTab === 'transform'
              ? 'border-[#2563eb] text-[#1d4ed8] bg-[#dbe2ed]'
              : 'border-transparent text-slate-600 hover:text-slate-900'
          }`}
        >
          <Sliders className="w-3.5 h-3.5" />
          {isTrendChart ? 'Tendência' : 'Formato'}
        </button>
        <button
          onClick={() => setActiveInspectorTab('binding')}
          className={`flex-1 py-2 text-xs font-semibold flex items-center justify-center gap-1 transition-colors border-b-2 ${
            activeInspectorTab === 'binding'
              ? 'border-[#2563eb] text-[#1d4ed8] bg-[#dbe2ed]'
              : 'border-transparent text-slate-600 hover:text-slate-900'
          }`}
        >
          <Database className="w-3.5 h-3.5" />
          Multi-State
        </button>
        <button
          onClick={() => setActiveInspectorTab('conditionals')}
          className={`flex-1 py-2 text-xs font-semibold flex items-center justify-center gap-1 transition-colors border-b-2 ${
            activeInspectorTab === 'conditionals'
              ? 'border-[#2563eb] text-[#1d4ed8] bg-[#dbe2ed]'
              : 'border-transparent text-slate-600 hover:text-slate-900'
          }`}
        >
          <ShieldAlert className="w-3.5 h-3.5" />
          Regras
        </button>
      </div>

      {/* Inspector Content */}
      <div className="flex-1 overflow-y-auto p-4 space-y-5">
        {activeInspectorTab === 'transform' && (
          isTrendChart ? (
            <TrendChartInspector
              element={selectedElement}
              updateElement={updateElement}
              showToast={showToast}
            />
          ) : (
            <div className="space-y-4 text-xs">
              {isStaticText && (
                <div className="space-y-3 pb-3 border-b border-slate-300">
                  <div>
                    <label className="font-bold text-slate-800 block mb-1">Conteúdo do Texto Livre</label>
                    <textarea
                      rows={2}
                      value={selectedElement.text || ''}
                      onChange={(e) => updateElement(selectedElement.id, { text: e.target.value })}
                      className="w-full bg-white border border-slate-400 rounded px-2.5 py-1.5 text-xs text-slate-800 font-sans focus:outline-none focus:border-blue-600"
                      placeholder="Digite o texto do rótulo..."
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="font-semibold text-slate-700 block mb-1">Tamanho Fonte</label>
                      <input
                        type="number"
                        value={selectedElement.fontSize || 20}
                        onChange={(e) => updateElement(selectedElement.id, { fontSize: Number(e.target.value) })}
                        className="w-full bg-white border border-slate-400 rounded px-2 py-1 text-xs text-slate-800"
                      />
                    </div>
                    <div>
                      <label className="font-semibold text-slate-700 block mb-1">Cor do Texto</label>
                      <input
                        type="color"
                        value={selectedElement.textColor || '#f8fafc'}
                        onChange={(e) => updateElement(selectedElement.id, { textColor: e.target.value })}
                        className="w-full h-7 bg-white rounded border border-slate-400 cursor-pointer"
                      />
                    </div>
                  </div>
                </div>
              )}



              {/* Stroke Color */}
              <div className="flex items-center justify-between">
                <label className="font-semibold text-slate-700">Stroke (Borda/Linha)</label>
                <div className="flex items-center gap-2">
                  <input
                    type="color"
                    value={selectedElement.stroke || '#ffffff'}
                    onChange={(e) => updateElement(selectedElement.id, { stroke: e.target.value })}
                    className="w-8 h-8 rounded border border-slate-400 bg-white cursor-pointer"
                  />
                  <input
                    type="text"
                    value={selectedElement.stroke || ''}
                    onChange={(e) => updateElement(selectedElement.id, { stroke: e.target.value })}
                    className="w-24 bg-white border border-slate-400 rounded px-2 py-1 text-xs text-slate-800 font-mono"
                  />
                </div>
              </div>

              {/* Fill Color */}
              {!isLine && (
                <div className="flex items-center justify-between">
                  <label className="font-semibold text-slate-700">Fill Color (Fundo)</label>
                  <div className="flex items-center gap-2">
                    <input
                      type="color"
                      value={selectedElement.fill === 'transparent' ? '#ffffff' : selectedElement.fill || '#0284c7'}
                      onChange={(e) => updateElement(selectedElement.id, { fill: e.target.value })}
                      className="w-8 h-8 rounded border border-slate-400 bg-white cursor-pointer"
                    />
                    <input
                      type="text"
                      value={selectedElement.fill || ''}
                      onChange={(e) => updateElement(selectedElement.id, { fill: e.target.value })}
                      className="w-24 bg-white border border-slate-400 rounded px-2 py-1 text-xs text-slate-800 font-mono"
                    />
                  </div>
                </div>
              )}

              {/* Flip */}
              <div>
                <label className="font-semibold text-slate-700 block mb-1">Inversão</label>
                <select
                  value={selectedElement.flip || 'none'}
                  onChange={(e) => updateElement(selectedElement.id, { flip: e.target.value as any })}
                  className="w-full bg-white border border-slate-400 rounded px-2 py-1.5 text-xs text-slate-800 focus:outline-none focus:border-blue-600 shadow-sm"
                >
                  <option value="none">Nenhuma</option>
                  <option value="horizontal">Horizontal</option>
                  <option value="vertical">Vertical</option>
                  <option value="both">Ambos</option>
                </select>
              </div>

              {/* Rotation */}
              <div className="space-y-2 pt-2 border-t border-slate-300">
                <div className="flex items-center justify-between">
                  <label className="font-semibold text-slate-700">Rotação</label>
                  <input
                    type="range"
                    min="0"
                    max="360"
                    step="1"
                    value={selectedElement.rotation || 0}
                    onChange={(e) => updateElement(selectedElement.id, { rotation: Number(e.target.value) })}
                    className="w-36 h-1.5 bg-slate-300 rounded-lg appearance-none cursor-pointer accent-[#2563eb]"
                  />
                </div>
              </div>

              {/* Weight */}
              <div>
                <div className="flex justify-between items-center mb-1">
                  <label className="font-semibold text-slate-700">Weight</label>
                  <span className="font-mono text-slate-600">{selectedElement.strokeWidth}px</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="15"
                  step="1"
                  value={selectedElement.strokeWidth}
                  onChange={(e) => updateElement(selectedElement.id, { strokeWidth: Number(e.target.value) })}
                  className="w-full h-1.5 bg-slate-300 rounded-lg appearance-none cursor-pointer accent-[#2563eb]"
                />
              </div>

              {/* Dimensions */}
              <div className="pt-3 border-t border-slate-300 space-y-3">
                <h4 className="font-bold text-slate-700">Dimensões & Posição</h4>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="text-[10px] text-slate-600">X (px)</label>
                    <input
                      type="number"
                      value={selectedElement.x}
                      onChange={(e) => updateElement(selectedElement.id, { x: Number(e.target.value) })}
                      className="w-full bg-white border border-slate-400 rounded px-2 py-1 text-xs text-slate-800"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] text-slate-600">Y (px)</label>
                    <input
                      type="number"
                      value={selectedElement.y}
                      onChange={(e) => updateElement(selectedElement.id, { y: Number(e.target.value) })}
                      className="w-full bg-white border border-slate-400 rounded px-2 py-1 text-xs text-slate-800"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] text-slate-600">Largura (W)</label>
                    <input
                      type="number"
                      value={selectedElement.width}
                      onChange={(e) => updateElement(selectedElement.id, { width: Number(e.target.value) })}
                      className="w-full bg-white border border-slate-400 rounded px-2 py-1 text-xs text-slate-800"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] text-slate-600">Altura (H)</label>
                    <input
                      type="number"
                      value={selectedElement.height}
                      onChange={(e) => updateElement(selectedElement.id, { height: Number(e.target.value) })}
                      className="w-full bg-white border border-slate-400 rounded px-2 py-1 text-xs text-slate-800"
                    />
                  </div>
                </div>
              </div>
            </div>
          )
        )}

        {activeInspectorTab === 'binding' && (
          <div className="space-y-4 text-xs">

            {/* Quick Multi-State Clipboard Bar */}
            <div className="flex gap-2 p-2 bg-purple-50 border border-purple-300 rounded">
              <button
                onClick={() => {
                  copyMultiState(selectedElement.id);
                  showToast('Multi-State copiado!');
                }}
                className="flex-1 py-1 bg-purple-600 hover:bg-purple-700 text-white rounded text-[11px] font-bold shadow flex items-center justify-center gap-1"
              >
                <Sparkles className="w-3.5 h-3.5" /> Copiar Multi-State
              </button>
              <button
                onClick={() => {
                  pasteMultiState([selectedElement.id]);
                  showToast('Multi-State aplicado!');
                }}
                disabled={!multiStateClipboard}
                className="flex-1 py-1 bg-purple-600 hover:bg-purple-700 text-white rounded text-[11px] font-bold disabled:opacity-40 shadow flex items-center justify-center gap-1"
              >
                <Sparkles className="w-3.5 h-3.5" /> Colar Multi-State
              </button>
            </div>

            {/* Tag de Processo (Drag & Drop Target Dropzone - Removida a lista suspensa) */}
            <div className="space-y-1">
              <label className="font-semibold text-slate-700 block">Tag de Processo (Multi-State Tag)</label>
              <div
                onDragOver={(e) => {
                  e.preventDefault();
                  setIsDragOverTag(true);
                }}
                onDragLeave={() => setIsDragOverTag(false)}
                onDrop={handleTagDrop}
                className={`p-3 border-2 border-dashed rounded-lg transition-all flex items-center justify-between ${
                  isDragOverTag
                    ? 'border-blue-600 bg-blue-50/80 shadow-md scale-[1.02]'
                    : selectedElement.binding?.tagName
                    ? 'border-blue-400 bg-white shadow-sm'
                    : 'border-slate-400 bg-slate-100/70 hover:border-slate-500'
                }`}
              >
                {selectedElement.binding?.tagName ? (
                  <div className="flex items-center justify-between w-full">
                    <div className="flex items-center gap-2 min-w-0">
                      <TagDiamondIcon />
                      <div className="min-w-0">
                        <span className="font-mono font-bold text-slate-900 text-xs block truncate">
                          {selectedElement.binding.tagName}
                        </span>
                        <span className="text-[10px] text-slate-500 block font-mono">
                          Unidade: {selectedElement.binding.unit || 'N/A'}
                        </span>
                      </div>
                    </div>
                    <button
                      onClick={() => {
                        handleBindingChange('tagName', '');
                        showToast('Tag desvinculada');
                      }}
                      className="p-1 text-slate-400 hover:text-red-600 rounded transition-colors shrink-0 ml-2"
                      title="Remover vinculação de tag"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                ) : (
                  <div className="w-full text-center py-2">
                    <UploadCloud className="w-6 h-6 text-blue-500 mx-auto mb-1 animate-bounce" />
                    <span className="text-xs font-semibold text-slate-700 block">Arraste e solte uma Tag aqui</span>
                    <span className="text-[10px] text-slate-500 block">Solte da barra de Ativos para vincular</span>
                  </div>
                )}
              </div>
            </div>

            {currentTelemetry && (
              <div className="p-3 bg-white border border-blue-400 rounded shadow-sm">
                <span className="text-[10px] text-blue-600 uppercase font-bold">Valor Atual (Live InfluxDB)</span>
                <div className="flex items-baseline justify-between mt-1">
                  <span className="text-xl font-bold font-mono text-slate-900">
                    {currentTelemetry.value}
                  </span>
                  <span className="text-xs text-slate-600">{selectedElement.binding?.unit || ''}</span>
                </div>
              </div>
            )}

            {/* Navigation Link Section */}
            <div className="pt-3 border-t border-slate-300 space-y-2">
              <label className="font-semibold text-slate-700 flex items-center gap-1">
                <LinkIcon className="w-3.5 h-3.5 text-blue-600" />
                Add Navigation Link...
              </label>
              <input
                type="text"
                value={selectedElement.navigationUrl || ''}
                onChange={(e) => updateElement(selectedElement.id, { navigationUrl: e.target.value })}
                placeholder="/display/screen-102"
                className="w-full bg-white border border-slate-400 rounded px-2.5 py-1.5 text-xs text-slate-800 focus:outline-none focus:border-blue-600 font-mono"
              />
              <p className="text-[10px] text-slate-500">
                URL para onde o usuário será redirecionado ao clicar no Viewer Mode.
              </p>
            </div>
          </div>
        )}

        {activeInspectorTab === 'conditionals' && (
          <div className="space-y-4 text-xs">
            <div className="flex items-center justify-between">
              <span className="font-bold text-slate-800">Configure Multi-State Rules</span>
              <button
                onClick={addConditionalRule}
                className="flex items-center gap-1 text-[11px] bg-[#2563eb] hover:bg-[#1d4ed8] text-white font-semibold px-2 py-1 rounded shadow"
              >
                <Plus className="w-3 h-3" />
                Nova Regra
              </button>
            </div>

            <div className="space-y-3">
              {(selectedElement.conditionals || []).map((rule, idx) => (
                <div key={rule.id} className="p-3 bg-white border border-slate-300 rounded shadow-sm space-y-2">
                  <div className="flex items-center justify-between font-bold text-slate-700 border-b border-slate-200 pb-1">
                    <span>Regra Multi-State #{idx + 1}</span>
                    <button
                      onClick={() => removeConditionalRule(rule.id)}
                      className="text-slate-400 hover:text-red-600"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="text-[10px] text-slate-600">Operador</label>
                      <select
                        value={rule.operator}
                        onChange={(e) => updateConditionalRule(rule.id, { operator: e.target.value as any })}
                        className="w-full bg-slate-50 border border-slate-300 rounded px-1.5 py-1 text-xs"
                      >
                        <option value=">">&gt; (Maior)</option>
                        <option value=">=">&gt;= (Maior/Igual)</option>
                        <option value="<">&lt; (Menor)</option>
                        <option value="<=">&lt;= (Menor/Igual)</option>
                        <option value="==">== (Igual)</option>
                      </select>
                    </div>
                    <div>
                      <label className="text-[10px] text-slate-600">Valor Limiar</label>
                      <input
                        type="number"
                        value={Number(rule.targetValue)}
                        onChange={(e) => updateConditionalRule(rule.id, { targetValue: Number(e.target.value) })}
                        className="w-full bg-slate-50 border border-slate-300 rounded px-1.5 py-1 text-xs"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="text-[10px] text-slate-600">Ação Resultante</label>
                    <select
                      value={rule.action}
                      onChange={(e) => updateConditionalRule(rule.id, { action: e.target.value as any })}
                      className="w-full bg-slate-50 border border-slate-300 rounded px-1.5 py-1 text-xs"
                    >
                      <option value="change_color">Alterar Cor (Stroke/Fill)</option>
                      <option value="rotate">Ativar Rotação</option>
                      <option value="blink">Piscar Alerta</option>
                    </select>
                  </div>

                  {rule.action === 'change_color' && (
                    <div>
                      <label className="text-[10px] text-slate-600">Cor de Alerta</label>
                      <input
                        type="color"
                        value={rule.color || '#ef4444'}
                        onChange={(e) => updateConditionalRule(rule.id, { color: e.target.value })}
                        className="w-full h-7 bg-transparent rounded border border-slate-300 cursor-pointer"
                      />
                    </div>
                  )}
                </div>
              ))}

              {(!selectedElement.conditionals || selectedElement.conditionals.length === 0) && (
                <p className="text-xs text-slate-500 text-center py-4">Nenhuma regra Multi-State configurada.</p>
              )}
            </div>
          </div>
        )}
      </div>
    </aside>
  );
};
