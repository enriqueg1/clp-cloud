'use client';

import React from 'react';
import { Group, Rect, Line, Text } from 'react-konva';
import { SCADAElement, TelemetryPoint } from '@/types/scada';
import { evaluateElementDynamicState } from '@/lib/scada/rule-engine';

interface SiloTankShapeProps {
  element: SCADAElement;
  telemetry: Record<string, TelemetryPoint>;
  isSelected?: boolean;
}

export const SiloTankShape: React.FC<SiloTankShapeProps> = ({ element, telemetry }) => {
  const dynamicState = evaluateElementDynamicState(element, telemetry);
  const { width, height, liquidColor = '#3b82f6' } = element;
  
  const tankTopHeight = height * 0.15;
  const tankBottomHeight = height * 0.15;
  const bodyHeight = height * 0.7;
  
  // Calculate Liquid Height
  const liquidHeight = bodyHeight * dynamicState.fillRatio;
  const liquidY = tankTopHeight + (bodyHeight - liquidHeight);

  const percentText = `${Math.round(dynamicState.fillRatio * 100)}%`;

  return (
    <Group width={width} height={height}>
      {/* Background Shell */}
      <Rect
        x={0}
        y={tankTopHeight}
        width={width}
        height={bodyHeight}
        fill={element.fill || '#1e293b'}
        stroke={dynamicState.stroke || element.stroke}
        strokeWidth={element.strokeWidth}
        cornerRadius={4}
      />

      {/* Tank Top Cone */}
      <Line
        points={[0, tankTopHeight, width / 2, 0, width, tankTopHeight]}
        closed
        fill={element.fill || '#1e293b'}
        stroke={dynamicState.stroke || element.stroke}
        strokeWidth={element.strokeWidth}
      />

      {/* Tank Bottom Hopper */}
      <Line
        points={[0, tankTopHeight + bodyHeight, width / 2, height, width, tankTopHeight + bodyHeight]}
        closed
        fill={element.fill || '#1e293b'}
        stroke={dynamicState.stroke || element.stroke}
        strokeWidth={element.strokeWidth}
      />

      {/* Dynamic Liquid Level Fill */}
      {liquidHeight > 0 && (
        <Rect
          x={4}
          y={liquidY}
          width={width - 8}
          height={liquidHeight}
          fill={dynamicState.fill !== element.fill ? dynamicState.fill : liquidColor}
          opacity={0.85}
          cornerRadius={2}
        />
      )}

      {/* Level Graduation Lines */}
      {[0.25, 0.5, 0.75].map((level, i) => (
        <Line
          key={i}
          points={[width - 15, tankTopHeight + bodyHeight * (1 - level), width - 5, tankTopHeight + bodyHeight * (1 - level)]}
          stroke="#94a3b8"
          strokeWidth={1.5}
        />
      ))}

      {/* Level Percent Label */}
      <Rect
        x={width / 2 - 30}
        y={tankTopHeight + bodyHeight / 2 - 12}
        width={60}
        height={24}
        fill="#0f172a"
        cornerRadius={4}
        opacity={0.9}
      />
      <Text
        x={width / 2 - 30}
        y={tankTopHeight + bodyHeight / 2 - 7}
        width={60}
        align="center"
        text={percentText}
        fontSize={13}
        fontStyle="bold"
        fill="#38bdf8"
      />
    </Group>
  );
};
