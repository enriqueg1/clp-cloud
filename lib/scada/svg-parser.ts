/**
 * Utility module to parse SVG content and Images from Clipboard Data (PowerPoint, Office, Illustrator, HTML, raw text)
 * and convert shape elements or image blobs into SCADA elements.
 */

export interface ClipboardImportResult {
  type: 'vector' | 'image';
  svgPath?: string;
  viewBox?: string;
  imageSrc?: string;
  width: number;
  height: number;
  name: string;
  defaultFill?: string;
  defaultStroke?: string;
}

function rectToPath(x: number, y: number, w: number, h: number, rx = 0): string {
  if (w <= 0 || h <= 0) return '';
  if (rx > 0) {
    const r = Math.min(rx, w / 2, h / 2);
    return `M ${x + r} ${y} h ${w - 2 * r} a ${r} ${r} 0 0 1 ${r} ${r} v ${h - 2 * r} a ${r} ${r} 0 0 1 -${r} ${r} h -${w - 2 * r} a ${r} ${r} 0 0 1 -${r} -${r} v -${h - 2 * r} a ${r} ${r} 0 0 1 ${r} -${r} z`;
  }
  return `M ${x} ${y} h ${w} v ${h} h -${w} z`;
}

function circleToPath(cx: number, cy: number, r: number): string {
  if (r <= 0) return '';
  return `M ${cx} ${cy} m -${r},0 a ${r},${r} 0 1,0 ${r * 2},0 a ${r},${r} 0 1,0 -${r * 2},0`;
}

function ellipseToPath(cx: number, cy: number, rx: number, ry: number): string {
  if (rx <= 0 || ry <= 0) return '';
  return `M ${cx} ${cy} m -${rx},0 a ${rx},${ry} 0 1,0 ${rx * 2},0 a ${rx},${ry} 0 1,0 -${rx * 2},0`;
}

function lineToPath(x1: number, y1: number, x2: number, y2: number): string {
  return `M ${x1} ${y1} L ${x2} ${y2}`;
}

function pointsToPath(pointsStr: string, isClosed = true): string {
  const pts = pointsStr.trim().split(/[\s,]+/).map(Number).filter((n) => !isNaN(n));
  if (pts.length < 4) return '';
  let d = `M ${pts[0]} ${pts[1]}`;
  for (let i = 2; i < pts.length - 1; i += 2) {
    d += ` L ${pts[i]} ${pts[i + 1]}`;
  }
  if (isClosed) d += ' Z';
  return d;
}

function pointsToRelativePath(pointsStr: string, minPx: number, minPy: number, isClosed = true): string {
  const pts = pointsStr.trim().split(/[\s,]+/).map(Number).filter((n) => !isNaN(n));
  if (pts.length < 4) return '';
  let d = `M ${pts[0] - minPx} ${pts[1] - minPy}`;
  for (let i = 2; i < pts.length - 1; i += 2) {
    d += ` L ${pts[i] - minPx} ${pts[i + 1] - minPy}`;
  }
  if (isClosed) d += ' Z';
  return d;
}

function convertVmlPathToSvgPath(vmlPath: string): string | null {
  if (!vmlPath) return null;
  const svgD = vmlPath
    .replace(/m/gi, ' M ')
    .replace(/l/gi, ' L ')
    .replace(/c/gi, ' C ')
    .replace(/x/gi, ' Z ')
    .replace(/e/gi, ' ')
    .replace(/,/g, ' ')
    .trim();
  if (svgD.length < 5) return null;
  return svgD;
}

function fileToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

function getImageDimensions(src: string): Promise<{ width: number; height: number }> {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      let w = img.width || 140;
      let h = img.height || 140;
      const maxDim = 200;
      if (w > maxDim || h > maxDim) {
        if (w > h) {
          h = Math.round((h * maxDim) / w);
          w = maxDim;
        } else {
          w = Math.round((w * maxDim) / h);
          h = maxDim;
        }
      }
      resolve({ width: Math.max(40, w), height: Math.max(40, h) });
    };
    img.onerror = () => resolve({ width: 140, height: 140 });
    img.src = src;
  });
}

/**
 * Extracts vector SVG or Image Blob from ClipboardEvent
 */
export async function extractClipboardContent(e: ClipboardEvent): Promise<ClipboardImportResult | null> {
  if (!e.clipboardData) return null;

  // 1. Check HTML format FIRST (PowerPoint places vector SVG, SVG data URIs, VML, or HTML shapes here)
  const htmlData = e.clipboardData.getData('text/html');
  if (htmlData) {
    // 1a. Inline <svg ...> ... </svg>
    const svgMatch = htmlData.match(/<svg[\s\S]*?<\/svg>/i);
    if (svgMatch) {
      const parsed = parseSvgString(svgMatch[0]);
      if (parsed) return { type: 'vector', ...parsed };
    }

    // 1b. Office VML shapes: <v:shape ...><v:path v="..."/></v:shape>
    const vmlPathMatch = htmlData.match(/<v:path[\s\S]*?v=["']([^"']+)["']/i);
    if (vmlPathMatch) {
      const vmlD = convertVmlPathToSvgPath(vmlPathMatch[1]);
      if (vmlD) {
        return {
          type: 'vector',
          svgPath: vmlD,
          viewBox: '0 0 100 100',
          width: 120,
          height: 120,
          name: 'Forma Vetorial (PowerPoint)',
        };
      }
    }

    // 1c. Data URI src="data:image/svg+xml;..."
    const svgDataUriMatch = htmlData.match(/src=["'](data:image\/svg\+xml;[^"']+)["']/i);
    if (svgDataUriMatch) {
      const dataUri = svgDataUriMatch[1];
      let svgText = '';
      if (dataUri.includes('base64,')) {
        svgText = atob(dataUri.split('base64,')[1]);
      } else {
        svgText = decodeURIComponent(dataUri.split(',')[1]);
      }
      const parsed = parseSvgString(svgText);
      if (parsed) return { type: 'vector', ...parsed };
    }
  }

  // 2. Check direct image/svg+xml clipboard format
  const directSvg = e.clipboardData.getData('image/svg+xml');
  if (directSvg && directSvg.includes('<svg')) {
    const parsed = parseSvgString(directSvg);
    if (parsed) return { type: 'vector', ...parsed };
  }

  // 3. Check text/plain for raw SVG XML
  const textData = e.clipboardData.getData('text/plain');
  if (textData && textData.trim().startsWith('<svg') && textData.includes('</svg>')) {
    const parsed = parseSvgString(textData.trim());
    if (parsed) return { type: 'vector', ...parsed };
  }

  // 4. Fallback to image files/blobs in e.clipboardData.items
  if (e.clipboardData.items && e.clipboardData.items.length > 0) {
    for (let i = 0; i < e.clipboardData.items.length; i++) {
      const item = e.clipboardData.items[i];
      if (item.kind === 'file' || item.type.startsWith('image/')) {
        const file = item.getAsFile();
        if (file) {
          if (file.type === 'image/svg+xml' || file.name.endsWith('.svg')) {
            const text = await file.text();
            const parsed = parseSvgString(text);
            if (parsed) return { type: 'vector', ...parsed };
          } else {
            const dataUrl = await fileToDataUrl(file);
            const dims = await getImageDimensions(dataUrl);
            return {
              type: 'image',
              imageSrc: dataUrl,
              width: dims.width,
              height: dims.height,
              name: 'Ícone/Imagem (PowerPoint)',
              viewBox: `0 0 ${dims.width} ${dims.height}`,
            };
          }
        }
      }
    }
  }

  // 5. Fallback to e.clipboardData.files array
  if (e.clipboardData.files && e.clipboardData.files.length > 0) {
    for (let i = 0; i < e.clipboardData.files.length; i++) {
      const file = e.clipboardData.files[i];
      if (file.type === 'image/svg+xml' || file.name.endsWith('.svg')) {
        const text = await file.text();
        const parsed = parseSvgString(text);
        if (parsed) return { type: 'vector', ...parsed };
      } else if (file.type.startsWith('image/')) {
        const dataUrl = await fileToDataUrl(file);
        const dims = await getImageDimensions(dataUrl);
        return {
          type: 'image',
          imageSrc: dataUrl,
          width: dims.width,
          height: dims.height,
          name: 'Ícone/Imagem (PowerPoint)',
          viewBox: `0 0 ${dims.width} ${dims.height}`,
        };
      }
    }
  }

  return null;
}

/**
 * Parses raw SVG XML string into vector path data and dimensions
 */
export function parseSvgString(svgMarkup: string): Omit<ClipboardImportResult, 'type'> | null {
  try {
    const parser = new DOMParser();
    const doc = parser.parseFromString(svgMarkup, 'image/svg+xml');
    const svgEl = doc.querySelector('svg');
    if (!svgEl) return null;

    // Determine viewBox
    let viewBox = svgEl.getAttribute('viewBox') || '';
    let svgWidth = parseFloat(svgEl.getAttribute('width') || '0');
    let svgHeight = parseFloat(svgEl.getAttribute('height') || '0');

    if (!viewBox) {
      if (svgWidth > 0 && svgHeight > 0) {
        viewBox = `0 0 ${svgWidth} ${svgHeight}`;
      } else {
        viewBox = '0 0 100 100';
      }
    }

    const vbParts = viewBox.trim().split(/[\s,]+/).map(Number);
    const vbW = vbParts.length === 4 && vbParts[2] > 0 ? vbParts[2] : 100;
    const vbH = vbParts.length === 4 && vbParts[3] > 0 ? vbParts[3] : 100;

    const pathSegments: string[] = [];
    let detectedFill: string | undefined;
    let detectedStroke: string | undefined;

    // Traverse all elements recursively
    const shapeElements = doc.querySelectorAll('path, rect, circle, ellipse, line, polygon, polyline');

    shapeElements.forEach((el) => {
      const tag = el.tagName.toLowerCase();

      const fillAttr = el.getAttribute('fill') || svgEl.getAttribute('fill');
      if (fillAttr && fillAttr !== 'none' && fillAttr !== 'transparent' && !detectedFill) {
        detectedFill = fillAttr;
      }

      const strokeAttr = el.getAttribute('stroke') || svgEl.getAttribute('stroke');
      if (strokeAttr && strokeAttr !== 'none' && strokeAttr !== 'transparent' && !detectedStroke) {
        detectedStroke = strokeAttr;
      }

      if (tag === 'path') {
        const d = el.getAttribute('d');
        if (d) pathSegments.push(d.trim());
      } else if (tag === 'rect') {
        const x = parseFloat(el.getAttribute('x') || '0');
        const y = parseFloat(el.getAttribute('y') || '0');
        const w = parseFloat(el.getAttribute('width') || '0');
        const h = parseFloat(el.getAttribute('height') || '0');
        const rx = parseFloat(el.getAttribute('rx') || el.getAttribute('ry') || '0');
        const d = rectToPath(x, y, w, h, rx);
        if (d) pathSegments.push(d);
      } else if (tag === 'circle') {
        const cx = parseFloat(el.getAttribute('cx') || '0');
        const cy = parseFloat(el.getAttribute('cy') || '0');
        const r = parseFloat(el.getAttribute('r') || '0');
        const d = circleToPath(cx, cy, r);
        if (d) pathSegments.push(d);
      } else if (tag === 'ellipse') {
        const cx = parseFloat(el.getAttribute('cx') || '0');
        const cy = parseFloat(el.getAttribute('cy') || '0');
        const rx = parseFloat(el.getAttribute('rx') || '0');
        const ry = parseFloat(el.getAttribute('ry') || '0');
        const d = ellipseToPath(cx, cy, rx, ry);
        if (d) pathSegments.push(d);
      } else if (tag === 'line') {
        const x1 = parseFloat(el.getAttribute('x1') || '0');
        const y1 = parseFloat(el.getAttribute('y1') || '0');
        const x2 = parseFloat(el.getAttribute('x2') || '0');
        const y2 = parseFloat(el.getAttribute('y2') || '0');
        const d = lineToPath(x1, y1, x2, y2);
        if (d) pathSegments.push(d);
      } else if (tag === 'polygon') {
        const pts = el.getAttribute('points') || '';
        const d = pointsToPath(pts, true);
        if (d) pathSegments.push(d);
      } else if (tag === 'polyline') {
        const pts = el.getAttribute('points') || '';
        const d = pointsToPath(pts, false);
        if (d) pathSegments.push(d);
      }
    });

    if (pathSegments.length === 0) return null;

    const combinedSvgPath = pathSegments.join(' ');

    const aspectRatio = vbW / vbH;
    let targetW = 120;
    let targetH = Math.round(targetW / aspectRatio);

    if (targetH > 240) {
      targetH = 240;
      targetW = Math.round(targetH * aspectRatio);
    }

    return {
      svgPath: combinedSvgPath,
      viewBox,
      width: Math.max(40, targetW),
      height: Math.max(40, targetH),
      name: 'Vetor Importado (PowerPoint)',
      defaultFill: detectedFill,
      defaultStroke: detectedStroke,
    };
  } catch (err) {
    console.error('Error parsing SVG string:', err);
    return null;
  }
}

/**
 * Parses SVG markup string and decomposes all visual shapes (<rect>, <circle>, <ellipse>, <line>, <polygon>, <path>)
 * into 100% independent, native Canvas SCADAElement objects.
 */
export function parseSvgToNativeElements(
  svgMarkup: string,
  targetPos: { x: number; y: number } = { x: 200, y: 150 }
): import('@/types/scada').SCADAElement[] {
  const nativeElements: import('@/types/scada').SCADAElement[] = [];

  try {
    const parser = new DOMParser();
    const doc = parser.parseFromString(svgMarkup, 'image/svg+xml');
    const svgEl = doc.querySelector('svg');
    if (!svgEl) return [];

    let viewBox = svgEl.getAttribute('viewBox') || '';
    let svgWidth = parseFloat(svgEl.getAttribute('width') || '0');
    let svgHeight = parseFloat(svgEl.getAttribute('height') || '0');

    if (!viewBox) {
      if (svgWidth > 0 && svgHeight > 0) {
        viewBox = `0 0 ${svgWidth} ${svgHeight}`;
      } else {
        viewBox = '0 0 500 500';
      }
    }

    // Helper to parse transform translate(tx, ty) & matrix(a,b,c,d,tx,ty)
    const parseTranslate = (transformStr: string | null): { tx: number; ty: number } => {
      if (!transformStr) return { tx: 0, ty: 0 };
      let tx = 0;
      let ty = 0;

      const translateMatch = transformStr.match(/translate\(\s*([-\d.]+)\s*[,x\s]?\s*([-\d.]+)?\s*\)/i);
      if (translateMatch) {
        tx = parseFloat(translateMatch[1]) || 0;
        ty = parseFloat(translateMatch[2]) || 0;
      }

      const matrixMatch = transformStr.match(/matrix\(\s*([-\d.]+)\s*,\s*([-\d.]+)\s*,\s*([-\d.]+)\s*,\s*([-\d.]+)\s*,\s*([-\d.]+)\s*,\s*([-\d.]+)\s*\)/i);
      if (matrixMatch) {
        tx += parseFloat(matrixMatch[5]) || 0;
        ty += parseFloat(matrixMatch[6]) || 0;
      }

      return { tx, ty };
    };

    const traverse = (node: Element, parentTx = 0, parentTy = 0, parentFill?: string, parentStroke?: string) => {
      const transformAttr = node.getAttribute('transform');
      const { tx: localTx, ty: localTy } = parseTranslate(transformAttr);
      const currentTx = parentTx + localTx;
      const currentTy = parentTy + localTy;

      const rawFill = node.getAttribute('fill');
      const nodeFill = rawFill && rawFill !== 'inherit' ? rawFill : parentFill;

      const rawStroke = node.getAttribute('stroke');
      const nodeStroke = rawStroke && rawStroke !== 'inherit' ? rawStroke : parentStroke;

      const tag = node.tagName.toLowerCase();

      const getFinalFill = () => {
        if (!nodeFill || nodeFill === 'none' || nodeFill === 'transparent') return 'transparent';
        return nodeFill;
      };

      const getFinalStroke = () => {
        if (!nodeStroke || nodeStroke === 'none' || nodeStroke === 'transparent') return '#ffffff';
        return nodeStroke;
      };

      const getStrokeWidth = () => {
        const sw = parseFloat(node.getAttribute('stroke-width') || node.getAttribute('strokeWidth') || '2');
        return isNaN(sw) ? 2 : Math.max(1, sw);
      };

      const now = Date.now();
      const idx = nativeElements.length + 1;
      const id = `elem_${now}_${idx}`;

      if (tag === 'rect') {
        const rx = parseFloat(node.getAttribute('x') || '0') + currentTx;
        const ry = parseFloat(node.getAttribute('y') || '0') + currentTy;
        const rw = parseFloat(node.getAttribute('width') || '0');
        const rh = parseFloat(node.getAttribute('height') || '0');

        if (rw > 0 && rh > 0) {
          nativeElements.push({
            id,
            type: 'rectangle',
            name: `Retângulo ${idx}`,
            x: Math.round(rx),
            y: Math.round(ry),
            width: Math.round(rw),
            height: Math.round(rh),
            rotation: 0,
            zIndex: idx,
            fill: getFinalFill(),
            stroke: getFinalStroke(),
            strokeWidth: getStrokeWidth(),
            opacity: 1,
            binding: {},
            conditionals: [],
          });
        }
      } else if (tag === 'circle') {
        const cx = parseFloat(node.getAttribute('cx') || '0') + currentTx;
        const cy = parseFloat(node.getAttribute('cy') || '0') + currentTy;
        const r = parseFloat(node.getAttribute('r') || '0');

        if (r > 0) {
          nativeElements.push({
            id,
            type: 'circle',
            name: `Círculo ${idx}`,
            x: Math.round(cx - r),
            y: Math.round(cy - r),
            width: Math.round(r * 2),
            height: Math.round(r * 2),
            rotation: 0,
            zIndex: idx,
            fill: getFinalFill(),
            stroke: getFinalStroke(),
            strokeWidth: getStrokeWidth(),
            opacity: 1,
            binding: {},
            conditionals: [],
          });
        }
      } else if (tag === 'ellipse') {
        const cx = parseFloat(node.getAttribute('cx') || '0') + currentTx;
        const cy = parseFloat(node.getAttribute('cy') || '0') + currentTy;
        const rx = parseFloat(node.getAttribute('rx') || '0');
        const ry = parseFloat(node.getAttribute('ry') || '0');

        if (rx > 0 && ry > 0) {
          nativeElements.push({
            id,
            type: 'circle',
            name: `Elipse ${idx}`,
            x: Math.round(cx - rx),
            y: Math.round(cy - ry),
            width: Math.round(rx * 2),
            height: Math.round(ry * 2),
            rotation: 0,
            zIndex: idx,
            fill: getFinalFill(),
            stroke: getFinalStroke(),
            strokeWidth: getStrokeWidth(),
            opacity: 1,
            binding: {},
            conditionals: [],
          });
        }
      } else if (tag === 'line') {
        const x1 = parseFloat(node.getAttribute('x1') || '0') + currentTx;
        const y1 = parseFloat(node.getAttribute('y1') || '0') + currentTy;
        const x2 = parseFloat(node.getAttribute('x2') || '0') + currentTx;
        const y2 = parseFloat(node.getAttribute('y2') || '0') + currentTy;

        const lx = Math.min(x1, x2);
        const ly = Math.min(y1, y2);
        const lw = Math.max(Math.abs(x2 - x1), 1);
        const lh = Math.max(Math.abs(y2 - y1), 1);

        const relX1 = x1 - lx;
        const relY1 = y1 - ly;
        const relX2 = x2 - lx;
        const relY2 = y2 - ly;

        const strokeDasharray = node.getAttribute('stroke-dasharray');
        let dashStyle: 'solid' | 'dashed' | 'dotted' = 'solid';
        if (strokeDasharray && strokeDasharray !== 'none') {
          dashStyle = 'dashed';
        }

        nativeElements.push({
          id,
          type: 'line',
          name: `Linha ${idx}`,
          x: Math.round(lx),
          y: Math.round(ly),
          width: Math.round(lw),
          height: Math.round(lh),
          rotation: 0,
          zIndex: idx,
          fill: 'transparent',
          stroke: getFinalStroke(),
          strokeWidth: getStrokeWidth(),
          opacity: 1,
          points: [relX1, relY1, relX2, relY2],
          dashStyle,
          binding: {},
          conditionals: [],
        });
      } else if (tag === 'polygon' || tag === 'polyline') {
        const ptsStr = node.getAttribute('points') || '';
        const rawPts = ptsStr.trim().split(/[\s,]+/).map(Number).filter((n) => !isNaN(n));
        if (rawPts.length >= 4) {
          let minPx = Infinity;
          let minPy = Infinity;
          let maxPx = -Infinity;
          let maxPy = -Infinity;

          for (let i = 0; i < rawPts.length - 1; i += 2) {
            const px = rawPts[i] + currentTx;
            const py = rawPts[i + 1] + currentTy;
            minPx = Math.min(minPx, px);
            minPy = Math.min(minPy, py);
            maxPx = Math.max(maxPx, px);
            maxPy = Math.max(maxPy, py);
          }

          const pw = Math.max(1, maxPx - minPx);
          const ph = Math.max(1, maxPy - minPy);

          const isClosed = tag === 'polygon';
          const relPath = pointsToRelativePath(ptsStr, minPx - currentTx, minPy - currentTy, isClosed);

          nativeElements.push({
            id,
            type: 'polygon',
            name: tag === 'polygon' ? `Polígono ${idx}` : `Polinha ${idx}`,
            x: Math.round(minPx),
            y: Math.round(minPy),
            width: Math.round(pw),
            height: Math.round(ph),
            rotation: 0,
            zIndex: idx,
            fill: getFinalFill(),
            stroke: getFinalStroke(),
            strokeWidth: getStrokeWidth(),
            opacity: 1,
            svgPath: relPath,
            viewBox: `0 0 ${pw} ${ph}`,
            binding: {},
            conditionals: [],
          });
        }
      } else if (tag === 'path') {
        const d = node.getAttribute('d');
        if (d && d.trim().length > 3) {
          nativeElements.push({
            id,
            type: 'custom_svg',
            name: `Vetor Path ${idx}`,
            x: Math.round(currentTx),
            y: Math.round(currentTy),
            width: 100,
            height: 100,
            rotation: 0,
            zIndex: idx,
            fill: getFinalFill(),
            stroke: getFinalStroke(),
            strokeWidth: getStrokeWidth(),
            opacity: 1,
            svgPath: d.trim(),
            viewBox: `0 0 100 100`,
            binding: {},
            conditionals: [],
          });
        }
      }

      Array.from(node.children).forEach((child) => {
        traverse(child, currentTx, currentTy, nodeFill, nodeStroke);
      });
    };

    const rootFill = svgEl.getAttribute('fill') || undefined;
    const rootStroke = svgEl.getAttribute('stroke') || undefined;
    Array.from(svgEl.children).forEach((child) => {
      traverse(child, 0, 0, rootFill, rootStroke);
    });

    if (nativeElements.length === 0) return [];

    let gMinX = Infinity;
    let gMinY = Infinity;

    nativeElements.forEach((el) => {
      gMinX = Math.min(gMinX, el.x);
      gMinY = Math.min(gMinY, el.y);
    });

    const offsetX = targetPos.x - (gMinX === Infinity ? 0 : gMinX);
    const offsetY = targetPos.y - (gMinY === Infinity ? 0 : gMinY);

    nativeElements.forEach((el) => {
      el.x = Math.max(0, el.x + offsetX);
      el.y = Math.max(0, el.y + offsetY);
    });

    return nativeElements;
  } catch (err) {
    console.error('Error parsing SVG to native elements:', err);
    return [];
  }
}
