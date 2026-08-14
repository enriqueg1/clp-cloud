'use client';

import React from 'react';
import { Group, Circle, Arc, Line, Text } from 'react-konva';
import { SCADAElement, TelemetryPoint } from '@/types/scada';
import { evaluateElementDynamicState } from '@/lib/scada/rule-engine';

interface RadialGaugeShapeProps {
  element: SCADAElement;
  telemetry: Record<string, TelemetryPoint>;
}

export const RadialGaugeShape: React.FC<RadialGaugeShapeProps> = ({ element, telemetry }) => {
  const dynamicState = evaluateElementDynamicState(element, telemetry);
  const { width, height, liquidColor = '#38bdf8' } = element;
  
  const cx = width / 2;
  const cy = height / 2 + 5;
  const radius = Math.min(width, height) / 2 - 12;

  // Dial angle range: 135 deg to 405 deg (270 deg span)
  const startAngle = 135;
  const angleSpan = 270;
  const currentAngle = startAngle + dynamicState.fillRatio * angleSpan;

  const needleRad = (currentAngle * Math.PI) / 180;
  const needleLength = radius * 0.75;
  const needleX = cx + Math.cos(needleRad) * needleLength;
  const needleY = cy + Math.sin(needleRad) * needleLength;

  return (
    <Group width={width} height={height}>
      {/* Background Plate */}
      <Circle
        x={cx}
        y={cy}
        radius={radius + 8}
        fill={element.fill || '#0f172a'}
        stroke={dynamicState.stroke || element.stroke || '#334155'}
        strokeWidth={element.strokeWidth || 2}
      />

      {/* Outer Scale Arc Track */}
      <Arc
        x={cx}
        y={cy}
        innerRadius={radius - 6}
        outerRadius={radius}
        angle={270}
        rotation={135}
        fill="#1e293b"
      />

      {/* Active Value Arc Fill */}
      {dynamicState.fillRatio > 0 && (
        <Arc
          x={cx}
          y={cy}
          innerRadius={radius - 6}
          outerRadius={radius}
          angle={dynamicState.fillRatio * 270}
          rotation={135}
          fill={dynamicState.fill !== element.fill ? dynamicState.fill : liquidColor}
        />
      )}

      {/* Rotating Pointer Needle */}
      <Line
        points={[cx, cy, needleX, needleY]}
        stroke="#ef4444"
        strokeWidth={2.5}
        lineCap="round"
      />

      {/* Hub Center Circle */}
      <Circle
        x={cx}
        y={cy}
        radius={6}
        fill="#f8fafc"
        stroke="#0f172a"
        strokeWidth={2}
      />

      {/* Tag Name Label */}
      <Text
        x={2}
        y={cy - radius * 0.45}
        width={width - 4}
        align="center"
        text={element.binding?.tagName || 'RADIAL-GAUGE'}
        fontSize={10}
        fontStyle="bold"
        fill="#94a3b8"
      />

      {/* Value Display Box */}
      <Text
        x={2}
        y={cy + radius * 0.35}
        width={width - 4}
        align="center"
        text={`${dynamicState.displayValue} ${element.binding?.unit || ''}`}
        fontSize={13}
        fontStyle="bold"
        fill="#38bdf8"
      />
    </Group>
  );
};
