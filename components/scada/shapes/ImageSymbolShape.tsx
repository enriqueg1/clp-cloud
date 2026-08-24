'use client';

import React from 'react';
import { Group, Path, Rect } from 'react-konva';
import { SCADAElement, TelemetryPoint } from '@/types/scada';
import { evaluateElementDynamicState } from '@/lib/scada/rule-engine';

interface ImageSymbolShapeProps {
  element: SCADAElement;
  telemetry: Record<string, TelemetryPoint>;
}

export const ImageSymbolShape: React.FC<ImageSymbolShapeProps> = ({ element, telemetry }) => {
  const dynamicState = evaluateElementDynamicState(element, telemetry);
  const { width, height, svgPath = '' } = element;

  // Multi-State Dynamic Stroke & Fill Colors
  const iconColor =
    dynamicState.stroke && dynamicState.stroke !== 'transparent'
      ? dynamicState.stroke
      : element.stroke || '#ffffff';

  const fillColor =
    dynamicState.fill && dynamicState.fill !== 'transparent'
      ? dynamicState.fill
      : iconColor;

  // Compute scaling factor from viewBox standard (defaulting to 24x24 for standard MDI)
  const viewBoxParts = element.viewBox ? element.viewBox.trim().split(/\s+/) : [];
  const viewBoxW = viewBoxParts.length === 4 ? parseFloat(viewBoxParts[2]) || 24 : 24;
  const viewBoxH = viewBoxParts.length === 4 ? parseFloat(viewBoxParts[3]) || 24 : 24;

  const scaleX = width / viewBoxW;
  const scaleY = height / viewBoxH;

  return (
    <Group width={width} height={height}>
      {/* Background Frame Helper */}
      <Rect
        x={0}
        y={0}
        width={width}
        height={height}
        fill="transparent"
        stroke={iconColor}
        strokeWidth={1}
        dash={[4, 4]}
        opacity={0.12}
      />

      {/* Material Design Icon Vector Path */}
      <Group scaleX={scaleX} scaleY={scaleY}>
        <Path
          data={svgPath}
          fill={fillColor}
          stroke={element.strokeWidth ? iconColor : undefined}
          strokeWidth={element.strokeWidth ? element.strokeWidth / Math.max(scaleX, 1) : 0}
        />
      </Group>
    </Group>
  );
};
