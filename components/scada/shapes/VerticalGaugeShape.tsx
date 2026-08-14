'use client';

import React from 'react';
import { Group, Rect, Line, Text } from 'react-konva';
import { SCADAElement, TelemetryPoint } from '@/types/scada';
import { evaluateElementDynamicState } from '@/lib/scada/rule-engine';

interface VerticalGaugeShapeProps {
  element: SCADAElement;
  telemetry: Record<string, TelemetryPoint>;
}

export const VerticalGaugeShape: React.FC<VerticalGaugeShapeProps> = ({ element, telemetry }) => {
  const dynamicState = evaluateElementDynamicState(element, telemetry);
  const { width, height, liquidColor = '#38bdf8' } = element;
  
  const padding = 8;
  const trackWidth = width * 0.4;
  const trackX = width / 2 - trackWidth / 2;
  const trackY = padding + 20;
  const trackHeight = height - padding * 2 - 40;

  const barHeight = trackHeight * dynamicState.fillRatio;
  const barY = trackY + (trackHeight - barHeight);

  return (
    <Group width={width} height={height}>
      {/* Outer Housing */}
      <Rect
        x={0}
        y={0}
        width={width}
        height={height}
        fill={element.fill || '#0f172a'}
        stroke={dynamicState.stroke || element.stroke || '#334155'}
        strokeWidth={element.strokeWidth || 2}
        cornerRadius={6}
      />

      {/* Title / Tag Name */}
      <Text
        x={2}
        y={4}
        width={width - 4}
        align="center"
        text={element.binding?.tagName || 'GAUGE-V'}
        fontSize={10}
        fontStyle="bold"
        fill="#94a3b8"
      />

      {/* Gauge Track */}
      <Rect
        x={trackX}
        y={trackY}
        width={trackWidth}
        height={trackHeight}
        fill="#1e293b"
        stroke="#475569"
        strokeWidth={1}
        cornerRadius={4}
      />

      {/* Active Fill Column */}
      {barHeight > 0 && (
        <Rect
          x={trackX + 2}
          y={barY}
          width={trackWidth - 4}
          height={barHeight}
          fill={dynamicState.fill !== element.fill ? dynamicState.fill : liquidColor}
          cornerRadius={2}
        />
      )}

      {/* Graduation Ticks */}
      {[0, 0.25, 0.5, 0.75, 1].map((val, i) => (
        <Line
          key={i}
          points={[
            trackX + trackWidth + 4,
            trackY + trackHeight * (1 - val),
            trackX + trackWidth + 12,
            trackY + trackHeight * (1 - val),
          ]}
          stroke="#64748b"
          strokeWidth={1.5}
        />
      ))}

      {/* Value Display */}
      <Text
        x={2}
        y={height - 20}
        width={width - 4}
        align="center"
        text={`${dynamicState.displayValue} ${element.binding?.unit || ''}`}
        fontSize={12}
        fontStyle="bold"
        fill="#38bdf8"
      />
    </Group>
  );
};
