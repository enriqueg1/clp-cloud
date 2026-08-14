'use client';

import React, { useEffect, useRef } from 'react';
import { Group, Circle, Rect, Line, Text } from 'react-konva';
import Konva from 'konva';
import { SCADAElement, TelemetryPoint } from '@/types/scada';
import { evaluateElementDynamicState } from '@/lib/scada/rule-engine';

interface MotorShapeProps {
  element: SCADAElement;
  telemetry: Record<string, TelemetryPoint>;
}

export const MotorShape: React.FC<MotorShapeProps> = ({ element, telemetry }) => {
  const dynamicState = evaluateElementDynamicState(element, telemetry);
  const { width, height } = element;
  const cx = width / 2;
  const cy = height / 2;
  const radius = Math.min(width, height) * 0.38;

  const bladesGroupRef = useRef<Konva.Group>(null);

  useEffect(() => {
    let anim: Konva.Animation | null = null;
    if (dynamicState.isRotating && bladesGroupRef.current) {
      anim = new Konva.Animation((frame) => {
        if (!frame || !bladesGroupRef.current) return;
        const angleDiff = (frame.timeDiff * 0.3 * dynamicState.rotationSpeed) % 360;
        bladesGroupRef.current.rotate(angleDiff);
      }, bladesGroupRef.current.getLayer());

      anim.start();
    } else if (bladesGroupRef.current) {
      bladesGroupRef.current.rotation(0);
    }

    return () => {
      if (anim) anim.stop();
    };
  }, [dynamicState.isRotating, dynamicState.rotationSpeed]);

  return (
    <Group width={width} height={height}>
      {/* Motor Base Feet */}
      <Rect
        x={cx - radius * 1.1}
        y={cy + radius * 0.7}
        width={radius * 2.2}
        height={radius * 0.35}
        fill="#1e293b"
        stroke="#475569"
        strokeWidth={2}
        cornerRadius={3}
      />

      {/* Main Motor Casing */}
      <Circle
        x={cx}
        y={cy}
        radius={radius}
        fill={dynamicState.fill || element.fill || '#334155'}
        stroke={dynamicState.stroke || element.stroke || '#64748b'}
        strokeWidth={element.strokeWidth || 3}
      />

      {/* Inner Shaft Hub */}
      <Circle
        x={cx}
        y={cy}
        radius={radius * 0.3}
        fill="#0f172a"
        stroke="#94a3b8"
        strokeWidth={1.5}
      />

      {/* Rotating Fan Blades */}
      <Group ref={bladesGroupRef} x={cx} y={cy}>
        {[0, 120, 240].map((angle, i) => (
          <Line
            key={i}
            points={[0, 0, Math.cos((angle * Math.PI) / 180) * (radius * 0.75), Math.sin((angle * Math.PI) / 180) * (radius * 0.75)]}
            stroke={dynamicState.isRotating ? '#38bdf8' : '#64748b'}
            strokeWidth={4}
            lineCap="round"
          />
        ))}
      </Group>

      {/* Motor Symbol Label "M" */}
      <Text
        x={cx - 10}
        y={cy - 8}
        text="M"
        fontSize={16}
        fontStyle="bold"
        fill="#f8fafc"
      />
    </Group>
  );
};
