'use client';

import React from 'react';
import { Rect, Circle, Group } from 'react-konva';
import { SCADAElement, TelemetryPoint } from '@/types/scada';
import { SiloTankShape } from './SiloTankShape';
import { MotorShape } from './MotorShape';
import { StatusLightShape } from './StatusLightShape';
import { PipeShape } from './PipeShape';
import { DynamicTextShape } from './DynamicTextShape';
import { StaticTextShape } from './StaticTextShape';
import { LineShape } from './LineShape';
import { ArcShape } from './ArcShape';
import { VerticalGaugeShape } from './VerticalGaugeShape';
import { HorizontalGaugeShape } from './HorizontalGaugeShape';
import { RadialGaugeShape } from './RadialGaugeShape';
import { CustomSvgRenderer } from './CustomSvgRenderer';
import { evaluateElementDynamicState } from '@/lib/scada/rule-engine';

interface SCADAElementRendererProps {
  element: SCADAElement;
  telemetry: Record<string, TelemetryPoint>;
  isSelected?: boolean;
}

export const SCADAElementRenderer: React.FC<SCADAElementRendererProps> = ({
  element,
  telemetry,
  isSelected,
}) => {
  const dynamicState = evaluateElementDynamicState(element, telemetry);

  if (element.groupedChildren && element.groupedChildren.length > 0) {
    let initialMinX = Infinity;
    let initialMinY = Infinity;
    element.groupedChildren.forEach((child) => {
      initialMinX = Math.min(initialMinX, child.x);
      initialMinY = Math.min(initialMinY, child.y);
    });

    return (
      <Group width={element.width} height={element.height}>
        {/* Invisible hit rect so the group can be dragged/clicked anywhere inside its bounding box */}
        <Rect x={0} y={0} width={element.width} height={element.height} fill="rgba(0,0,0,0.001)" />
        {element.groupedChildren.map((child) => {
          const relX = child.x - (initialMinX === Infinity ? element.x : initialMinX);
          const relY = child.y - (initialMinY === Infinity ? element.y : initialMinY);
          return (
            <Group key={child.id} x={relX} y={relY} rotation={child.rotation || 0}>
              <SCADAElementRenderer element={child} telemetry={telemetry} />
            </Group>
          );
        })}
      </Group>
    );
  }

  switch (element.type) {
    case 'image_symbol':
    case 'custom_svg':
    case 'polygon':
      return <CustomSvgRenderer element={element} telemetry={telemetry} />;

    case 'static_text':
      return <StaticTextShape element={element} telemetry={telemetry} />;

    case 'vertical_gauge':
      return <VerticalGaugeShape element={element} telemetry={telemetry} />;

    case 'horizontal_gauge':
      return <HorizontalGaugeShape element={element} telemetry={telemetry} />;

    case 'radial_gauge':
      return <RadialGaugeShape element={element} telemetry={telemetry} />;

    case 'line':
      return <LineShape element={element} telemetry={telemetry} />;

    case 'arc':
      return <ArcShape element={element} telemetry={telemetry} />;

    case 'tank':
      return <SiloTankShape element={element} telemetry={telemetry} isSelected={isSelected} />;

    case 'motor':
      return <MotorShape element={element} telemetry={telemetry} />;

    case 'status_light':
      return <StatusLightShape element={element} telemetry={telemetry} />;

    case 'pipe':
      return <PipeShape element={element} telemetry={telemetry} />;

    case 'dynamic_text':
      return <DynamicTextShape element={element} telemetry={telemetry} />;

    case 'circle':
      return (
        <Circle
          x={element.width / 2}
          y={element.height / 2}
          radius={Math.min(element.width, element.height) / 2}
          fill={dynamicState.fill || element.fill}
          stroke={dynamicState.stroke || element.stroke}
          strokeWidth={element.strokeWidth}
          opacity={element.opacity}
        />
      );

    case 'rectangle':
    default:
      return (
        <Rect
          x={0}
          y={0}
          width={element.width}
          height={element.height}
          fill={dynamicState.fill || element.fill}
          stroke={dynamicState.stroke || element.stroke}
          strokeWidth={element.strokeWidth}
          opacity={element.opacity}
          cornerRadius={4}
        />
      );
  }
};
