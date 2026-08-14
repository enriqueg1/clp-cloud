'use client';

import React from 'react';
import { Group, Rect, Text } from 'react-konva';
import { SCADAElement, TelemetryPoint } from '@/types/scada';
import { evaluateElementDynamicState } from '@/lib/scada/rule-engine';

interface HorizontalGaugeShapeProps {
  element: SCADAElement;
  telemetry: Record<string, TelemetryPoint>;
}

export const HorizontalGaugeShape: React.FC<HorizontalGaugeShapeProps> = ({ element, telemetry }) => {
  const dynamicState = evaluateElementDynamicState(element, telemetry);
  const { width, height, liquidColor = '#3b82f6' } = element;

  const trackX = 12;
  const trackY = 22;
  const trackWidth = width - 24;
  const trackHeight = height - 34;

  const fillWidth = trackWidth * dynamicState.fillRatio;

  return (
    <Group width={width} height={height}>
      {/* Frame Background */}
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

      {/* Header Tag Name */}
      <Text
        x={12}
        y={6}
        width={width - 24}
        align="left"
        text={element.binding?.tagName || 'GAUGE-H'}
        fontSize={11}
        fontStyle="bold"
        fill="#94a3b8"
      />

      {/* Value Tag Right */}
      <Text
        x={12}
        y={6}
        width={width - 24}
        align="right"
        text={`${dynamicState.displayValue} ${element.binding?.unit || ''}`}
        fontSize={11}
        fontStyle="bold"
        fill="#38bdf8"
      />

      {/* Track */}
      <Rect
        x={trackX}
        y={trackY}
        width={trackWidth}
        height={trackHeight}
        fill="#1e293b"
        stroke="#475569"
        strokeWidth={1}
        cornerRadius={3}
      />

      {/* Fill Bar */}
      {fillWidth > 0 && (
        <Rect
          x={trackX + 2}
          y={trackY + 2}
          width={Math.max(0, fillWidth - 4)}
          height={trackHeight - 4}
          fill={dynamicState.fill !== element.fill ? dynamicState.fill : liquidColor}
          cornerRadius={2}
        />
      )}
    </Group>
  );
};
