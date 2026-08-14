'use client';

import React from 'react';
import { Group, Line, Arrow } from 'react-konva';
import { SCADAElement, TelemetryPoint } from '@/types/scada';
import { evaluateElementDynamicState } from '@/lib/scada/rule-engine';

interface LineShapeProps {
  element: SCADAElement;
  telemetry: Record<string, TelemetryPoint>;
}

export const LineShape: React.FC<LineShapeProps> = ({ element, telemetry }) => {
  const dynamicState = evaluateElementDynamicState(element, telemetry);
  const { width, height, strokeWidth = 3, dashStyle = 'solid', lineEnds = 'none' } = element;

  const points = element.points || [0, height / 2, width, height / 2];

  let dash: number[] | undefined = undefined;
  if (dashStyle === 'dashed') {
    dash = [10, 6];
  } else if (dashStyle === 'dotted') {
    dash = [3, 4];
  }

  const strokeColor = dynamicState.stroke || element.stroke || '#ffffff';

  if (lineEnds === 'arrowEnd' || lineEnds === 'arrowBoth') {
    return (
      <Group width={width} height={height}>
        <Arrow
          points={points}
          stroke={strokeColor}
          strokeWidth={strokeWidth}
          fill={strokeColor}
          dash={dash}
          pointerLength={8}
          pointerWidth={8}
        />
      </Group>
    );
  }

  return (
    <Group width={width} height={height}>
      <Line
        points={points}
        stroke={strokeColor}
        strokeWidth={strokeWidth}
        dash={dash}
        lineCap="round"
        lineJoin="round"
      />
    </Group>
  );
};
