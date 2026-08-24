'use client';

import React, { useEffect, useRef, useState } from 'react';
import { useSCADAStore } from '@/lib/store/useSCADAStore';
import {
  Scissors,
  Copy,
  Clipboard,
  Trash2,
  Sliders,
  Database,
  ChevronsUp,
  ChevronsDown,
  ArrowUp,
  ArrowDown,
  Link as LinkIcon,
  AlignCenter,
  Sparkles,
  CheckCircle2,
  Layers,
  FolderPlus,
  FolderMinus,
} from 'lucide-react';

interface ContextMenuProps {
  x: number;
  y: number;
  elementId: string;
  onClose: () => void;
}

export const ContextMenu: React.FC<ContextMenuProps> = ({ x, y, elementId, onClose }) => {
  const {
    elements,
    selectedElementIds,
    copyElement,
    cutElement,
    pasteElement,
    deleteElement,
    bringToFront,
    bringForward,
    sendBackward,
    sendToBack,
    setActiveInspectorTab,
    alignElements,
    copyMultiState,
    pasteMultiState,
    multiStateClipboard,
  } = useSCADAStore();

  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        onClose();
      }
    };
    window.addEventListener('mousedown', handleClickOutside);
    return () => window.removeEventListener('mousedown', handleClickOutside);
  }, [onClose]);

  const el = elements.find((e) => e.id === elementId);
  const hasMultiState = el && (el.binding?.tagName || (el.conditionals && el.conditionals.length > 0));

  const handleCopyMultiState = () => {
    copyMultiState(elementId);
    setToastMsg('Multi-State copiado!');
    setTimeout(() => {
      onClose();
    }, 600);
  };

  const handlePasteMultiState = () => {
    pasteMultiState([elementId]);
    setToastMsg('Multi-State aplicado!');
    setTimeout(() => {
      onClose();
    }, 600);
  };

  return (
    <div
      ref={menuRef}
      className="fixed z-50 w-60 bg-[#e2e8f0] text-slate-800 border border-slate-400 rounded-md shadow-2xl py-1.5 text-xs font-sans select-none animate-in fade-in zoom-in-95 duration-100"
      style={{ left: `${x}px`, top: `${y}px` }}
    >
      {/* Toast Feedback */}
      {toastMsg && (
        <div className="mx-2 mb-1.5 px-2.5 py-1 bg-emerald-600 text-white rounded text-[11px] font-bold flex items-center gap-1.5 shadow">
          <CheckCircle2 className="w-3.5 h-3.5" /> {toastMsg}
        </div>
      )}

      {/* Format Header */}
      <div className="px-3 py-1 font-bold text-slate-900 border-b border-slate-300 bg-[#cbd5e1] truncate flex items-center justify-between">
        <span className="truncate">{el?.name || 'Objeto Selecionado'}</span>
        {hasMultiState && <span className="text-[9px] bg-purple-200 text-purple-800 px-1 py-0.5 rounded font-bold shrink-0">Multi-State</span>}
      </div>

      {/* Formatting & Multi-State Inspectors */}
      <button
        onClick={() => {
          setActiveInspectorTab('transform');
          onClose();
        }}
        className="w-full text-left px-3 py-1.5 hover:bg-[#2563eb] hover:text-white flex items-center gap-2"
      >
        <Sliders className="w-3.5 h-3.5 text-sky-600" />
        Format Line / Shape...
      </button>

      <button
        onClick={() => {
          setActiveInspectorTab('binding');
          onClose();
        }}
        className="w-full text-left px-3 py-1.5 hover:bg-[#2563eb] hover:text-white flex items-center gap-2"
      >
        <Database className="w-3.5 h-3.5 text-[#2563eb]" />
        Configure Multi-State...
      </button>

      <div className="my-1 border-t border-slate-300" />

      {/* Multi-State Copy / Paste Special Actions */}
      <button
        onClick={handleCopyMultiState}
        className="w-full text-left px-3 py-1.5 hover:bg-purple-600 hover:text-white text-purple-900 font-medium flex items-center justify-between bg-purple-50 hover:bg-purple-600 transition-colors"
      >
        <span className="flex items-center gap-2">
          <Sparkles className="w-3.5 h-3.5 text-purple-600 group-hover:text-white" />
          Copiar Multi-State
        </span>
      </button>

      <button
        onClick={handlePasteMultiState}
        disabled={!multiStateClipboard}
        className="w-full text-left px-3 py-1.5 hover:bg-purple-600 hover:text-white text-purple-900 font-medium disabled:opacity-40 flex items-center justify-between bg-purple-50 hover:bg-purple-600 transition-colors"
      >
        <span className="flex items-center gap-2">
          <Sparkles className="w-3.5 h-3.5 text-purple-600 group-hover:text-white" />
          Colar Multi-State
        </span>
      </button>

      <div className="my-1 border-t border-slate-300" />

      {/* Clipboard Operations */}
      <button
        onClick={() => {
          cutElement();
          onClose();
        }}
        className="w-full text-left px-3 py-1.5 hover:bg-[#2563eb] hover:text-white flex items-center justify-between"
      >
        <span className="flex items-center gap-2">
          <Scissors className="w-3.5 h-3.5" /> Recortar
        </span>
        <span className="text-[10px] opacity-60 font-mono">Ctrl+X</span>
      </button>

      <button
        onClick={() => {
          copyElement();
          onClose();
        }}
        className="w-full text-left px-3 py-1.5 hover:bg-[#2563eb] hover:text-white flex items-center justify-between"
      >
        <span className="flex items-center gap-2">
          <Copy className="w-3.5 h-3.5" /> Copiar Objeto
        </span>
        <span className="text-[10px] opacity-60 font-mono">Ctrl+C</span>
      </button>

      <button
        onClick={() => {
          pasteElement();
          onClose();
        }}
        className="w-full text-left px-3 py-1.5 hover:bg-[#2563eb] hover:text-white flex items-center justify-between"
      >
        <span className="flex items-center gap-2">
          <Clipboard className="w-3.5 h-3.5" /> Colar Objeto
        </span>
        <span className="text-[10px] opacity-60 font-mono">Ctrl+V</span>
      </button>

      <button
        onClick={() => {
          deleteElement(elementId);
          onClose();
        }}
        className="w-full text-left px-3 py-1.5 hover:bg-red-600 hover:text-white text-red-700 flex items-center justify-between"
      >
        <span className="flex items-center gap-2">
          <Trash2 className="w-3.5 h-3.5" /> Excluir
        </span>
        <span className="text-[10px] opacity-60 font-mono">Del</span>
      </button>

      {/* Group & Ungroup Operations */}
      <div className="my-1 border-t border-slate-300" />
      {selectedElementIds.length >= 2 && (
        <button
          onClick={() => {
            useSCADAStore.getState().groupSelectedElements();
            onClose();
          }}
          className="w-full text-left px-3 py-1.5 bg-sky-50 hover:bg-sky-600 hover:text-white text-sky-900 font-bold flex items-center justify-between transition-colors"
        >
          <span className="flex items-center gap-2">
            <FolderPlus className="w-3.5 h-3.5 text-sky-600 group-hover:text-white" />
            Agrupar Elementos
          </span>
          <span className="text-[10px] opacity-70 font-mono">Ctrl+G</span>
        </button>
      )}

      {(el?.subType === 'grouped_svg' || (el?.groupedChildren && el.groupedChildren.length > 0) || (el?.parts && Object.keys(el.parts).length > 0)) && (
        <button
          onClick={() => {
            useSCADAStore.getState().ungroupSelectedElement();
            onClose();
          }}
          className="w-full text-left px-3 py-1.5 bg-amber-50 hover:bg-amber-600 hover:text-white text-amber-900 font-bold flex items-center justify-between transition-colors"
        >
          <span className="flex items-center gap-2">
            <FolderMinus className="w-3.5 h-3.5 text-amber-600 group-hover:text-white" />
            Desagrupar Objeto
          </span>
          <span className="text-[10px] opacity-70 font-mono">Ctrl+Shift+G</span>
        </button>
      )}

      {/* Alignment options when multi-selected */}
      {selectedElementIds.length >= 2 && (
        <>
          <button
            onClick={() => {
              alignElements('center');
              onClose();
            }}
            className="w-full text-left px-3 py-1.5 hover:bg-[#2563eb] hover:text-white flex items-center gap-2"
          >
            <AlignCenter className="w-3.5 h-3.5" /> Alinhar ao Centro
          </button>
        </>
      )}

      <div className="my-1 border-t border-slate-300" />

      {/* Z-Index Order Controls */}
      <button
        onClick={() => {
          bringToFront();
          onClose();
        }}
        className="w-full text-left px-3 py-1.5 hover:bg-[#2563eb] hover:text-white flex items-center gap-2"
      >
        <ChevronsUp className="w-3.5 h-3.5 text-sky-600" /> Trazer para Frente
      </button>

      <button
        onClick={() => {
          bringForward();
          onClose();
        }}
        className="w-full text-left px-3 py-1.5 hover:bg-[#2563eb] hover:text-white flex items-center gap-2"
      >
        <ArrowUp className="w-3.5 h-3.5 text-sky-600" /> Avançar
      </button>

      <button
        onClick={() => {
          sendBackward();
          onClose();
        }}
        className="w-full text-left px-3 py-1.5 hover:bg-[#2563eb] hover:text-white flex items-center gap-2"
      >
        <ArrowDown className="w-3.5 h-3.5 text-sky-600" /> Recuar
      </button>

      <button
        onClick={() => {
          sendToBack();
          onClose();
        }}
        className="w-full text-left px-3 py-1.5 hover:bg-[#2563eb] hover:text-white flex items-center gap-2"
      >
        <ChevronsDown className="w-3.5 h-3.5 text-sky-600" /> Enviar para o Fundo
      </button>
    </div>
  );
};
