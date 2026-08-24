import { SCADAElement, TelemetryPoint, ConditionalRule } from '@/types/scada';

export interface DynamicElementProps {
  fill: string;
  stroke: string;
  isRotating: boolean;
  rotationSpeed: number;
  isBlinking: boolean;
  displayValue: string | number;
  fillRatio: number; // 0 to 1 for tanks/silos
}

export function evaluateElementDynamicState(
  element: SCADAElement,
  telemetry: Record<string, TelemetryPoint>
): DynamicElementProps {
  let fill = element.fill;
  let stroke = element.stroke;
  let isRotating = false;
  let rotationSpeed = 1;
  let isBlinking = false;
  let displayValue: string | number = '--';
  let fillRatio = 0.5;

  const binding = element.binding;
  if (binding?.tagName && telemetry[binding.tagName]) {
    const rawVal = telemetry[binding.tagName].value;
    displayValue = rawVal;

    // Calculate tank fill ratio
    const min = binding.minRange ?? 0;
    const max = binding.maxRange ?? 100;
    fillRatio = Math.max(0, Math.min(1, (rawVal - min) / (max - min || 1)));

    // Format text
    if (element.type === 'dynamic_text') {
      if (binding.format) {
        displayValue = binding.format.replace('{val}', String(rawVal));
      } else {
        displayValue = `${rawVal} ${binding.unit || ''}`.trim();
      }
    }

    // Evaluate Conditionals
    if (element.conditionals && element.conditionals.length > 0) {
      element.conditionals.forEach((rule: ConditionalRule) => {
        let match = false;
        const target = rule.targetValue;

        switch (rule.operator) {
          case '>':
            match = rawVal > Number(target);
            break;
          case '>=':
            match = rawVal >= Number(target);
            break;
          case '<':
            match = rawVal < Number(target);
            break;
          case '<=':
            match = rawVal <= Number(target);
            break;
          case '==':
            match = String(rawVal) === String(target) || rawVal === target;
            break;
          case '!=':
            match = String(rawVal) !== String(target);
            break;
        }

        if (match) {
          if (rule.action === 'change_color' && rule.color) {
            fill = rule.color;
          } else if (rule.action === 'rotate') {
            isRotating = true;
            rotationSpeed = rule.speedMultiplier || 1;
          } else if (rule.action === 'blink') {
            isBlinking = true;
          }
        }
      });
    }
  } else if (element.type === 'dynamic_text') {
    displayValue = element.text || '--';
  }

  return {
    fill,
    stroke,
    isRotating,
    rotationSpeed,
    isBlinking,
    displayValue,
    fillRatio,
  };
}

export function evaluatePartDynamicColor(
  part: import('@/types/scada').ShapePartConfig,
  telemetry: Record<string, TelemetryPoint>
): { fill: string; stroke?: string } {
  let fill = part.fillColor || part.defaultFill;
  let stroke = part.strokeColor || part.defaultStroke;

  if (part.tagName && telemetry[part.tagName]) {
    const rawVal = telemetry[part.tagName].value;

    if (part.multistateRules && part.multistateRules.length > 0) {
      part.multistateRules.forEach((rule) => {
        let match = false;
        const target = rule.value;

        switch (rule.condition) {
          case 'gt':
            match = Number(rawVal) > Number(target);
            break;
          case '>=':
            match = Number(rawVal) >= Number(target);
            break;
          case 'lt':
            match = Number(rawVal) < Number(target);
            break;
          case '<=':
            match = Number(rawVal) <= Number(target);
            break;
          case 'eq':
          case '==':
            match = String(rawVal) === String(target) || rawVal === target;
            break;
          case '!=':
            match = String(rawVal) !== String(target);
            break;
          case 'between':
            if (rule.secondValue !== undefined) {
              match = Number(rawVal) >= Number(target) && Number(rawVal) <= Number(rule.secondValue);
            }
            break;
        }

        if (match && rule.fillColor) {
          fill = rule.fillColor;
        }
      });
    }
  }

  return { fill, stroke };
}

