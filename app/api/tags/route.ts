import { NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase/client';
import { TagDefinition } from '@/types/scada';

const mockTags: TagDefinition[] = [
  { id: '1', tag_name: 'MOTOR_01_SPEED', description: 'Velocidade do Motor 01', unit: 'RPM', min_value: 0, max_value: 3600, device_id: 'BD_TESTE' },
  { id: '2', tag_name: 'MOTOR_01_STATUS', description: 'Status Operativo Motor 01', unit: 'BOOL', min_value: 0, max_value: 1, device_id: 'BD_TESTE' },
  { id: '3', tag_name: 'MOTOR_01_CURRENT', description: 'Corrente Motor 01', unit: 'A', min_value: 0, max_value: 150, device_id: 'BD_TESTE' },
  { id: '4', tag_name: 'TANK_101_LEVEL', description: 'Nível Silo 101', unit: '%', min_value: 0, max_value: 100, device_id: 'BD_TESTE' },
  { id: '5', tag_name: 'VALVE_01_STATE', description: 'Estado Válvula 01', unit: 'STATE', min_value: 0, max_value: 1, device_id: 'BD_TESTE' },
  { id: '6', tag_name: 'REACTOR_TEMP', description: 'Temperatura Reator', unit: '°C', min_value: 0, max_value: 200, device_id: 'BD_TESTE' },
];

export async function GET() {
  try {
    const { data, error } = await supabase.from('tags').select('*').order('tag_name');
    if (error || !data || data.length === 0) {
      return NextResponse.json(mockTags);
    }
    return NextResponse.json(data);
  } catch {
    return NextResponse.json(mockTags);
  }
}
