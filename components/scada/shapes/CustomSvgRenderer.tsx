'use client';

import React, { useEffect, useRef } from 'react';
import { Group, Path, Image as KonvaImage } from 'react-konva';
import useImage from 'use-image';
import Konva from 'konva';
import { SCADAElement, TelemetryPoint } from '@/types/scada';
import { evaluateElementDynamicState, evaluatePartDynamicColor } from '@/lib/scada/rule-engine';

interface CustomSvgRendererProps {
  element: SCADAElement;
  telemetry: Record<string, TelemetryPoint>;
}

export const CustomSvgRenderer: React.FC<CustomSvgRendererProps> = ({ element, telemetry }) => {
  const dynamicState = evaluateElementDynamicState(element, telemetry);
  const { width, height, svgPath = '', imageSrc } = element;
  const [loadedImage] = useImage(imageSrc || '', 'anonymous');
  const imageRef = useRef<any>(null);

  // Multi-State Dynamic Stroke & Fill Colors
  const iconColor =
    dynamicState.stroke && dynamicState.stroke !== 'transparent'
      ? dynamicState.stroke
      : element.stroke || '#ffffff';

  const fillColor =
    dynamicState.fill && dynamicState.fill !== 'transparent'
      ? dynamicState.fill
      : element.fill && element.fill !== 'transparent'
      ? element.fill
      : iconColor;

  const parseHexToRgb = (hex: string) => {
    let cleanHex = hex.replace('#', '');
    if (cleanHex.length === 3) {
      cleanHex = cleanHex.split('').map((c) => c + c).join('');
    }
    const num = parseInt(cleanHex, 16);
    if (isNaN(num)) return { r: 2, g: 132, b: 199 };
    return {
      r: (num >> 16) & 255,
      g: (num >> 8) & 255,
      b: num & 255,
    };
  };

  useEffect(() => {
    if (imageRef.current && loadedImage) {
      try {
        imageRef.current.cache();
      } catch {}
    }
  }, [loadedImage, fillColor, iconColor, width, height]);

  // 1. Render Bitmap PNG/JPEG/GIF copied from PowerPoint with dynamic RGBA tinting
  if (imageSrc && loadedImage) {
    const { r, g, b } = parseHexToRgb(fillColor);

    return (
      <Group width={width} height={height}>
        <KonvaImage
          ref={imageRef}
          image={loadedImage}
          width={width}
          height={height}
          opacity={element.opacity || 1}
          filters={fillColor && fillColor !== 'transparent' ? [Konva.Filters.RGBA] : undefined}
          red={r}
          green={g}
          blue={b}
          alpha={1}
        />
      </Group>
    );
  }

  // Parse viewBox standard
  const viewBoxParts = element.viewBox ? element.viewBox.trim().split(/[\s,]+/) : [];
  const viewBoxMinX = viewBoxParts.length === 4 ? parseFloat(viewBoxParts[0]) || 0 : 0;
  const viewBoxMinY = viewBoxParts.length === 4 ? parseFloat(viewBoxParts[1]) || 0 : 0;
  const viewBoxW = viewBoxParts.length === 4 ? parseFloat(viewBoxParts[2]) || width || 24 : width || 24;
  const viewBoxH = viewBoxParts.length === 4 ? parseFloat(viewBoxParts[3]) || height || 24 : height || 24;

  const scaleX = width / viewBoxW;
  const scaleY = height / viewBoxH;

  // 2. Render Multi-Part Grouped SVG (Carcaça, Mandíbula, Volante, Base, etc.)
  if (element.parts && Object.keys(element.parts).length > 0) {
    const partEntries = Object.values(element.parts);
    return (
      <Group width={width} height={height}>
        <Group scaleX={scaleX} scaleY={scaleY} x={-viewBoxMinX * scaleX} y={-viewBoxMinY * scaleY}>
          {partEntries.map((part) => {
            const partState = evaluatePartDynamicColor(part, telemetry);
            return (
              <Path
                key={part.partId}
                data={part.svgPath || ''}
                fill={partState.fill}
                stroke={element.strokeWidth && element.strokeWidth > 0 ? (partState.stroke || iconColor) : undefined}
                strokeWidth={element.strokeWidth && element.strokeWidth > 0 ? element.strokeWidth / Math.max(scaleX, 1) : 0}
                fillRule="evenodd"
              />
            );
          })}
        </Group>
      </Group>
    );
  }

  // 3. Render Single Vector SVG Path
  return (
    <Group width={width} height={height}>
      <Group scaleX={scaleX} scaleY={scaleY} x={-viewBoxMinX * scaleX} y={-viewBoxMinY * scaleY}>
        <Path
          data={svgPath}
          fill={fillColor}
          stroke={element.strokeWidth && element.strokeWidth > 0 ? iconColor : undefined}
          strokeWidth={element.strokeWidth && element.strokeWidth > 0 ? element.strokeWidth / Math.max(scaleX, 1) : 0}
          fillRule="evenodd"
        />
      </Group>
    </Group>
  );
};
