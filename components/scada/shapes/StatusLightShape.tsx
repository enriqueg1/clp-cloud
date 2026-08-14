'use client';

import React from 'react';
import { Group, Circle, Rect } from 'react-konva';
import { SCADAElement, TelemetryPoint } from '@/types/scada';
import { evaluateElementDynamicState } from '@/lib/scada/rule-engine';

interface StatusLightShapeProps {
  element: SCADAElement;
  telemetry: Record<string, TelemetryPoint>;
}

export const StatusLightShape: React.FC<StatusLightShapeProps> = ({ element, telemetry }) => {
  const dynamicState = evaluateElementDynamicState(element, telemetry);
  const { width, height } = element;
  const cx = width / 2;
  const cy = height / 2;
  const radius = Math.min(width, height) / 2 - 4;

  const color = dynamicState.fill || element.fill || '#22c55e';

  return (
    <Group width={width} height={height}>
      {/* Outer Bezel */}
      <Circle
        x={cx}
        y={cy}
        radius={radius + 3}
        fill="#0f172a"
        stroke="#334155"
        strokeWidth={2}
      />

      {/* Glow Effect Aura */}
      <Circle
        x={cx}
        y={cy}
        radius={radius + 5}
        fill={color}
        opacity={0.35}
      />

      {/* Main Indicator LED */}
      <Circle
        x={cx}
        y={cy}
        radius={radius}
        fill={color}
        stroke="#ffffff"
        strokeWidth={1}
      />

      {/* Inner Highlight Refinement */}
      <Circle
        x={cx - radius * 0.3}
        y={cy - radius * 0.3}
        radius={radius * 0.25}
        fill="#ffffff"
        opacity={0.5}
      />
    </Group>
  );
};
