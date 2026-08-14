'use client';

import React from 'react';
import { Group, Rect, Text } from 'react-konva';
import { SCADAElement, TelemetryPoint } from '@/types/scada';
import { evaluateElementDynamicState } from '@/lib/scada/rule-engine';

interface StaticTextShapeProps {
  element: SCADAElement;
  telemetry: Record<string, TelemetryPoint>;
}

export const StaticTextShape: React.FC<StaticTextShapeProps> = ({ element, telemetry }) => {
  const dynamicState = evaluateElementDynamicState(element, telemetry);
  const { width, height, fontSize = 20, textColor = '#f8fafc', text = 'TEXTO ESTÁTICO' } = element;

  return (
    <Group width={width} height={height}>
      {/* Background Frame (Only if fill or stroke is set) */}
      {(element.fill !== 'transparent' || element.stroke !== 'transparent') && (
        <Rect
          x={0}
          y={0}
          width={width}
          height={height}
          fill={element.fill}
          stroke={dynamicState.stroke || element.stroke}
          strokeWidth={element.strokeWidth}
          cornerRadius={4}
        />
      )}

      {/* Free Text Label */}
      <Text
        x={4}
        y={height / 2 - fontSize / 2 - 2}
        width={width - 8}
        align="left"
        text={text}
        fontSize={fontSize}
        fontStyle="bold"
        fill={dynamicState.fill !== element.fill && dynamicState.fill !== 'transparent' ? dynamicState.fill : textColor}
      />
    </Group>
  );
};
