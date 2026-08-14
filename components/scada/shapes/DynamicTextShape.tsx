'use client';

import React from 'react';
import { Group, Rect, Text } from 'react-konva';
import { SCADAElement, TelemetryPoint } from '@/types/scada';
import { evaluateElementDynamicState } from '@/lib/scada/rule-engine';

interface DynamicTextShapeProps {
  element: SCADAElement;
  telemetry: Record<string, TelemetryPoint>;
}

export const DynamicTextShape: React.FC<DynamicTextShapeProps> = ({ element, telemetry }) => {
  const dynamicState = evaluateElementDynamicState(element, telemetry);
  const { width, height, fontSize = 18, textColor = '#38bdf8' } = element;

  const textToRender = String(dynamicState.displayValue);

  return (
    <Group width={width} height={height}>
      {/* Background Frame */}
      <Rect
        x={0}
        y={0}
        width={width}
        height={height}
        fill={element.fill || '#0f172a'}
        stroke={dynamicState.stroke || element.stroke || '#334155'}
        strokeWidth={element.strokeWidth || 1}
        cornerRadius={4}
      />

      {/* Main Text Content */}
      <Text
        x={5}
        y={height / 2 - fontSize / 2 - 2}
        width={width - 10}
        align="center"
        text={textToRender}
        fontSize={fontSize}
        fontStyle="bold"
        fill={dynamicState.fill !== element.fill ? dynamicState.fill : textColor}
      />
    </Group>
  );
};
