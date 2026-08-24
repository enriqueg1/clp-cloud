export type SCADAElementType =
  | 'rectangle'
  | 'circle'
  | 'line'
  | 'arc'
  | 'polygon'
  | 'pipe'
  | 'tank'
  | 'motor'
  | 'status_light'
  | 'static_text'
  | 'dynamic_text'
  | 'vertical_gauge'
  | 'horizontal_gauge'
  | 'radial_gauge'
  | 'trend_chart'
  | 'bar_chart'
  | 'image_symbol'
  | 'custom_svg';

export interface ConditionalRule {
  id: string;
  field: 'value' | 'status';
  operator: '>' | '>=' | '<' | '<=' | '==' | '!=';
  targetValue: number | boolean | string;
  action: 'change_color' | 'blink' | 'rotate' | 'change_fill';
  color?: string;
  speedMultiplier?: number;
}

export interface DataBinding {
  tagName?: string;
  minRange?: number;
  maxRange?: number;
  unit?: string;
  format?: string; // ex: "{val} RPM" ou "{val} °C"
}

export type FlipMode = 'none' | 'horizontal' | 'vertical' | 'both';

export interface PenConfig {
  id: string;
  tagName: string;
  label?: string;
  color: string;
  thickness: number;
  style?: 'solid' | 'dashed' | 'dotted';
  marker?: 'none' | 'circle' | 'square' | 'triangle';
  unit?: string;
  minRange?: number;
  maxRange?: number;
}

export interface SCADAElement {
  id: string;
  type: SCADAElementType;
  name: string;
  x: number;
  y: number;
  width: number;
  height: number;
  rotation: number;
  zIndex: number;
  fill: string;
  flip?: FlipMode;
  stroke: string;
  strokeWidth: number;
  opacity: number;
  
  // Symbol Library Props
  symbolCategory?: string;
  symbolId?: string;
  svgPath?: string; // SVG path data or multi-paths
  viewBox?: string;
  imageSrc?: string; // Data URL for imported bitmap/vector images
  
  // Custom Line & Shape Props (Estilo PI Vision)
  dashStyle?: 'solid' | 'dashed' | 'dotted';
  lineEnds?: 'none' | 'arrowStart' | 'arrowEnd' | 'arrowBoth';
  navigationUrl?: string;
  points?: number[]; // Para linhas e polígonos [x1, y1, x2, y2]
  
  // Custom Element Props
  text?: string; // Usado para Texto Estático e Rótulos
  fontSize?: number;
  fontFamily?: string;
  textColor?: string;
  liquidColor?: string; // Tanque / Medidores
  orientation?: 'horizontal' | 'vertical'; // Tubo
  
  // Data Binding & Conditioning (Multi-State)
  binding?: DataBinding;
  conditionals?: ConditionalRule[];
  
  // Trend Chart Multi-Pen / Traces Props
  pens?: PenConfig[];
}

export interface CanvasConfig {
  width: number;
  height: number;
  backgroundColor: string;
  gridSize: number;
  snapToGrid: boolean;
  showGrid: boolean;
  showGuide?: boolean;
  guideSpacing?: number;
  zoom?: number;
}

export interface SCADAScreenLayout {
  id: string;
  title: string;
  description?: string;
  elements: SCADAElement[];
  canvasConfig: CanvasConfig;
  updatedAt?: string;
}

export interface TagDefinition {
  id: string;
  tag_name: string;
  description: string;
  unit: string;
  min_value: number;
  max_value: number;
  device_id: string;
}

export interface TelemetryPoint {
  tag_name: string;
  value: number;
  timestamp: string;
  quality?: 'GOOD' | 'BAD' | 'UNCERTAIN';
}

export interface HistoricalTelemetryPoint {
  time: string;
  value: number;
}
