'use client';

import React from 'react';
import { Group, Rect, Line } from 'react-konva';
import { SCADAElement, TelemetryPoint } from '@/types/scada';
import { evaluateElementDynamicState } from '@/lib/scada/rule-engine';

interface PipeShapeProps {
  element: SCADAElement;
  telemetry: Record<string, TelemetryPoint>;
}

export const PipeShape: React.FC<PipeShapeProps> = ({ element, telemetry }) => {
  const dynamicState = evaluateElementDynamicState(element, telemetry);
  const { width, height, orientation = 'horizontal' } = element;

  return (
    <Group width={width} height={height}>
      {/* Pipe Outer Wall */}
      <Rect
        x={0}
        y={0}
        width={width}
        height={height}
        fill={element.fill || '#334155'}
        stroke={dynamicState.stroke || element.stroke || '#0284c7'}
        strokeWidth={element.strokeWidth || 2}
        cornerRadius={2}
      />

      {/* Internal Flow Line Indicator */}
      {orientation === 'horizontal' ? (
        <Line
          points={[0, height / 2, width, height / 2]}
          stroke="#38bdf8"
          strokeWidth={3}
          dash={[8, 6]}
          opacity={0.8}
        />
      ) : (
        <Line
          points={[width / 2, 0, width / 2, height]}
          stroke="#38bdf8"
          strokeWidth={3}
          dash={[8, 6]}
          opacity={0.8}
        />
      )}
    </Group>
  );
};
