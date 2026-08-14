'use client';

import React from 'react';
import { Group, Arc } from 'react-konva';
import { SCADAElement, TelemetryPoint } from '@/types/scada';
import { evaluateElementDynamicState } from '@/lib/scada/rule-engine';

interface ArcShapeProps {
  element: SCADAElement;
  telemetry: Record<string, TelemetryPoint>;
}

export const ArcShape: React.FC<ArcShapeProps> = ({ element, telemetry }) => {
  const dynamicState = evaluateElementDynamicState(element, telemetry);
  const { width, height, strokeWidth = 3, dashStyle = 'solid' } = element;

  const cx = width / 2;
  const cy = height / 2;
  const outerRadius = Math.min(width, height) / 2 - 4;
  const innerRadius = Math.max(0, outerRadius - strokeWidth);

  let dash: number[] | undefined = undefined;
  if (dashStyle === 'dashed') {
    dash = [10, 6];
  } else if (dashStyle === 'dotted') {
    dash = [3, 4];
  }

  const strokeColor = dynamicState.stroke || element.stroke || '#ffffff';

  return (
    <Group width={width} height={height}>
      <Arc
        x={cx}
        y={cy}
        innerRadius={innerRadius}
        outerRadius={outerRadius}
        angle={120}
        rotation={180}
        fill={strokeColor}
        stroke={strokeColor}
        strokeWidth={1}
        dash={dash}
      />
    </Group>
  );
};
