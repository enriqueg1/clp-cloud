import { NextRequest, NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase/client';
import { SCADAScreenLayout } from '@/types/scada';

// Default Demo Layouts stored in memory if DB is offline
const defaultDemoScreens: Record<string, SCADAScreenLayout> = {
  'demo-plant-01': {
    id: 'demo-plant-01',
    title: 'Visão Geral - Planta de Processamento 01',
    description: 'Monitoramento em tempo real do Tanque 101, Motor Principal e Sensores de Temperatura.',
    canvasConfig: {
      width: 1600,
      height: 900,
      backgroundColor: '#090d16',
      gridSize: 20,
      snapToGrid: true,
      showGrid: true,
    },
    elements: [
      {
        id: 'tank-1',
        type: 'tank',
        name: 'Silo de Grãos 101',
        x: 100,
        y: 120,
        width: 220,
        height: 380,
        rotation: 0,
        zIndex: 1,
        fill: '#1e293b',
        liquidColor: '#3b82f6',
        stroke: '#475569',
        strokeWidth: 3,
        opacity: 1,
        binding: {
          tagName: 'TANK_101_LEVEL',
          minRange: 0,
          maxRange: 100,
          unit: '%',
        },
        conditionals: [
          { id: 'c1', field: 'value', operator: '<', targetValue: 15, action: 'change_color', color: '#eab308' },
          { id: 'c2', field: 'value', operator: '>', targetValue: 90, action: 'change_color', color: '#ef4444' },
        ],
      },
      {
        id: 'pipe-1',
        type: 'pipe',
        name: 'Tubulação Principal',
        x: 320,
        y: 430,
        width: 280,
        height: 24,
        rotation: 0,
        zIndex: 0,
        fill: '#334155',
        stroke: '#0284c7',
        strokeWidth: 2,
        opacity: 1,
        orientation: 'horizontal',
        binding: {
          tagName: 'VALVE_01_STATE',
        },
      },
      {
        id: 'motor-1',
        type: 'motor',
        name: 'Motor Exaustor 01',
        x: 600,
        y: 360,
        width: 160,
        height: 160,
        rotation: 0,
        zIndex: 2,
        fill: '#334155',
        stroke: '#64748b',
        strokeWidth: 3,
        opacity: 1,
        binding: {
          tagName: 'MOTOR_01_SPEED',
          unit: 'RPM',
        },
        conditionals: [
          { id: 'm1', field: 'value', operator: '>', targetValue: 100, action: 'rotate', speedMultiplier: 1 },
          { id: 'm2', field: 'value', operator: '>', targetValue: 3000, action: 'change_color', color: '#ef4444' },
        ],
      },
      {
        id: 'status-1',
        type: 'status_light',
        name: 'Sinaleiro de Alarme',
        x: 660,
        y: 300,
        width: 40,
        height: 40,
        rotation: 0,
        zIndex: 3,
        fill: '#22c55e',
        stroke: '#15803d',
        strokeWidth: 2,
        opacity: 1,
        binding: {
          tagName: 'MOTOR_01_STATUS',
        },
        conditionals: [
          { id: 's1', field: 'value', operator: '==', targetValue: 1, action: 'change_color', color: '#22c55e' },
          { id: 's2', field: 'value', operator: '==', targetValue: 0, action: 'change_color', color: '#ef4444' },
        ],
      },
      {
        id: 'text-1',
        type: 'dynamic_text',
        name: 'Label Nível Silo',
        x: 120,
        y: 520,
        width: 180,
        height: 40,
        rotation: 0,
        zIndex: 4,
        fill: '#0f172a',
        stroke: '#334155',
        strokeWidth: 1,
        opacity: 1,
        fontSize: 20,
        textColor: '#38bdf8',
        text: 'Nível: {val} %',
        binding: {
          tagName: 'TANK_101_LEVEL',
          format: 'Nível: {val} %',
        },
      },
      {
        id: 'text-2',
        type: 'dynamic_text',
        name: 'Label RPM Motor',
        x: 600,
        y: 530,
        width: 160,
        height: 40,
        rotation: 0,
        zIndex: 4,
        fill: '#0f172a',
        stroke: '#334155',
        strokeWidth: 1,
        opacity: 1,
        fontSize: 18,
        textColor: '#a855f7',
        text: '{val} RPM',
        binding: {
          tagName: 'MOTOR_01_SPEED',
          format: '{val} RPM',
        },
      },
      {
        id: 'chart-1',
        type: 'trend_chart',
        name: 'Tendência Temperatura Reator',
        x: 840,
        y: 120,
        width: 650,
        height: 420,
        rotation: 0,
        zIndex: 5,
        fill: '#0f172a',
        stroke: '#334155',
        strokeWidth: 2,
        opacity: 1,
        binding: {
          tagName: 'REACTOR_TEMP',
          unit: '°C',
        },
      },
    ],
  },
};

// Global in-memory storage fallback
let inMemoryScreens = { ...defaultDemoScreens };

export async function GET() {
  try {
    const { data, error } = await supabase.from('screens').select('id, title, description, is_public, created_at, updated_at');
    if (error || !data || data.length === 0) {
      const list = Object.values(inMemoryScreens).map((s) => ({
        id: s.id,
        title: s.title,
        description: s.description,
        is_public: true,
        updated_at: s.updatedAt || new Date().toISOString(),
      }));
      return NextResponse.json(list);
    }
    return NextResponse.json(data);
  } catch {
    const list = Object.values(inMemoryScreens).map((s) => ({
      id: s.id,
      title: s.title,
      description: s.description,
      is_public: true,
      updated_at: s.updatedAt || new Date().toISOString(),
    }));
    return NextResponse.json(list);
  }
}

export async function POST(req: NextRequest) {
  try {
    const body: SCADAScreenLayout = await req.json();
    const id = body.id || `screen-${Date.now()}`;
    const screenData: SCADAScreenLayout = {
      ...body,
      id,
      updatedAt: new Date().toISOString(),
    };

    inMemoryScreens[id] = screenData;

    try {
      await supabase.from('screens').upsert({
        id,
        title: body.title || 'Sem título',
        description: body.description || '',
        layout_json: screenData,
        is_public: true,
      });
    } catch (e) {
      console.warn('Supabase offline, using memory storage', e);
    }

    return NextResponse.json({ success: true, screen: screenData });
  } catch (err) {
    return NextResponse.json({ error: String(err) }, { status: 500 });
  }
}

export { inMemoryScreens };
