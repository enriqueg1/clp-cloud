import { create } from 'zustand';
import {
  SCADAElement,
  CanvasConfig,
  SCADAScreenLayout,
  TelemetryPoint,
  TagDefinition,
  SCADAElementType,
  DataBinding,
  ConditionalRule,
  ShapePartConfig,
  PartMultistateRule,
} from '@/types/scada';
import { SymbolItem } from '@/lib/scada/symbol-library';

interface SCADAStoreState {
  screenId: string;
  title: string;
  description: string;
  elements: SCADAElement[];
  canvasConfig: CanvasConfig;
  selectedElementIds: string[];
  clipboard: SCADAElement | null;
  multiStateClipboard: { binding?: DataBinding; conditionals?: ConditionalRule[] } | null;
  activeInspectorTab: 'transform' | 'binding' | 'conditionals';
  activeDragWidgetType: SCADAElementType;
  setActiveDragWidgetType: (type: SCADAElementType) => void;
  
  // Realtime Telemetry
  telemetryData: Record<string, TelemetryPoint>;
  tags: TagDefinition[];
  isPolling: boolean;
  
  // Undo / Redo
  history: SCADAElement[][];
  historyIndex: number;

  // Actions
  setScreenLayout: (layout: SCADAScreenLayout) => void;
  setTitle: (title: string) => void;
  setCanvasConfig: (config: Partial<CanvasConfig>) => void;
  selectElement: (id: string | null) => void;
  selectElements: (ids: string[]) => void;
  selectAllElements: () => void;
  setActiveInspectorTab: (tab: 'transform' | 'binding' | 'conditionals') => void;
  groupSelectedElements: () => void;
  ungroupSelectedElement: () => void;
  
  addElement: (type: SCADAElementType) => void;
  addMultipleElements: (newElements: SCADAElement[]) => void;
  addImageSymbol: (symbol: SymbolItem) => void;
  updateElement: (id: string, updates: Partial<SCADAElement>) => void;
  deleteElement: (id?: string) => void;
  reorderZIndex: (id: string, direction: 'up' | 'down') => void;

  // Alignment & Order Actions (PI Vision Style)
  alignElements: (alignment: 'left' | 'center' | 'right' | 'top' | 'middle' | 'bottom') => void;
  distributeElements: (direction: 'horizontal' | 'vertical') => void;
  bringToFront: () => void;
  bringForward: () => void;
  sendBackward: () => void;
  sendToBack: () => void;
  nudgeElements: (dx: number, dy: number) => void;
  
  // Clipboard Operations (PI Vision Style)
  copyElement: () => void;
  cutElement: () => void;
  pasteElement: () => void;
  
  // Multi-State Copy / Paste Operations
  copyMultiState: (id?: string) => void;
  pasteMultiState: (targetIds?: string[]) => void;

  undo: () => void;
  redo: () => void;

  setTelemetryData: (data: Record<string, TelemetryPoint>) => void;
  setTags: (tags: TagDefinition[]) => void;
  startTelemetryPolling: () => () => void;
}

const defaultCanvasConfig: CanvasConfig = {
  width: 1500,
  height: 1000,
  backgroundColor: '#090d16',
  gridSize: 20,
  snapToGrid: true,
  showGrid: true,
  showGuide: true,
  guideSpacing: 50,
  zoom: 1,
};

export const useSCADAStore = create<SCADAStoreState>((set, get) => ({
  screenId: 'new-screen',
  title: 'Nova Tela',
  description: '',
  elements: [],
  canvasConfig: defaultCanvasConfig,
  selectedElementIds: [],
  clipboard: null,
  multiStateClipboard: null,
  activeInspectorTab: 'transform',
  activeDragWidgetType: 'trend_chart',
  setActiveDragWidgetType: (type) => set({ activeDragWidgetType: type }),
  
  telemetryData: {},
  tags: [],
  isPolling: false,

  history: [[]],
  historyIndex: 0,

  setScreenLayout: (layout) => {
    set({
      screenId: layout.id,
      title: layout.title,
      description: layout.description || '',
      elements: layout.elements,
      canvasConfig: { ...defaultCanvasConfig, ...layout.canvasConfig },
      selectedElementIds: [],
      history: [layout.elements],
      historyIndex: 0,
    });
  },

  setTitle: (title) => set({ title }),

  setCanvasConfig: (config) =>
    set((state) => ({
      canvasConfig: { ...state.canvasConfig, ...config },
    })),

  selectElement: (id) => set({ selectedElementIds: id ? [id] : [] }),
  selectElements: (ids) => set({ selectedElementIds: ids }),
  selectAllElements: () => set((state) => ({ selectedElementIds: state.elements.map((e) => e.id) })),
  
  setActiveInspectorTab: (tab) => set({ activeInspectorTab: tab }),

  addMultipleElements: (newElements) => {
    const { elements, history, historyIndex } = get();
    if (!newElements || newElements.length === 0) return;

    const nextElements = [...elements, ...newElements];
    const newHistory = history.slice(0, historyIndex + 1);
    const newIds = newElements.map((e) => e.id);

    set({
      elements: nextElements,
      selectedElementIds: newIds,
      history: [...newHistory, nextElements],
      historyIndex: newHistory.length,
    });
  },

  addImageSymbol: (symbol: SymbolItem & { subType?: string; parts?: Record<string, any> }) => {
    const { elements, history, historyIndex } = get();
    const id = `symbol-${Date.now().toString().slice(-5)}`;

    const newElement: SCADAElement = {
      id,
      type: 'image_symbol',
      name: symbol.name,
      symbolId: symbol.id,
      symbolCategory: symbol.category,
      subType: symbol.subType,
      svgPath: symbol.svgPath,
      viewBox: symbol.viewBox,
      parts: symbol.parts ? JSON.parse(JSON.stringify(symbol.parts)) : undefined,
      x: 150 + (elements.length * 20) % 200,
      y: 150 + (elements.length * 20) % 200,
      width: symbol.defaultWidth || 80,
      height: symbol.defaultHeight || 80,
      rotation: 0,
      zIndex: elements.length,
      fill: 'transparent',
      stroke: '#ffffff',
      strokeWidth: 2,
      opacity: 1,
      binding: {},
      conditionals: [],
    };

    const nextElements = [...elements, newElement];
    const newHistory = history.slice(0, historyIndex + 1);

    set({
      elements: nextElements,
      selectedElementIds: [id],
      history: [...newHistory, nextElements],
      historyIndex: newHistory.length,
    });
  },

  addElement: (type) => {
    const { elements, history, historyIndex } = get();
    const id = `${type}-${Date.now().toString().slice(-5)}`;
    
    let defaultProps: Partial<SCADAElement> = {
      fill: type === 'line' || type === 'arc' ? 'transparent' : '#0284c7',
      stroke: '#ffffff',
      strokeWidth: 2,
      opacity: 1,
      width: 120,
      height: type === 'line' ? 2 : 120,
      dashStyle: 'solid',
      lineEnds: 'none',
    };

    if (type === 'arc') {
      defaultProps = {
        width: 120,
        height: 120,
        fill: 'transparent',
        stroke: '#ffffff',
        strokeWidth: 3,
        dashStyle: 'solid',
      };
    } else if (type === 'static_text') {
      defaultProps = {
        width: 260,
        height: 45,
        fill: 'transparent',
        stroke: 'transparent',
        strokeWidth: 0,
        fontSize: 22,
        textColor: '#f8fafc',
        text: 'NOVO RÓTULO ESTÁTICO',
      };
    } else if (type === 'vertical_gauge') {
      defaultProps = {
        width: 80,
        height: 240,
        fill: '#0f172a',
        liquidColor: '#38bdf8',
        stroke: '#334155',
        strokeWidth: 2,
        binding: { tagName: 'TANK_101_LEVEL', minRange: 0, maxRange: 100, unit: '%' },
      };
    } else if (type === 'horizontal_gauge') {
      defaultProps = {
        width: 240,
        height: 60,
        fill: '#0f172a',
        liquidColor: '#3b82f6',
        stroke: '#334155',
        strokeWidth: 2,
        binding: { tagName: 'MOTOR_01_CURRENT', minRange: 0, maxRange: 150, unit: 'A' },
      };
    } else if (type === 'radial_gauge') {
      defaultProps = {
        width: 180,
        height: 180,
        fill: '#0f172a',
        liquidColor: '#38bdf8',
        stroke: '#334155',
        strokeWidth: 2,
        binding: { tagName: 'MOTOR_01_SPEED', minRange: 0, maxRange: 3600, unit: 'RPM' },
      };
    } else if (type === 'bar_chart') {
      defaultProps = {
        width: 450,
        height: 280,
        fill: '#0f172a',
        stroke: '#334155',
        strokeWidth: 2,
        binding: { tagName: 'MOTOR_01_CURRENT', unit: 'A' },
      };
    } else if (type === 'line') {
      defaultProps = {
        width: 180,
        height: 40,
        fill: 'transparent',
        stroke: '#ffffff',
        strokeWidth: 3,
        points: [0, 0, 180, 0],
        dashStyle: 'solid',
        lineEnds: 'none',
      };
    } else if (type === 'tank') {
      defaultProps = {
        width: 140,
        height: 240,
        fill: '#1e293b',
        liquidColor: '#3b82f6',
        stroke: '#475569',
        strokeWidth: 3,
        binding: { tagName: 'TANK_101_LEVEL', minRange: 0, maxRange: 100, unit: '%' },
      };
    } else if (type === 'motor') {
      defaultProps = {
        width: 140,
        height: 140,
        fill: '#334155',
        stroke: '#64748b',
        strokeWidth: 3,
        binding: { tagName: 'MOTOR_01_SPEED', unit: 'RPM' },
        conditionals: [
          { id: `c-${Date.now()}`, field: 'value', operator: '>', targetValue: 10, action: 'rotate', speedMultiplier: 1 },
        ],
      };
    } else if (type === 'status_light') {
      defaultProps = {
        width: 40,
        height: 40,
        fill: '#22c55e',
        stroke: '#166534',
        strokeWidth: 2,
        binding: { tagName: 'MOTOR_01_STATUS' },
        conditionals: [
          { id: `c-${Date.now()}`, field: 'value', operator: '==', targetValue: 1, action: 'change_color', color: '#22c55e' },
          { id: `c-${Date.now() + 1}`, field: 'value', operator: '==', targetValue: 0, action: 'change_color', color: '#ef4444' },
        ],
      };
    } else if (type === 'pipe') {
      defaultProps = {
        width: 240,
        height: 20,
        fill: '#334155',
        stroke: '#0284c7',
        strokeWidth: 2,
        orientation: 'horizontal',
      };
    } else if (type === 'dynamic_text') {
      defaultProps = {
        width: 160,
        height: 40,
        fill: '#0f172a',
        stroke: '#334155',
        strokeWidth: 1,
        fontSize: 18,
        textColor: '#38bdf8',
        text: 'Valor: {val}',
        binding: { tagName: 'MOTOR_01_SPEED', format: '{val} RPM' },
      };
    } else if (type === 'trend_chart') {
      defaultProps = {
        width: 500,
        height: 300,
        fill: '#0f172a',
        stroke: '#334155',
        strokeWidth: 2,
        binding: { tagName: 'REACTOR_TEMP', unit: '°C' },
        pens: [
          {
            id: 'pen-1',
            tagName: 'REACTOR_TEMP',
            label: 'REACTOR_TEMP',
            color: '#ec4899',
            thickness: 2,
            style: 'solid',
            marker: 'none',
          },
          {
            id: 'pen-2',
            tagName: 'MOTOR_01_SPEED',
            label: 'MOTOR_01_SPEED',
            color: '#eab308',
            thickness: 2,
            style: 'solid',
            marker: 'none',
          },
        ],
      };
    } else if (type === 'polygon') {
      defaultProps = {
        width: 140,
        height: 140,
        fill: '#f7f2ea',
        stroke: '#222222',
        strokeWidth: 2.5,
        svgPath: 'M 25 45 L 60 25 L 90 25 L 115 70 L 115 115 L 25 115 Z',
        viewBox: '0 0 140 140',
      };
    }

    const newElement: SCADAElement = {
      id,
      type,
      name: `${type.toUpperCase()} ${elements.length + 1}`,
      x: 150 + (elements.length * 20) % 200,
      y: 150 + (elements.length * 20) % 200,
      width: defaultProps.width || 100,
      height: defaultProps.height || 100,
      rotation: 0,
      zIndex: elements.length,
      fill: defaultProps.fill || '#0284c7',
      stroke: defaultProps.stroke || '#ffffff',
      strokeWidth: defaultProps.strokeWidth || 2,
      opacity: defaultProps.opacity || 1,
      ...defaultProps,
    };

    const nextElements = [...elements, newElement];
    const newHistory = history.slice(0, historyIndex + 1);

    set({
      elements: nextElements,
      selectedElementIds: [id],
      history: [...newHistory, nextElements],
      historyIndex: newHistory.length,
    });
  },

  updateElement: (id, updates) => {
    const { elements, history, historyIndex } = get();
    const nextElements = elements.map((el) => (el.id === id ? { ...el, ...updates } : el));
    
    // Check snap to grid
    const snap = get().canvasConfig.snapToGrid;
    const gSize = get().canvasConfig.gridSize;

    if (snap && (updates.x !== undefined || updates.y !== undefined)) {
      const el = nextElements.find((e) => e.id === id);
      if (el) {
        if (updates.x !== undefined) el.x = Math.round(el.x / gSize) * gSize;
        if (updates.y !== undefined) el.y = Math.round(el.y / gSize) * gSize;
      }
    }

    const newHistory = history.slice(0, historyIndex + 1);

    set({
      elements: nextElements,
      history: [...newHistory, nextElements],
      historyIndex: newHistory.length,
    });
  },

  deleteElement: (id) => {
    const { elements, history, historyIndex, selectedElementIds } = get();
    const targetIds = id ? [id] : selectedElementIds;
    if (targetIds.length === 0) return;

    const nextElements = elements.filter((el) => !targetIds.includes(el.id));
    const newHistory = history.slice(0, historyIndex + 1);

    set({
      elements: nextElements,
      selectedElementIds: [],
      history: [...newHistory, nextElements],
      historyIndex: newHistory.length,
    });
  },

  reorderZIndex: (id, direction) => {
    const { elements } = get();
    const idx = elements.findIndex((e) => e.id === id);
    if (idx === -1) return;

    const nextElements = [...elements];
    const targetIdx = direction === 'up' ? idx + 1 : idx - 1;
    if (targetIdx < 0 || targetIdx >= elements.length) return;

    const temp = nextElements[idx];
    nextElements[idx] = nextElements[targetIdx];
    nextElements[targetIdx] = temp;

    nextElements.forEach((el, i) => {
      el.zIndex = i;
    });

    set({ elements: nextElements });
  },

  // Alignment & Order Actions (PI Vision Style)
  alignElements: (alignment) => {
    const { elements, selectedElementIds, history, historyIndex } = get();
    if (selectedElementIds.length < 2) return;

    const selectedEls = elements.filter((e) => selectedElementIds.includes(e.id));
    if (selectedEls.length < 2) return;

    let targetVal = 0;
    if (alignment === 'left') targetVal = Math.min(...selectedEls.map((e) => e.x));
    else if (alignment === 'right') targetVal = Math.max(...selectedEls.map((e) => e.x + e.width));
    else if (alignment === 'center') {
      const minX = Math.min(...selectedEls.map((e) => e.x));
      const maxX = Math.max(...selectedEls.map((e) => e.x + e.width));
      targetVal = (minX + maxX) / 2;
    } else if (alignment === 'top') targetVal = Math.min(...selectedEls.map((e) => e.y));
    else if (alignment === 'bottom') targetVal = Math.max(...selectedEls.map((e) => e.y + e.height));
    else if (alignment === 'middle') {
      const minY = Math.min(...selectedEls.map((e) => e.y));
      const maxY = Math.max(...selectedEls.map((e) => e.y + e.height));
      targetVal = (minY + maxY) / 2;
    }

    const nextElements = elements.map((el) => {
      if (!selectedElementIds.includes(el.id)) return el;
      if (alignment === 'left') return { ...el, x: targetVal };
      if (alignment === 'right') return { ...el, x: targetVal - el.width };
      if (alignment === 'center') return { ...el, x: targetVal - el.width / 2 };
      if (alignment === 'top') return { ...el, y: targetVal };
      if (alignment === 'bottom') return { ...el, y: targetVal - el.height };
      if (alignment === 'middle') return { ...el, y: targetVal - el.height / 2 };
      return el;
    });

    const newHistory = history.slice(0, historyIndex + 1);
    set({ elements: nextElements, history: [...newHistory, nextElements], historyIndex: newHistory.length });
  },

  distributeElements: (direction) => {
    const { elements, selectedElementIds, history, historyIndex } = get();
    if (selectedElementIds.length < 3) return;

    const selectedEls = elements.filter((e) => selectedElementIds.includes(e.id));
    const nextElements = [...elements];

    if (direction === 'horizontal') {
      selectedEls.sort((a, b) => a.x - b.x);
      const minX = selectedEls[0].x;
      const maxX = selectedEls[selectedEls.length - 1].x;
      const step = (maxX - minX) / (selectedEls.length - 1);

      selectedEls.forEach((el, idx) => {
        const target = nextElements.find((e) => e.id === el.id);
        if (target) target.x = Math.round(minX + idx * step);
      });
    } else {
      selectedEls.sort((a, b) => a.y - b.y);
      const minY = selectedEls[0].y;
      const maxY = selectedEls[selectedEls.length - 1].y;
      const step = (maxY - minY) / (selectedEls.length - 1);

      selectedEls.forEach((el, idx) => {
        const target = nextElements.find((e) => e.id === el.id);
        if (target) target.y = Math.round(minY + idx * step);
      });
    }

    const newHistory = history.slice(0, historyIndex + 1);
    set({ elements: nextElements, history: [...newHistory, nextElements], historyIndex: newHistory.length });
  },

  bringToFront: () => {
    const { elements, selectedElementIds } = get();
    if (selectedElementIds.length === 0) return;
    const selectedSet = new Set(selectedElementIds);
    const unselected = elements.filter((e) => !selectedSet.has(e.id));
    const selected = elements.filter((e) => selectedSet.has(e.id));
    const next = [...unselected, ...selected];
    next.forEach((el, i) => (el.zIndex = i));
    set({ elements: next });
  },

  bringForward: () => {
    const { elements, selectedElementIds, reorderZIndex } = get();
    if (selectedElementIds.length === 1) {
      reorderZIndex(selectedElementIds[0], 'up');
    }
  },

  sendBackward: () => {
    const { elements, selectedElementIds, reorderZIndex } = get();
    if (selectedElementIds.length === 1) {
      reorderZIndex(selectedElementIds[0], 'down');
    }
  },

  sendToBack: () => {
    const { elements, selectedElementIds } = get();
    if (selectedElementIds.length === 0) return;
    const selectedSet = new Set(selectedElementIds);
    const selected = elements.filter((e) => selectedSet.has(e.id));
    const unselected = elements.filter((e) => !selectedSet.has(e.id));
    const next = [...selected, ...unselected];
    next.forEach((el, i) => (el.zIndex = i));
    set({ elements: next });
  },

  nudgeElements: (dx, dy) => {
    const { elements, selectedElementIds, history, historyIndex } = get();
    if (selectedElementIds.length === 0) return;

    const nextElements = elements.map((el) => {
      if (!selectedElementIds.includes(el.id)) return el;
      return {
        ...el,
        x: el.x + dx,
        y: el.y + dy,
      };
    });

    const newHistory = history.slice(0, historyIndex + 1);
    set({ elements: nextElements, history: [...newHistory, nextElements], historyIndex: newHistory.length });
  },

  // Clipboard Operations
  copyElement: () => {
    const { elements, selectedElementIds } = get();
    if (selectedElementIds.length === 0) return;
    const el = elements.find((e) => e.id === selectedElementIds[0]);
    if (el) {
      set({ clipboard: JSON.parse(JSON.stringify(el)) });
    }
  },

  cutElement: () => {
    const { copyElement, deleteElement, selectedElementIds } = get();
    if (selectedElementIds.length > 0) {
      copyElement();
      deleteElement();
    }
  },

  pasteElement: () => {
    const { clipboard, elements, history, historyIndex } = get();
    if (!clipboard) return;

    const pastedId = `${clipboard.type}-${Date.now().toString().slice(-5)}`;
    const pastedElement: SCADAElement = {
      ...JSON.parse(JSON.stringify(clipboard)),
      id: pastedId,
      name: `${clipboard.name} (Cópia)`,
      x: clipboard.x + 20,
      y: clipboard.y + 20,
      zIndex: elements.length,
    };

    const nextElements = [...elements, pastedElement];
    const newHistory = history.slice(0, historyIndex + 1);

    set({
      elements: nextElements,
      selectedElementIds: [pastedId],
      clipboard: pastedElement,
      history: [...newHistory, nextElements],
      historyIndex: newHistory.length,
    });
  },

  // Multi-State Copy / Paste Operations
  copyMultiState: (id) => {
    const { elements, selectedElementIds } = get();
    const targetId = id || (selectedElementIds.length > 0 ? selectedElementIds[0] : null);
    if (!targetId) return;

    const el = elements.find((e) => e.id === targetId);
    if (el) {
      set({
        multiStateClipboard: {
          binding: el.binding ? JSON.parse(JSON.stringify(el.binding)) : undefined,
          conditionals: el.conditionals ? JSON.parse(JSON.stringify(el.conditionals)) : [],
        },
      });
    }
  },

  pasteMultiState: (targetIds) => {
    const { multiStateClipboard, elements, selectedElementIds, history, historyIndex } = get();
    if (!multiStateClipboard) return;

    const idsToApply = targetIds && targetIds.length > 0 ? targetIds : selectedElementIds;
    if (idsToApply.length === 0) return;

    const nextElements = elements.map((el) => {
      if (!idsToApply.includes(el.id)) return el;

      // Deep clone conditionals with unique IDs so each rule functions independently
      const clonedConditionals = (multiStateClipboard.conditionals || []).map((r, i) => ({
        ...JSON.parse(JSON.stringify(r)),
        id: `rule-pasted-${Date.now()}-${i}`,
      }));

      return {
        ...el,
        binding: multiStateClipboard.binding ? JSON.parse(JSON.stringify(multiStateClipboard.binding)) : {},
        conditionals: clonedConditionals,
      };
    });

    const newHistory = history.slice(0, historyIndex + 1);

    set({
      elements: nextElements,
      history: [...newHistory, nextElements],
      historyIndex: newHistory.length,
    });
  },

  undo: () => {
    const { history, historyIndex } = get();
    if (historyIndex > 0) {
      const prevIdx = historyIndex - 1;
      set({
        elements: history[prevIdx],
        historyIndex: prevIdx,
      });
    }
  },

  redo: () => {
    const { history, historyIndex } = get();
    if (historyIndex < history.length - 1) {
      const nextIdx = historyIndex + 1;
      set({
        elements: history[nextIdx],
        historyIndex: nextIdx,
      });
    }
  },

  groupSelectedElements: () => {
    const { elements, selectedElementIds, history, historyIndex } = get();
    if (selectedElementIds.length < 2) return;

    const selectedEls = elements.filter((e) => selectedElementIds.includes(e.id));
    if (selectedEls.length < 2) return;

    let minX = Infinity;
    let minY = Infinity;
    let maxX = -Infinity;
    let maxY = -Infinity;

    selectedEls.forEach((el) => {
      minX = Math.min(minX, el.x);
      minY = Math.min(minY, el.y);
      maxX = Math.max(maxX, el.x + el.width);
      maxY = Math.max(maxY, el.y + el.height);
    });

    const groupW = Math.max(20, maxX - minX);
    const groupH = Math.max(20, maxY - minY);

    const groupId = `group-${Date.now().toString().slice(-5)}`;
    const groupedElement: SCADAElement = {
      id: groupId,
      type: 'custom_svg',
      subType: 'grouped_svg',
      name: `Grupo (${selectedEls.length} objetos)`,
      x: minX,
      y: minY,
      width: groupW,
      height: groupH,
      rotation: 0,
      zIndex: elements.length,
      fill: 'transparent',
      stroke: 'transparent',
      strokeWidth: 0,
      opacity: 1,
      viewBox: `0 0 ${groupW} ${groupH}`,
      groupedChildren: JSON.parse(JSON.stringify(selectedEls)),
      binding: {},
      conditionals: [],
    };

    const remainingEls = elements.filter((e) => !selectedElementIds.includes(e.id));
    const nextElements = [...remainingEls, groupedElement];
    const newHistory = history.slice(0, historyIndex + 1);

    set({
      elements: nextElements,
      selectedElementIds: [groupId],
      activeInspectorTab: 'transform',
      history: [...newHistory, nextElements],
      historyIndex: newHistory.length,
    });
  },

  ungroupSelectedElement: () => {
    const { elements, selectedElementIds, history, historyIndex } = get();
    if (selectedElementIds.length !== 1) return;

    const targetId = selectedElementIds[0];
    const targetEl = elements.find((e) => e.id === targetId);
    if (!targetEl) return;

    let childrenToRestore: SCADAElement[] = [];

    if (targetEl.groupedChildren && targetEl.groupedChildren.length > 0) {
      let initialMinX = Infinity;
      let initialMinY = Infinity;
      targetEl.groupedChildren.forEach((child) => {
        initialMinX = Math.min(initialMinX, child.x);
        initialMinY = Math.min(initialMinY, child.y);
      });

      const deltaX = targetEl.x - (initialMinX === Infinity ? targetEl.x : initialMinX);
      const deltaY = targetEl.y - (initialMinY === Infinity ? targetEl.y : initialMinY);

      childrenToRestore = targetEl.groupedChildren.map((child, idx) => ({
        ...child,
        id: `restored-${child.id.replace(/[^a-zA-Z0-9_]/g, '_')}-${Date.now().toString().slice(-4)}`,
        x: Math.round(child.x + deltaX),
        y: Math.round(child.y + deltaY),
        zIndex: elements.length + idx,
      }));
    } else if (targetEl.parts && Object.keys(targetEl.parts).length > 0) {
      const partEntries = Object.values(targetEl.parts);
      childrenToRestore = partEntries.map((part, idx) => ({
        id: `restored-${part.partId}-${Date.now().toString().slice(-4)}`,
        type: 'custom_svg',
        name: part.label || `Objeto ${idx + 1}`,
        x: targetEl.x,
        y: targetEl.y,
        width: Math.round(targetEl.width),
        height: Math.round(targetEl.height),
        rotation: targetEl.rotation || 0,
        zIndex: elements.length + idx,
        fill: part.fillColor || part.defaultFill || '#0284c7',
        stroke: part.strokeColor || part.defaultStroke || '#ffffff',
        strokeWidth: 2,
        opacity: targetEl.opacity || 1,
        svgPath: part.svgPath,
        viewBox: targetEl.viewBox,
        binding: part.tagName ? { tagName: part.tagName } : {},
        conditionals: [],
      }));
    } else {
      return;
    }

    const restoredIds = childrenToRestore.map((e) => e.id);
    const remainingEls = elements.filter((e) => e.id !== targetId);
    const nextElements = [...remainingEls, ...childrenToRestore];
    const newHistory = history.slice(0, historyIndex + 1);

    set({
      elements: nextElements,
      selectedElementIds: restoredIds,
      activeInspectorTab: 'transform',
      history: [...newHistory, nextElements],
      historyIndex: newHistory.length,
    });
  },

  setTelemetryData: (data) =>
    set((state) => ({
      telemetryData: { ...state.telemetryData, ...data },
    })),

  setTags: (tags) => set({ tags }),

  startTelemetryPolling: () => {
    let intervalId: NodeJS.Timeout;

    const fetchTagsAndTelemetry = async () => {
      try {
        const tagsRes = await fetch('/api/tags');
        const tagsData: TagDefinition[] = await tagsRes.json();
        get().setTags(tagsData);

        const activeTags = get()
          .elements.map((el) => el.binding?.tagName)
          .filter(Boolean) as string[];

        const allTagsToQuery = Array.from(new Set([...tagsData.map((t) => t.tag_name), ...activeTags]));

        if (allTagsToQuery.length > 0) {
          const telemetryRes = await fetch(`/api/telemetry/last-points?tags=${allTagsToQuery.join(',')}`);
          const telemetryJson = await telemetryRes.json();
          get().setTelemetryData(telemetryJson);
        }
      } catch (e) {
        console.error('Polling error:', e);
      }
    };

    fetchTagsAndTelemetry();
    intervalId = setInterval(fetchTagsAndTelemetry, 1500);

    return () => clearInterval(intervalId);
  },
}));
