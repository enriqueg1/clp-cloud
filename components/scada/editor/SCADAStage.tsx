'use client';

import React, { useState, useEffect, useRef } from 'react';
import { Stage, Layer, Transformer, Group, Line, Rect } from 'react-konva';
import Konva from 'konva';
import { useSCADAStore } from '@/lib/store/useSCADAStore';
import { SCADAElementRenderer } from '../shapes/SCADAElementRenderer';
import { TrendChartWidget } from '../shapes/TrendChartWidget';
import { BarChartWidget } from '../shapes/BarChartWidget';
import { ContextMenu } from './ContextMenu';
import { GridSettingsPanel } from './GridSettingsPanel';
import { Grid } from 'lucide-react';
import { extractClipboardContent, parseSvgToNativeElements } from '@/lib/scada/svg-parser';
import { SCADAElement } from '@/types/scada';

// Custom PI Vision Exact SVG Icons matching the user's screenshot (Image 2)
const IconZoomPlus = () => (
  <svg viewBox="0 0 16 16" className="w-4 h-4 fill-current">
    <path d="M7 2h2v5h5v2H9v5H7V9H2V7h5V2z" />
  </svg>
);

const IconZoomMinus = () => (
  <svg viewBox="0 0 16 16" className="w-4 h-4 fill-current">
    <path d="M2 7h12v2H2V7z" />
  </svg>
);

const IconFitAll = () => (
  <svg className="w-[30px] h-[30px] fill-white" viewBox="0 0 18 18">
    <g>
      <path d="M13,6C13,6,13,6,13,6v6c0,0,0,0,0,0H5c0,0,0,0,0,0V6c0,0,0,0,0,0H13 M13,5H5C4.4,5,4,5.4,4,6v6c0,0.6,0.4,1,1,1h8c0.6,0,1-0.4,1-1V6C14,5.4,13.6,5,13,5L13,5z M0,12l3-3L0,6V12z M18,6l-3,3l3,3V6z M12,17l-3-3l-3,3H12z M6,1l3,3l3-3H6z" />
    </g>
  </svg>
);

interface SCADAStageProps {
  readOnly?: boolean;
}

export const SCADAStage: React.FC<SCADAStageProps> = ({ readOnly = false }) => {
  const [mounted, setMounted] = useState(false);
  const {
    elements,
    canvasConfig,
    setCanvasConfig,
    selectedElementIds,
    selectElement,
    selectElements,
    selectAllElements,
    updateElement,
    copyElement,
    cutElement,
    pasteElement,
    deleteElement,
    nudgeElements,
    telemetryData,
  } = useSCADAStore();

  const [contextMenu, setContextMenu] = useState<{ x: number; y: number; elementId: string } | null>(null);
  const [showGridPanel, setShowGridPanel] = useState(false);
  
  // Selection Rect (Rubberband Drag Selection)
  const [isSelecting, setIsSelecting] = useState(false);
  const [selectionBox, setSelectionBox] = useState<{ x1: number; y1: number; x2: number; y2: number } | null>(null);

  const containerRef = useRef<HTMLDivElement>(null);
  const trRef = useRef<Konva.Transformer>(null);
  const nodeRefs = useRef<Map<string, Konva.Group>>(new Map());

  useEffect(() => {
    setMounted(true);
  }, []);

  // Global Clipboard Paste Listener (PowerPoint SVGs, Images, HTML, Raw text & Store clipboard)
  useEffect(() => {
    if (readOnly) return;

    const handlePasteEvent = async (e: ClipboardEvent) => {
      const activeEl = document.activeElement;
      if (activeEl && ['INPUT', 'TEXTAREA', 'SELECT'].includes(activeEl.tagName)) {
        return;
      }

      // Check external clipboard (PowerPoint icons, images, SVGs)
      if (e.clipboardData) {
        // 1. Direct SVG markup extraction for Native SVG Decomposition (SVG Explode)
        let svgMarkup = '';
        const htmlData = e.clipboardData.getData('text/html');
        if (htmlData) {
          const svgMatch = htmlData.match(/<svg[\s\S]*?<\/svg>/i);
          if (svgMatch) svgMarkup = svgMatch[0];
        }

        if (!svgMarkup) {
          const directSvg = e.clipboardData.getData('image/svg+xml');
          if (directSvg && directSvg.includes('<svg')) svgMarkup = directSvg;
        }

        if (!svgMarkup) {
          const textData = e.clipboardData.getData('text/plain');
          if (textData && textData.trim().startsWith('<svg') && textData.includes('</svg>')) {
            svgMarkup = textData.trim();
          }
        }

        if (svgMarkup) {
          e.preventDefault();
          e.stopPropagation();

          const centerPos = { x: 200, y: 150 };
          const nativeElements = parseSvgToNativeElements(svgMarkup, centerPos);

          if (nativeElements.length > 0) {
            useSCADAStore.getState().addMultipleElements(nativeElements);
            return;
          }
        }

        // 2. Fallback to image blobs or vector extract
        const imported = await extractClipboardContent(e);
        if (imported) {
          e.preventDefault();
          e.stopPropagation();

          if (imported.type === 'vector' && imported.svgPath) {
            const centerPos = { x: 200, y: 150 };
            const fallbackMarkup = `<svg viewBox="${imported.viewBox || '0 0 100 100'}"><path d="${imported.svgPath}" fill="${imported.defaultFill || '#0284c7'}" stroke="${imported.defaultStroke || '#ffffff'}"/></svg>`;
            const nativeElements = parseSvgToNativeElements(fallbackMarkup, centerPos);
            if (nativeElements.length > 0) {
              useSCADAStore.getState().addMultipleElements(nativeElements);
              return;
            }
          }

          const currentEls = useSCADAStore.getState().elements;
          const id = `custom-svg-${Date.now().toString().slice(-5)}`;

          const newElement: SCADAElement = {
            id,
            type: 'custom_svg',
            name: imported.name,
            svgPath: imported.svgPath,
            imageSrc: imported.imageSrc,
            viewBox: imported.viewBox,
            x: 180 + (currentEls.length * 20) % 200,
            y: 180 + (currentEls.length * 20) % 200,
            width: imported.width,
            height: imported.height,
            rotation: 0,
            zIndex: currentEls.length,
            fill: imported.defaultFill || '#0284c7',
            stroke: imported.defaultStroke || '#ffffff',
            strokeWidth: 2,
            opacity: 1,
            binding: {},
            conditionals: [],
          };

          useSCADAStore.setState((state) => ({
            elements: [...state.elements, newElement],
            selectedElementIds: [id],
            history: [...state.history, [...state.elements, newElement]],
            historyIndex: state.history.length,
          }));
          return;
        }
      }

      // Fallback: If no external clipboard item, paste internal SCADA store clipboard item
      const clipboardStoreItem = useSCADAStore.getState().clipboard;
      if (clipboardStoreItem) {
        e.preventDefault();
        useSCADAStore.getState().pasteElement();
      }
    };

    window.addEventListener('paste', handlePasteEvent);
    return () => window.removeEventListener('paste', handlePasteEvent);
  }, [readOnly]);

  // Keyboard Shortcuts (Ctrl+A, Ctrl+C, Ctrl+X, Delete, Arrow Keys Nudging)
  useEffect(() => {
    if (readOnly) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (['INPUT', 'TEXTAREA', 'SELECT'].includes((e.target as HTMLElement).tagName)) {
        return;
      }

      if ((e.ctrlKey || e.metaKey) && e.shiftKey && (e.key === 'g' || e.key === 'G')) {
        e.preventDefault();
        useSCADAStore.getState().ungroupSelectedElement();
      } else if ((e.ctrlKey || e.metaKey) && (e.key === 'g' || e.key === 'G')) {
        e.preventDefault();
        useSCADAStore.getState().groupSelectedElements();
      } else if ((e.ctrlKey || e.metaKey) && e.key === 'a') {
        e.preventDefault();
        selectAllElements();
      } else if ((e.ctrlKey || e.metaKey) && e.key === 'c') {
        e.preventDefault();
        copyElement();
      } else if ((e.ctrlKey || e.metaKey) && e.key === 'x') {
        e.preventDefault();
        cutElement();
      } else if (e.key === 'Delete' || e.key === 'Backspace') {
        if (selectedElementIds.length > 0) {
          e.preventDefault();
          deleteElement();
        }
      } else if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.key)) {
        if (selectedElementIds.length > 0) {
          e.preventDefault();
          const step = e.shiftKey ? 5 : 1;
          let dx = 0;
          let dy = 0;

          if (e.key === 'ArrowUp') dy = -step;
          if (e.key === 'ArrowDown') dy = step;
          if (e.key === 'ArrowLeft') dx = -step;
          if (e.key === 'ArrowRight') dx = step;

          nudgeElements(dx, dy);
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [selectedElementIds, selectAllElements, copyElement, cutElement, pasteElement, deleteElement, nudgeElements, readOnly]);

  // Update Transformer nodes for Multi-Selection
  useEffect(() => {
    if (readOnly) return;
    if (trRef.current) {
      const selectedNodes: Konva.Group[] = [];
      selectedElementIds.forEach((id) => {
        const node = nodeRefs.current.get(id);
        if (node) selectedNodes.push(node);
      });

      trRef.current.nodes(selectedNodes);
      trRef.current.getLayer()?.batchDraw();
    }
  }, [selectedElementIds, elements, readOnly]);

  const zoom = canvasConfig.zoom || 1;

  const handleZoomIn = () => {
    const next = Math.min(3.0, Math.round((zoom + 0.1) * 10) / 10);
    setCanvasConfig({ zoom: next });
  };

  const handleZoomOut = () => {
    const next = Math.max(0.25, Math.round((zoom - 0.1) * 10) / 10);
    setCanvasConfig({ zoom: next });
  };

  const handleFitAll = () => {
    if (!containerRef.current) return;
    const { clientWidth, clientHeight } = containerRef.current;
    const padding = 32;
    const viewportWidth = clientWidth - padding;
    const viewportHeight = clientHeight - padding;
    if (viewportWidth <= 0 || viewportHeight <= 0) return;

    const baseW = 1500;
    const baseH = 1000;

    let contentW = baseW;
    let contentH = baseH;

    if (elements.length > 0) {
      const maxRight = Math.max(...elements.map((el) => el.x + el.width));
      const maxBottom = Math.max(...elements.map((el) => el.y + el.height));
      contentW = Math.max(baseW, maxRight + 20);
      contentH = Math.max(baseH, maxBottom + 20);
    }

    const scaleX = viewportWidth / contentW;
    const scaleY = viewportHeight / contentH;
    const fitScale = Math.min(scaleX, scaleY);
    const clampedZoom = Math.min(Math.max(Number(fitScale.toFixed(2)), 0.25), 3.0);

    setCanvasConfig({ zoom: clampedZoom });
  };

  // Auto-fit in Read-Only Viewer Mode if initial load or window resize
  useEffect(() => {
    if (readOnly && mounted) {
      const timer = setTimeout(() => {
        handleFitAll();
      }, 150);
      return () => clearTimeout(timer);
    }
  }, [readOnly, mounted, elements.length]);

  if (!mounted) {
    return (
      <div className="w-full h-full flex items-center justify-center bg-slate-950 text-slate-400 font-mono text-sm">
        Carregando...
      </div>
    );
  }

  const baseWidth = canvasConfig.width || 1500;
  const baseHeight = canvasConfig.height || 1000;

  let stageWidth = baseWidth;
  let stageHeight = baseHeight;

  if (elements.length > 0) {
    const maxRight = Math.max(...elements.map((el) => el.x + el.width));
    const maxBottom = Math.max(...elements.map((el) => el.y + el.height));
    stageWidth = Math.max(baseWidth, maxRight + 100);
    stageHeight = Math.max(baseHeight, maxBottom + 100);
  }

  // Generate CSS background grid & guide lines dynamically (GPU accelerated)
  const getCanvasBackground = () => {
    const { showGrid, gridSize, showGuide, guideSpacing, backgroundColor } = canvasConfig;
    const gSize = gridSize || 20;
    const gSpacing = guideSpacing || 50;

    const bgImages: string[] = [];
    const bgSizes: string[] = [];

    // Guide Lines (Cyan subtle lines)
    if (!readOnly && showGuide) {
      bgImages.push(
        'linear-gradient(to right, rgba(56, 189, 248, 0.35) 1px, transparent 1px)',
        'linear-gradient(to bottom, rgba(56, 189, 248, 0.35) 1px, transparent 1px)'
      );
      bgSizes.push(`${gSpacing}px ${gSpacing}px`, `${gSpacing}px ${gSpacing}px`);
    }

    // Grid Lines (Fine dark slate lines)
    if (!readOnly && showGrid) {
      bgImages.push(
        'linear-gradient(to right, rgba(255, 255, 255, 0.08) 1px, transparent 1px)',
        'linear-gradient(to bottom, rgba(255, 255, 255, 0.08) 1px, transparent 1px)'
      );
      bgSizes.push(`${gSize}px ${gSize}px`, `${gSize}px ${gSize}px`);
    }

    return {
      backgroundColor: backgroundColor || '#090d16',
      backgroundImage: bgImages.length > 0 ? bgImages.join(', ') : 'none',
      backgroundSize: bgSizes.length > 0 ? bgSizes.join(', ') : 'auto',
    };
  };

  // Rubberband Box coordinates
  const selX = selectionBox ? Math.min(selectionBox.x1, selectionBox.x2) : 0;
  const selY = selectionBox ? Math.min(selectionBox.y1, selectionBox.y2) : 0;
  const selW = selectionBox ? Math.abs(selectionBox.x2 - selectionBox.x1) : 0;
  const selH = selectionBox ? Math.abs(selectionBox.y2 - selectionBox.y1) : 0;

  const handleCanvasDrop = (e: React.DragEvent) => {
    e.preventDefault();
    if (readOnly) return;

    const dataStr = e.dataTransfer.getData('application/json');
    let tagName = e.dataTransfer.getData('text/plain');
    let unit = '';

    if (dataStr) {
      try {
        const parsed = JSON.parse(dataStr);
        if (parsed.type === 'symbol' && parsed.symbol) {
          const sym = parsed.symbol;
          if (!containerRef.current) return;
          const rect = containerRef.current.getBoundingClientRect();
          const scrollLeft = containerRef.current.scrollLeft || 0;
          const scrollTop = containerRef.current.scrollTop || 0;

          const dropX = Math.round((e.clientX - rect.left + scrollLeft) / zoom);
          const dropY = Math.round((e.clientY - rect.top + scrollTop) / zoom);

          const symWidth = sym.defaultWidth || 80;
          const symHeight = sym.defaultHeight || 80;

          const id = `symbol-${Date.now().toString().slice(-5)}`;
          const newElement = {
            id,
            type: 'image_symbol' as const,
            name: sym.name,
            symbolCategory: sym.category,
            symbolId: sym.id,
            svgPath: sym.svgPath,
            viewBox: sym.viewBox,
            x: Math.max(0, Math.round(dropX - symWidth / 2)),
            y: Math.max(0, Math.round(dropY - symHeight / 2)),
            width: symWidth,
            height: symHeight,
            rotation: 0,
            zIndex: elements.length,
            fill: 'transparent',
            stroke: '#ffffff',
            strokeWidth: 2,
            opacity: 1,
            binding: {},
            conditionals: [],
          };

          useSCADAStore.setState((state) => ({
            elements: [...state.elements, newElement],
            selectedElementIds: [id],
            history: [...state.history, [...state.elements, newElement]],
            historyIndex: state.history.length,
          }));
          return;
        }
        tagName = parsed.tag_name || tagName;
        unit = parsed.unit || '';
      } catch {}
    }

    if (!tagName) return;

    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const scrollLeft = containerRef.current.scrollLeft || 0;
    const scrollTop = containerRef.current.scrollTop || 0;

    const dropX = Math.round((e.clientX - rect.left + scrollLeft) / zoom);
    const dropY = Math.round((e.clientY - rect.top + scrollTop) / zoom);

    // Check if dropped onto an existing element
    const targetElement = [...elements].reverse().find(
      (el) =>
        dropX >= el.x &&
        dropX <= el.x + el.width &&
        dropY >= el.y &&
        dropY <= el.y + el.height
    );

    if (targetElement) {
      if (targetElement.type === 'trend_chart') {
        const colors = ['#ec4899', '#eab308', '#38bdf8', '#22c55e', '#a855f7', '#f97316'];
        const existingPens = targetElement.pens || [];
        const newPenColor = colors[existingPens.length % colors.length];

        const newPen = {
          id: `pen-${Date.now()}`,
          tagName,
          label: tagName,
          color: newPenColor,
          thickness: 2,
          style: 'solid' as const,
          marker: 'none' as const,
          unit,
        };

        updateElement(targetElement.id, {
          pens: [...existingPens, newPen],
        });
        selectElement(targetElement.id);
      } else {
        updateElement(targetElement.id, {
          binding: {
            ...targetElement.binding,
            tagName,
            unit,
          },
        });
        selectElement(targetElement.id);
      }
    } else {
      const activeWidgetType = useSCADAStore.getState().activeDragWidgetType || 'trend_chart';
      const newId = `${activeWidgetType}-${Date.now().toString().slice(-5)}`;

      let elementProps: any = {
        id: newId,
        type: activeWidgetType,
        name: `${activeWidgetType.toUpperCase()} ${tagName}`,
        x: Math.max(10, dropX - 100),
        y: Math.max(10, dropY - 50),
        width: 160,
        height: 40,
        rotation: 0,
        zIndex: elements.length,
        fill: '#0f172a',
        stroke: '#334155',
        strokeWidth: 2,
        opacity: 1,
        binding: { tagName, unit },
      };

      if (activeWidgetType === 'trend_chart') {
        elementProps = {
          ...elementProps,
          width: 500,
          height: 300,
          x: Math.max(10, dropX - 250),
          y: Math.max(10, dropY - 150),
          pens: [
            {
              id: `pen-${Date.now()}`,
              tagName,
              label: tagName,
              color: '#ec4899',
              thickness: 2,
              style: 'solid',
              marker: 'none',
              unit,
            },
          ],
        };
      } else if (activeWidgetType === 'radial_gauge') {
        elementProps = {
          ...elementProps,
          width: 180,
          height: 180,
          x: Math.max(10, dropX - 90),
          y: Math.max(10, dropY - 90),
          liquidColor: '#38bdf8',
          binding: { tagName, minRange: 0, maxRange: 100, unit },
        };
      } else if (activeWidgetType === 'vertical_gauge') {
        elementProps = {
          ...elementProps,
          width: 80,
          height: 240,
          x: Math.max(10, dropX - 40),
          y: Math.max(10, dropY - 120),
          liquidColor: '#38bdf8',
          binding: { tagName, minRange: 0, maxRange: 100, unit },
        };
      } else if (activeWidgetType === 'horizontal_gauge') {
        elementProps = {
          ...elementProps,
          width: 240,
          height: 60,
          x: Math.max(10, dropX - 120),
          y: Math.max(10, dropY - 30),
          liquidColor: '#3b82f6',
          binding: { tagName, minRange: 0, maxRange: 100, unit },
        };
      } else if (activeWidgetType === 'bar_chart') {
        elementProps = {
          ...elementProps,
          width: 450,
          height: 280,
          x: Math.max(10, dropX - 225),
          y: Math.max(10, dropY - 140),
          binding: { tagName, unit },
        };
      } else if (activeWidgetType === 'dynamic_text') {
        elementProps = {
          ...elementProps,
          width: 180,
          height: 40,
          fontSize: 18,
          textColor: '#38bdf8',
          text: `${tagName}: {val}`,
          binding: { tagName, unit, format: '{val} ' + unit },
        };
      } else if (activeWidgetType === 'status_light') {
        elementProps = {
          ...elementProps,
          width: 40,
          height: 40,
          fill: '#22c55e',
          stroke: '#166534',
          binding: { tagName },
          conditionals: [
            { id: `c-${Date.now()}`, field: 'value', operator: '==', targetValue: 1, action: 'change_color', color: '#22c55e' },
            { id: `c-${Date.now() + 1}`, field: 'value', operator: '==', targetValue: 0, action: 'change_color', color: '#ef4444' },
          ],
        };
      }

      const nextElements = [...elements, elementProps];

      useSCADAStore.setState({
        elements: nextElements,
        selectedElementIds: [newId],
      });
    }
  };

  return (
    <div
      ref={containerRef}
      className="w-full h-full relative overflow-auto flex items-center justify-center bg-slate-950 p-4 select-none"
    >
      {/* Outer Scaled Sizer Container */}
      <div
        style={{
          width: `${stageWidth * zoom}px`,
          height: `${stageHeight * zoom}px`,
          position: 'relative',
          flexShrink: 0,
        }}
      >
        {/* Inner Stage Canvas (CSS scaled with smooth transition) */}
        <div
          className="shadow-2xl transition-transform duration-300 ease-out"
          style={{
            width: `${stageWidth}px`,
            height: `${stageHeight}px`,
            transform: `scale(${zoom})`,
            transformOrigin: 'top left',
            position: 'absolute',
            top: 0,
            left: 0,
            ...getCanvasBackground(),
          }}
          onDragOver={(e) => e.preventDefault()}
          onDrop={handleCanvasDrop}
          onClick={(e) => {
            if (e.target === e.currentTarget) {
              selectElement(null);
              setContextMenu(null);
            }
          }}
          onContextMenu={(e) => {
            e.preventDefault();
          }}
        >
          {/* Konva Stage */}
          <Stage
            width={stageWidth}
            height={stageHeight}
            onMouseDown={(e) => {
              if (readOnly) return;
              if (e.target === e.target.getStage()) {
                const pos = e.target.getStage()?.getPointerPosition();
                if (pos) {
                  setIsSelecting(true);
                  setSelectionBox({ x1: pos.x, y1: pos.y, x2: pos.x, y2: pos.y });
                }
                if (!e.evt.shiftKey) {
                  selectElement(null);
                }
                setContextMenu(null);
              }
            }}
            onMouseMove={(e) => {
              if (!isSelecting || !selectionBox) return;
              const pos = e.target.getStage()?.getPointerPosition();
              if (pos) {
                setSelectionBox({ ...selectionBox, x2: pos.x, y2: pos.y });
              }
            }}
            onMouseUp={() => {
              if (!isSelecting || !selectionBox) return;
              setIsSelecting(false);

              // Find intersecting elements
              const xMin = Math.min(selectionBox.x1, selectionBox.x2);
              const xMax = Math.max(selectionBox.x1, selectionBox.x2);
              const yMin = Math.min(selectionBox.y1, selectionBox.y2);
              const yMax = Math.max(selectionBox.y1, selectionBox.y2);

              if (Math.abs(xMax - xMin) > 5 || Math.abs(yMax - yMin) > 5) {
                const selectedIds = elements
                  .filter((el) => {
                    const elRight = el.x + el.width;
                    const elBottom = el.y + el.height;
                    return el.x < xMax && elRight > xMin && el.y < yMax && elBottom > yMin;
                  })
                  .map((e) => e.id);

                selectElements(selectedIds);
              }
              setSelectionBox(null);
            }}
          >
            <Layer>
              {/* Render Elements */}
              {elements
                .slice()
                .sort((a, b) => a.zIndex - b.zIndex)
                .map((el) => {
                  if (el.type === 'trend_chart' || el.type === 'bar_chart') return null;
                  const isSelected = selectedElementIds.includes(el.id);
                  const isFlipH = el.flip === 'horizontal' || el.flip === 'both';
                  const isFlipV = el.flip === 'vertical' || el.flip === 'both';

                  const centerX = el.x + el.width / 2;
                  const centerY = el.y + el.height / 2;

                  return (
                    <Group
                      key={el.id}
                      id={el.id}
                      x={centerX}
                      y={centerY}
                      offsetX={el.width / 2}
                      offsetY={el.height / 2}
                      rotation={el.rotation || 0}
                      scaleX={isFlipH ? -1 : 1}
                      scaleY={isFlipV ? -1 : 1}
                      draggable={!readOnly}
                      dragBoundFunc={(pos) => {
                        let topX = pos.x - el.width / 2;
                        let topY = pos.y - el.height / 2;
                        topX = Math.max(0, topX);
                        topY = Math.max(0, topY);
                        if (canvasConfig.snapToGrid) {
                          const gSize = canvasConfig.gridSize || 20;
                          topX = Math.round(topX / gSize) * gSize;
                          topY = Math.round(topY / gSize) * gSize;
                        }
                        return {
                          x: topX + el.width / 2,
                          y: topY + el.height / 2,
                        };
                      }}
                      ref={(node) => {
                        if (node) nodeRefs.current.set(el.id, node);
                        else nodeRefs.current.delete(el.id);
                      }}
                      onClick={(e) => {
                        if (readOnly) return;
                        if (e.evt.shiftKey) {
                          const next = isSelected
                            ? selectedElementIds.filter((id) => id !== el.id)
                            : [...selectedElementIds, el.id];
                          selectElements(next);
                        } else {
                          selectElement(el.id);
                        }
                      }}
                      onTap={() => {
                        if (!readOnly) selectElement(el.id);
                      }}
                      onContextMenu={(e) => {
                        e.evt.preventDefault();
                        if (!readOnly) {
                          if (!isSelected) selectElement(el.id);
                          setContextMenu({
                            x: e.evt.clientX,
                            y: e.evt.clientY,
                            elementId: el.id,
                          });
                        }
                      }}
                      onDragEnd={(e) => {
                        const cx = e.target.x();
                        const cy = e.target.y();
                        let newX = Math.round(cx - el.width / 2);
                        let newY = Math.round(cy - el.height / 2);
                        if (canvasConfig.snapToGrid) {
                          const gSize = canvasConfig.gridSize || 20;
                          newX = Math.round(newX / gSize) * gSize;
                          newY = Math.round(newY / gSize) * gSize;
                        }
                        newX = Math.max(0, newX);
                        newY = Math.max(0, newY);
                        updateElement(el.id, {
                          x: newX,
                          y: newY,
                        });
                      }}
                      onTransformEnd={(e) => {
                        const node = e.target;
                        const scaleX = Math.abs(node.scaleX());
                        const scaleY = Math.abs(node.scaleY());

                        node.scaleX(isFlipH ? -1 : 1);
                        node.scaleY(isFlipV ? -1 : 1);

                        let newW = Math.max(10, Math.round(el.width * scaleX));
                        let newH = Math.max(10, Math.round(el.height * scaleY));

                        let newX = Math.round(node.x() - newW / 2);
                        let newY = Math.round(node.y() - newH / 2);

                        if (canvasConfig.snapToGrid) {
                          const gSize = canvasConfig.gridSize || 20;
                          newX = Math.round(newX / gSize) * gSize;
                          newY = Math.round(newY / gSize) * gSize;
                          newW = Math.max(gSize, Math.round(newW / gSize) * gSize);
                          newH = Math.max(gSize, Math.round(newH / gSize) * gSize);
                        }
                        newX = Math.max(0, newX);
                        newY = Math.max(0, newY);

                        let newRotation = Math.round(node.rotation());
                        newRotation = ((newRotation % 360) + 360) % 360;

                        updateElement(el.id, {
                          x: newX,
                          y: newY,
                          width: newW,
                          height: newH,
                          rotation: newRotation,
                        });
                      }}
                    >
                      <SCADAElementRenderer
                        element={el}
                        telemetry={telemetryData}
                        isSelected={isSelected}
                      />
                    </Group>
                  );
                })}

              {/* Selection Rect Rubberband */}
              {isSelecting && selW > 2 && selH > 2 && (
                <Rect
                  x={selX}
                  y={selY}
                  width={selW}
                  height={selH}
                  fill="rgba(56, 189, 248, 0.15)"
                  stroke="#38bdf8"
                  strokeWidth={1}
                  dash={[4, 4]}
                />
              )}

              {/* Konva Transformer */}
              {!readOnly && (
                <Transformer
                  ref={trRef}
                  boundBoxFunc={(oldBox, newBox) => {
                    if (newBox.width < 10 || newBox.height < 10) {
                      return oldBox;
                    }
                    return newBox;
                  }}
                  borderStroke="#38bdf8"
                  borderStrokeWidth={2}
                  anchorFill="#0284c7"
                  anchorSize={8}
                />
              )}
            </Layer>
          </Stage>

          {/* HTML Overlay Widgets for Charts */}
          {elements
            .filter((el) => el.type === 'trend_chart' || el.type === 'bar_chart')
            .map((el) => {
              const isSelected = selectedElementIds.includes(el.id);
              return (
                <div
                  key={el.id}
                  onClick={() => !readOnly && selectElement(el.id)}
                  onContextMenu={(e) => {
                    e.preventDefault();
                    if (!readOnly) {
                      if (!isSelected) selectElement(el.id);
                      setContextMenu({
                        x: e.clientX,
                        y: e.clientY,
                        elementId: el.id,
                      });
                    }
                  }}
                  className={`absolute transition-shadow duration-200 cursor-move ${
                    isSelected && !readOnly ? 'ring-2 ring-sky-400 ring-offset-2 ring-offset-slate-950' : ''
                  }`}
                  style={{
                    left: `${el.x}px`,
                    top: `${el.y}px`,
                    width: `${el.width}px`,
                    height: `${el.height}px`,
                  }}
                >
                  {el.type === 'trend_chart' ? (
                    <TrendChartWidget element={el} />
                  ) : (
                    <BarChartWidget element={el} />
                  )}
                </div>
              );
            })}

          {/* Context Menu */}
          {contextMenu && (
            <ContextMenu
              x={contextMenu.x}
              y={contextMenu.y}
              elementId={contextMenu.elementId}
              onClose={() => setContextMenu(null)}
            />
          )}
        </div>
      </div>

      {/* Bottom-Left Floating Grid & Guias Settings Toggle */}
      {!readOnly && (
        <div className="fixed bottom-6 left-6 z-50 flex flex-col items-start gap-2 select-none">
          {showGridPanel && (
            <div className="mb-2">
              <GridSettingsPanel onClose={() => setShowGridPanel(false)} />
            </div>
          )}
          <button
            onClick={() => setShowGridPanel(!showGridPanel)}
            className={`flex items-center gap-2 px-3 py-2 rounded-lg border font-semibold text-xs transition-all shadow-xl backdrop-blur-md ${
              showGridPanel
                ? 'bg-sky-600 border-sky-400 text-white'
                : 'bg-[#141d2b]/90 hover:bg-[#1f2b3e] border-[#253549] text-slate-200'
            }`}
            title="Configurações de Grid & Guias"
          >
            <Grid className="w-4 h-4 text-sky-400" />
            <span>Grid & Guias</span>
          </button>
        </div>
      )}

      {/* PI Vision Bottom-Right Floating Zoom Controls */}
      <div className="zoom-container fixed bottom-6 right-6 z-50 flex flex-col w-[38px] select-none bg-transparent">
        <button
          type="button"
          onClick={handleZoomIn}
          className="c-icon-zoom-control w-[36px] h-[36px] bg-black/40 hover:bg-black/70 border border-white/10 rounded-[2px] mb-[2px] flex items-center justify-center cursor-pointer transition-colors duration-200 focus:outline-none focus:ring-1 focus:ring-sky-400 text-white"
          title="Zoom In"
        >
          <IconZoomPlus />
        </button>
        <button
          type="button"
          onClick={handleZoomOut}
          className="c-icon-zoom-control w-[36px] h-[36px] bg-black/40 hover:bg-black/70 border border-white/10 rounded-[2px] mb-[2px] flex items-center justify-center cursor-pointer transition-colors duration-200 focus:outline-none focus:ring-1 focus:ring-sky-400 text-white"
          title="Zoom Out"
        >
          <IconZoomMinus />
        </button>
        <button
          type="button"
          onClick={handleFitAll}
          className="c-icon-zoom-control w-[36px] h-[36px] bg-black/40 hover:bg-black/70 border border-white/10 rounded-[2px] flex items-center justify-center cursor-pointer transition-colors duration-200 focus:outline-none focus:ring-1 focus:ring-sky-400 text-white"
          title="Fit All"
        >
          <IconFitAll />
        </button>
      </div>
    </div>
  );
};
