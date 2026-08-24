'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useSCADAStore } from '@/lib/store/useSCADAStore';
import { SCADAElementType } from '@/types/scada';
import {
  Undo2,
  Redo2,
  Scissors,
  Copy,
  Clipboard,
  Trash2,
  MousePointer,
  Type,
  Save,
  Play,
  Grid,
  ChevronDown,
  Square,
  Circle as CircleIcon,
  Minus,
  Spline,
  Pentagon,
  ArrowLeft,
  CheckCircle2,
  Loader2,
} from 'lucide-react';

// Icones SVG de Controle
const IconOrdemTrigger = () => (
  <svg viewBox="0 0 16 16" className="w-4 h-4 fill-current text-slate-200">
    <rect x="2" y="5" width="8" height="8" fill="none" stroke="currentColor" strokeWidth="1.5" />
    <rect x="6" y="2" width="8" height="8" fill="none" stroke="currentColor" strokeWidth="1.5" />
  </svg>
);

const IconPosicaoTrigger = () => (
  <svg viewBox="0 0 16 16" className="w-4 h-4 fill-current text-slate-200">
    <rect x="3" y="3" width="10" height="10" fill="none" stroke="currentColor" strokeWidth="1.5" strokeDasharray="2 2" />
    <rect x="6" y="6" width="4" height="4" fill="currentColor" />
  </svg>
);

const IconTrazerFrente = () => (
  <svg viewBox="0 0 16 16" className="w-4 h-4 fill-slate-700 stroke-slate-700">
    <rect x="2" y="6" width="7" height="7" fill="#94a3b8" stroke="#64748b" strokeWidth="1" />
    <rect x="6" y="2" width="8" height="8" fill="#3b82f6" stroke="#1d4ed8" strokeWidth="1" />
  </svg>
);

const IconRecuarOrder = () => (
  <svg viewBox="0 0 16 16" className="w-4 h-4 fill-slate-700 stroke-slate-700">
    <rect x="6" y="2" width="7" height="7" fill="#94a3b8" stroke="#64748b" strokeWidth="1" />
    <rect x="2" y="6" width="8" height="8" fill="#3b82f6" stroke="#1d4ed8" strokeWidth="1" />
  </svg>
);

const IconEnviarFundo = () => (
  <svg viewBox="0 0 16 16" className="w-4 h-4">
    <rect x="6" y="2" width="8" height="8" fill="#3b82f6" stroke="#1d4ed8" strokeWidth="1" />
    <rect x="2" y="6" width="7" height="7" fill="#e2e8f0" stroke="#64748b" strokeWidth="1" />
  </svg>
);

const IconAlinharEsquerda = () => (
  <svg viewBox="0 0 16 16" className="w-4 h-4 fill-slate-700">
    <rect x="2" y="1" width="1.5" height="14" fill="#334155" />
    <rect x="3.5" y="3" width="9" height="3" rx="0.5" fill="#475569" />
    <rect x="3.5" y="8" width="6" height="3" rx="0.5" fill="#475569" />
  </svg>
);

const IconAlinharCentro = () => (
  <svg viewBox="0 0 16 16" className="w-4 h-4 fill-slate-700">
    <rect x="7.25" y="1" width="1.5" height="14" fill="#334155" />
    <rect x="2" y="3" width="12" height="3" rx="0.5" fill="#475569" />
    <rect x="4" y="8" width="8" height="3" rx="0.5" fill="#475569" />
  </svg>
);

const IconAlinharDireita = () => (
  <svg viewBox="0 0 16 16" className="w-4 h-4 fill-slate-700">
    <rect x="12.5" y="1" width="1.5" height="14" fill="#334155" />
    <rect x="3.5" y="3" width="9" height="3" rx="0.5" fill="#475569" />
    <rect x="6.5" y="8" width="6" height="3" rx="0.5" fill="#475569" />
  </svg>
);

const IconAlinharTopo = () => (
  <svg viewBox="0 0 16 16" className="w-4 h-4 fill-slate-700">
    <rect x="1" y="2" width="14" height="1.5" fill="#334155" />
    <rect x="3" y="3.5" width="3" height="9" rx="0.5" fill="#475569" />
    <rect x="8" y="3.5" width="3" height="6" rx="0.5" fill="#475569" />
  </svg>
);

const IconAlinharMeio = () => (
  <svg viewBox="0 0 16 16" className="w-4 h-4 fill-slate-700">
    <rect x="1" y="7.25" width="14" height="1.5" fill="#334155" />
    <rect x="3" y="2" width="3" height="12" rx="0.5" fill="#475569" />
    <rect x="8" y="4" width="3" height="8" rx="0.5" fill="#475569" />
  </svg>
);

const IconAlinharFundo = () => (
  <svg viewBox="0 0 16 16" className="w-4 h-4 fill-slate-700">
    <rect x="1" y="12.5" width="14" height="1.5" fill="#334155" />
    <rect x="3" y="3.5" width="3" height="9" rx="0.5" fill="#475569" />
    <rect x="8" y="6.5" width="3" height="6" rx="0.5" fill="#475569" />
  </svg>
);

const IconDistribuirHoriz = () => (
  <svg viewBox="0 0 16 16" className="w-4 h-4 fill-slate-700">
    <rect x="1" y="1" width="1.5" height="14" fill="#334155" />
    <rect x="13.5" y="1" width="1.5" height="14" fill="#334155" />
    <rect x="4" y="4" width="3" height="8" rx="0.5" fill="#475569" />
    <rect x="9" y="4" width="3" height="8" rx="0.5" fill="#475569" />
  </svg>
);

const IconDistribuirVert = () => (
  <svg viewBox="0 0 16 16" className="w-4 h-4 fill-slate-700">
    <rect x="1" y="1" width="14" height="1.5" fill="#334155" />
    <rect x="1" y="13.5" width="14" height="1.5" fill="#334155" />
    <rect x="4" y="4" width="8" height="3" rx="0.5" fill="#475569" />
    <rect x="4" y="9" width="8" height="3" rx="0.5" fill="#475569" />
  </svg>
);

export const EditorHeader: React.FC = () => {
  const {
    screenId,
    title,
    setTitle,
    elements,
    canvasConfig,
    setCanvasConfig,
    undo,
    redo,
    historyIndex,
    history,
    selectedElementIds,
    copyElement,
    cutElement,
    pasteElement,
    deleteElement,
    addElement,
    alignElements,
    distributeElements,
    bringToFront,
    bringForward,
    sendBackward,
    sendToBack,
  } = useSCADAStore();

  const [saving, setSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [shapesMenuOpen, setShapesMenuOpen] = useState(false);
  const [orderMenuOpen, setOrderMenuOpen] = useState(false);
  const [alignMenuOpen, setAlignMenuOpen] = useState(false);

  const handleSave = async () => {
    try {
      setSaving(true);
      const layoutData = {
        id: screenId,
        title: title || 'Tela Sem Título',
        elements,
        canvasConfig,
        updatedAt: new Date().toISOString(),
      };

      const res = await fetch('/api/screens', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(layoutData),
      });

      if (res.ok) {
        setSaveSuccess(true);
        setTimeout(() => setSaveSuccess(false), 2500);
      }
    } catch (e) {
      console.error('Error saving SCADA layout:', e);
    } finally {
      setSaving(false);
    }
  };

  const handleAddShape = (type: SCADAElementType) => {
    addElement(type);
    setShapesMenuOpen(false);
  };

  const hasSelection = selectedElementIds.length > 0;
  const hasMultiSelection = selectedElementIds.length >= 2;

  return (
    <header className="bg-[#1e2d42] border-b border-[#2d4263] select-none shadow-lg z-30 font-sans">
      {/* Top Display Label Bar */}
      <div className="px-4 py-1 flex items-center justify-between text-xs text-slate-300 border-b border-[#2b3c54] bg-[#162335]">
        <div className="flex items-center gap-2">
          <Link
            href="/screens"
            className="p-1 hover:bg-slate-700/50 rounded text-slate-400 hover:text-white transition-colors"
            title="Voltar para Telas"
          >
            <ArrowLeft className="w-4 h-4" />
          </Link>
          <span className="text-slate-400">Display:</span>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="bg-transparent font-medium italic text-slate-100 focus:outline-none focus:bg-[#1f2f47] border border-transparent focus:border-sky-500/50 px-1.5 py-0.5 rounded"
          />
        </div>

        <div className="flex items-center gap-3">
          <span className="text-[11px] font-mono text-slate-400">Supervisório Web Builder</span>
          <button
            onClick={handleSave}
            disabled={saving}
            className="flex items-center gap-1.5 bg-[#2563eb] hover:bg-[#1d4ed8] text-white px-2.5 py-1 rounded text-xs font-semibold shadow transition-all"
          >
            {saving ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : saveSuccess ? <CheckCircle2 className="w-3.5 h-3.5 text-emerald-300" /> : <Save className="w-3.5 h-3.5" />}
            Save
          </button>
        </div>
      </div>

      {/* PI Vision Main Toolbar Icons Row */}
      <div className="px-3 py-1.5 flex items-center gap-1 bg-[#1e2d42] text-slate-200">
        {/* Undo / Redo */}
        <button
          onClick={undo}
          disabled={historyIndex === 0}
          className="p-1.5 hover:bg-[#2b3e5a] disabled:opacity-30 rounded border border-transparent hover:border-[#3b5377] transition-all"
          title="Desfazer (Undo)"
        >
          <Undo2 className="w-4 h-4" />
        </button>
        <button
          onClick={redo}
          disabled={historyIndex >= history.length - 1}
          className="p-1.5 hover:bg-[#2b3e5a] disabled:opacity-30 rounded border border-transparent hover:border-[#3b5377] transition-all"
          title="Refazer (Redo)"
        >
          <Redo2 className="w-4 h-4" />
        </button>

        <div className="h-5 w-px bg-[#2d4263] mx-1" />

        {/* Clipboard Actions: Cut, Copy, Paste, Delete */}
        <button
          onClick={cutElement}
          disabled={!hasSelection}
          className="p-1.5 hover:bg-[#2b3e5a] disabled:opacity-30 rounded border border-transparent hover:border-[#3b5377] transition-all text-slate-300 hover:text-white"
          title="Recortar (Ctrl+X)"
        >
          <Scissors className="w-4 h-4" />
        </button>
        <button
          onClick={copyElement}
          disabled={!hasSelection}
          className="p-1.5 hover:bg-[#2b3e5a] disabled:opacity-30 rounded border border-transparent hover:border-[#3b5377] transition-all text-slate-300 hover:text-white"
          title="Copiar (Ctrl+C)"
        >
          <Copy className="w-4 h-4" />
        </button>
        <button
          onClick={pasteElement}
          className="p-1.5 hover:bg-[#2b3e5a] rounded border border-transparent hover:border-[#3b5377] transition-all text-slate-300 hover:text-white"
          title="Colar (Ctrl+V)"
        >
          <Clipboard className="w-4 h-4" />
        </button>
        <button
          onClick={() => deleteElement()}
          disabled={!hasSelection}
          className="p-1.5 hover:bg-[#2b3e5a] disabled:opacity-30 rounded border border-transparent hover:border-[#3b5377] transition-all text-slate-300 hover:text-red-400"
          title="Excluir (Delete)"
        >
          <Trash2 className="w-4 h-4" />
        </button>

        <div className="h-5 w-px bg-[#2d4263] mx-1" />

        {/* PI Vision Order Dropdown Menu (Ordem) */}
        <div className="relative">
          <div className="flex items-center bg-[#152233] border border-[#334b6e] rounded overflow-hidden">
            <button
              onClick={() => setOrderMenuOpen(!orderMenuOpen)}
              className="p-1.5 hover:bg-[#2b3e5a] text-slate-200 transition-colors flex items-center gap-1"
              title="Ordem (Z-Index)"
            >
              <IconOrdemTrigger />
              <ChevronDown className="w-3 h-3 text-slate-400" />
            </button>
          </div>

          {orderMenuOpen && (
            <div className="absolute top-full left-0 mt-1 w-52 bg-[#e2e8f0] text-slate-800 border border-slate-400 rounded shadow-xl py-1 z-50 text-xs font-sans">
              <div className="px-3 py-1 text-[10px] font-bold text-slate-500 uppercase tracking-wider border-b border-slate-300 bg-[#cbd5e1]">
                Ordem
              </div>
              <button
                onClick={() => { bringToFront(); setOrderMenuOpen(false); }}
                disabled={!hasSelection}
                className="w-full text-left px-3 py-1.5 hover:bg-[#2563eb] hover:text-white disabled:opacity-40 flex items-center gap-2"
              >
                <IconTrazerFrente /> Trazer para frente
              </button>
              <button
                onClick={() => { bringForward(); setOrderMenuOpen(false); }}
                disabled={!hasSelection}
                className="w-full text-left px-3 py-1.5 hover:bg-[#2563eb] hover:text-white disabled:opacity-40 flex items-center gap-2"
              >
                <IconRecuarOrder /> Avançar
              </button>
              <button
                onClick={() => { sendBackward(); setOrderMenuOpen(false); }}
                disabled={!hasSelection}
                className="w-full text-left px-3 py-1.5 hover:bg-[#2563eb] hover:text-white disabled:opacity-40 flex items-center gap-2"
              >
                <IconRecuarOrder /> Recuar
              </button>
              <button
                onClick={() => { sendToBack(); setOrderMenuOpen(false); }}
                disabled={!hasSelection}
                className="w-full text-left px-3 py-1.5 hover:bg-[#2563eb] hover:text-white disabled:opacity-40 flex items-center gap-2"
              >
                <IconEnviarFundo /> Enviar para o fundo
              </button>
            </div>
          )}
        </div>

        {/* PI Vision Position & Alignment Dropdown Menu (Posição) */}
        <div className="relative">
          <div className="flex items-center bg-[#152233] border border-[#334b6e] rounded overflow-hidden">
            <button
              onClick={() => setAlignMenuOpen(!alignMenuOpen)}
              className="p-1.5 hover:bg-[#2b3e5a] text-slate-200 transition-colors flex items-center gap-1"
              title="Posição & Alinhamento"
            >
              <IconPosicaoTrigger />
              <ChevronDown className="w-3 h-3 text-slate-400" />
            </button>
          </div>

          {alignMenuOpen && (
            <div className="absolute top-full left-0 mt-1 w-56 bg-[#e2e8f0] text-slate-800 border border-slate-400 rounded shadow-xl py-1 z-50 text-xs font-sans">
              <div className="px-3 py-1 text-[10px] font-bold text-slate-500 uppercase tracking-wider border-b border-slate-300 bg-[#cbd5e1]">
                Posição
              </div>
              <button
                onClick={() => { alignElements('left'); setAlignMenuOpen(false); }}
                disabled={!hasMultiSelection}
                className="w-full text-left px-3 py-1.5 hover:bg-[#2563eb] hover:text-white disabled:opacity-40 flex items-center gap-2.5"
              >
                <IconAlinharEsquerda /> Alinhar à esquerda
              </button>
              <button
                onClick={() => { alignElements('center'); setAlignMenuOpen(false); }}
                disabled={!hasMultiSelection}
                className="w-full text-left px-3 py-1.5 hover:bg-[#2563eb] hover:text-white disabled:opacity-40 flex items-center gap-2.5"
              >
                <IconAlinharCentro /> Alinhar ao centro
              </button>
              <button
                onClick={() => { alignElements('right'); setAlignMenuOpen(false); }}
                disabled={!hasMultiSelection}
                className="w-full text-left px-3 py-1.5 hover:bg-[#2563eb] hover:text-white disabled:opacity-40 flex items-center gap-2.5"
              >
                <IconAlinharDireita /> Alinhar à direita
              </button>

              <div className="my-1 border-t border-slate-300" />

              <button
                onClick={() => { alignElements('top'); setAlignMenuOpen(false); }}
                disabled={!hasMultiSelection}
                className="w-full text-left px-3 py-1.5 hover:bg-[#2563eb] hover:text-white disabled:opacity-40 flex items-center gap-2.5"
              >
                <IconAlinharTopo /> Alinhar parte superior
              </button>
              <button
                onClick={() => { alignElements('middle'); setAlignMenuOpen(false); }}
                disabled={!hasMultiSelection}
                className="w-full text-left px-3 py-1.5 hover:bg-[#2563eb] hover:text-white disabled:opacity-40 flex items-center gap-2.5"
              >
                <IconAlinharMeio /> Alinhar ao meio
              </button>
              <button
                onClick={() => { alignElements('bottom'); setAlignMenuOpen(false); }}
                disabled={!hasMultiSelection}
                className="w-full text-left px-3 py-1.5 hover:bg-[#2563eb] hover:text-white disabled:opacity-40 flex items-center gap-2.5"
              >
                <IconAlinharFundo /> Alinhar parte inferior
              </button>

              <div className="my-1 border-t border-slate-300" />

              <button
                onClick={() => { distributeElements('horizontal'); setAlignMenuOpen(false); }}
                disabled={selectedElementIds.length < 3}
                className="w-full text-left px-3 py-1.5 hover:bg-[#2563eb] hover:text-white disabled:opacity-40 flex items-center gap-2.5"
              >
                <IconDistribuirHoriz /> Distribuir horizontalmente
              </button>
              <button
                onClick={() => { distributeElements('vertical'); setAlignMenuOpen(false); }}
                disabled={selectedElementIds.length < 3}
                className="w-full text-left px-3 py-1.5 hover:bg-[#2563eb] hover:text-white disabled:opacity-40 flex items-center gap-2.5"
              >
                <IconDistribuirVert /> Distribuir verticalmente
              </button>
            </div>
          )}
        </div>

        <div className="h-5 w-px bg-[#2d4263] mx-1" />



        <div className="h-5 w-px bg-[#2d4263] mx-1" />

        {/* Pointer / Selection */}
        <button
          className="p-1.5 bg-[#2563eb]/40 border border-[#3b82f6] rounded text-sky-200"
          title="Modo Seleção"
        >
          <MousePointer className="w-4 h-4" />
        </button>

        {/* Shapes Dropdown (Estilo PI Vision) */}
        <div className="relative">
          <div className="flex items-center bg-[#152233] border border-[#334b6e] rounded overflow-hidden">
            <button
              onClick={() => handleAddShape('line')}
              className="p-1.5 hover:bg-[#2b3e5a] text-slate-200 transition-colors flex items-center gap-1"
              title="Adicionar Linha Reta"
            >
              <Minus className="w-4 h-4" />
            </button>
            <button
              onClick={() => setShapesMenuOpen(!shapesMenuOpen)}
              className="p-1.5 hover:bg-[#2b3e5a] text-slate-400 hover:text-white border-l border-[#334b6e]"
              title="Formas Geométricas"
            >
              <ChevronDown className="w-3 h-3" />
            </button>
          </div>

          {shapesMenuOpen && (
            <div className="absolute top-full left-0 mt-1 w-44 bg-[#e2e8f0] text-slate-800 border border-slate-400 rounded shadow-xl py-1 z-50 text-xs font-sans">
              <button
                onClick={() => handleAddShape('rectangle')}
                className="w-full text-left px-3 py-1.5 hover:bg-[#2563eb] hover:text-white flex items-center gap-2"
              >
                <Square className="w-4 h-4" /> Retângulo
              </button>
              <button
                onClick={() => handleAddShape('circle')}
                className="w-full text-left px-3 py-1.5 hover:bg-[#2563eb] hover:text-white flex items-center gap-2"
              >
                <CircleIcon className="w-4 h-4" /> Círculo / Elipse
              </button>
              <button
                onClick={() => handleAddShape('line')}
                className="w-full text-left px-3 py-1.5 hover:bg-[#2563eb] hover:text-white flex items-center gap-2"
              >
                <Minus className="w-4 h-4" /> Linha Reta
              </button>
              <button
                onClick={() => handleAddShape('arc')}
                className="w-full text-left px-3 py-1.5 hover:bg-[#2563eb] hover:text-white flex items-center gap-2"
              >
                <Spline className="w-4 h-4" /> Arco / Linha Curva
              </button>
              <button
                onClick={() => handleAddShape('polygon')}
                className="w-full text-left px-3 py-1.5 hover:bg-[#2563eb] hover:text-white flex items-center gap-2"
              >
                <Pentagon className="w-4 h-4" /> Polígono (P&ID)
              </button>
            </div>
          )}
        </div>

        {/* Static Text Tool */}
        <button
          onClick={() => addElement('static_text')}
          className="p-1.5 hover:bg-[#2b3e5a] bg-sky-500/10 border border-sky-500/30 rounded transition-all text-sky-200 hover:text-white"
          title="Adicionar Texto Estático Livre (Rótulo PI Vision)"
        >
          <Type className="w-4 h-4" />
        </button>

        <div className="flex-1" />

        {/* Viewer Mode Preview Button */}
        <Link
          href={`/display/${screenId}`}
          target="_blank"
          className="flex items-center gap-1.5 bg-emerald-600 hover:bg-emerald-500 text-white font-medium text-xs px-3 py-1.5 rounded transition-all shadow"
        >
          <Play className="w-3.5 h-3.5 fill-current" />
          Viewer Mode
        </Link>
      </div>
    </header>
  );
};
