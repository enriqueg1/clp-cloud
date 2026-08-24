import { SymbolCategory } from './symbol-library';
import { ShapePartConfig } from '@/types/scada';

export interface MultiPartSymbol {
  id: string;
  name: string;
  nameEn: string;
  category: string;
  svgPath: string;
  viewBox: string;
  defaultWidth: number;
  defaultHeight: number;
  subType?: 'grouped_svg';
  parts?: Record<string, ShapePartConfig>;
}

export interface MultiPartSymbolCategory {
  id: string;
  title: string;
  symbols: MultiPartSymbol[];
}

export const SPECIALIZED_INDUSTRIAL_SYMBOLS: MultiPartSymbolCategory[] = [
  {
    id: 'britagem_mineracao',
    title: 'Britagem & Mineração (5)',
    symbols: [
      {
        id: 'pid-jaw-crusher',
        name: 'Britador de Mandíbula',
        nameEn: 'Jaw Crusher',
        category: 'Britagem & Mineração',
        subType: 'grouped_svg',
        svgPath: 'M 15 20 L 85 20 L 70 80 L 30 80 Z M 22 25 L 32 75 M 78 25 L 48 70 M 65 40 L 45 55 L 60 70 M 80 40 m -15,0 a 15,15 0 1,0 30,0 a 15,15 0 1,0 -30,0 M 80 40 m -5,0 a 5,5 0 1,0 10,0 a 5,5 0 1,0 -10,0 M 80 25 L 80 55 M 65 40 L 95 40 M 69 29 L 91 51 M 69 51 L 91 29',
        viewBox: '0 0 100 100',
        defaultWidth: 100,
        defaultHeight: 90,
        parts: {
          housing: {
            partId: 'housing',
            label: 'Carcaça Principal',
            defaultFill: '#0284c7',
            svgPath: 'M 15 20 L 85 20 L 70 80 L 30 80 Z',
          },
          jaw: {
            partId: 'jaw',
            label: 'Mandíbula Oscilante',
            defaultFill: '#38bdf8',
            svgPath: 'M 22 25 L 32 75 M 78 25 L 48 70 M 65 40 L 45 55 L 60 70',
          },
          flywheel: {
            partId: 'flywheel',
            label: 'Volante de Inércia',
            defaultFill: '#f59e0b',
            svgPath: 'M 80 40 m -15,0 a 15,15 0 1,0 30,0 a 15,15 0 1,0 -30,0 M 80 40 m -5,0 a 5,5 0 1,0 10,0 a 5,5 0 1,0 -10,0 M 80 25 L 80 55 M 65 40 L 95 40 M 69 29 L 91 51 M 69 51 L 91 29',
          },
        },
      },
      {
        id: 'pid-cone-crusher',
        name: 'Britador Cônico',
        nameEn: 'Cone Crusher',
        category: 'Britagem & Mineração',
        subType: 'grouped_svg',
        svgPath: 'M 30 8 L 70 8 L 64 20 L 36 20 Z M 20 23 L 80 23 L 68 72 L 32 72 Z M 50 28 L 63 65 L 37 65 Z M 15 72 L 85 72 L 85 88 L 75 88 L 75 78 L 25 78 L 25 88 L 15 88 Z M 50 65 L 50 82 M 35 30 L 28 62 M 65 30 L 72 62',
        viewBox: '0 0 100 100',
        defaultWidth: 90,
        defaultHeight: 100,
        parts: {
          hopper: {
            partId: 'hopper',
            label: 'Tremonha de Alimentação',
            defaultFill: '#64748b',
            svgPath: 'M 30 8 L 70 8 L 64 20 L 36 20 Z',
          },
          casing: {
            partId: 'casing',
            label: 'Carcaça Cônica',
            defaultFill: '#0284c7',
            svgPath: 'M 20 23 L 80 23 L 68 72 L 32 72 Z',
          },
          mantle: {
            partId: 'mantle',
            label: 'Manto / Cone Central',
            defaultFill: '#f59e0b',
            svgPath: 'M 50 28 L 63 65 L 37 65 Z',
          },
          base: {
            partId: 'base',
            label: 'Estrutura Base Inferior',
            defaultFill: '#334155',
            svgPath: 'M 15 72 L 85 72 L 85 88 L 75 88 L 75 78 L 25 78 L 25 88 L 15 88 Z M 50 65 L 50 82',
          },
        },
      },
      {
        id: 'pid-vibrating-screen',
        name: 'Peneira Vibratória',
        nameEn: 'Vibrating Screen',
        category: 'Britagem & Mineração',
        subType: 'grouped_svg',
        svgPath: 'M 15 25 L 80 10 L 90 55 L 25 70 Z M 20 37 L 83 23 M 23 50 L 86 36 M 22 70 L 18 76 L 26 82 L 18 88 L 22 94 M 87 56 L 83 62 L 91 68 L 83 74 L 87 80 M 52 40 m -10,0 a 10,10 0 1,0 20,0 a 10,10 0 1,0 -20,0 M 52 40 m -4,0 a 4,4 0 1,0 8,0 a 4,4 0 1,0 -8,0 M 38 25 L 32 18 M 65 18 L 59 12 M 75 20 L 82 14',
        viewBox: '0 0 100 100',
        defaultWidth: 110,
        defaultHeight: 90,
        parts: {
          screen_box: {
            partId: 'screen_box',
            label: 'Caixa da Peneira',
            defaultFill: '#0284c7',
            svgPath: 'M 15 25 L 80 10 L 90 55 L 25 70 Z',
          },
          meshes: {
            partId: 'meshes',
            label: 'Malhas de Peneiramento',
            defaultFill: '#38bdf8',
            svgPath: 'M 20 37 L 83 23 M 23 50 L 86 36',
          },
          vibrator: {
            partId: 'vibrator',
            label: 'Vibrador Excêntrico',
            defaultFill: '#ef4444',
            svgPath: 'M 52 40 m -10,0 a 10,10 0 1,0 20,0 a 10,10 0 1,0 -20,0 M 52 40 m -4,0 a 4,4 0 1,0 8,0 a 4,4 0 1,0 -8,0',
          },
          springs: {
            partId: 'springs',
            label: 'Molas de Suporte',
            defaultFill: '#64748b',
            svgPath: 'M 22 70 L 18 76 L 26 82 L 18 88 L 22 94 M 87 56 L 83 62 L 91 68 L 83 74 L 87 80',
          },
        },
      },
      {
        id: 'pid-conveyor-belt',
        name: 'Correia Transportadora',
        nameEn: 'Conveyor Belt',
        category: 'Britagem & Mineração',
        subType: 'grouped_svg',
        svgPath: 'M 15 50 m -12,0 a 12,12 0 1,0 24,0 a 12,12 0 1,0 -24,0 M 85 50 m -12,0 a 12,12 0 1,0 24,0 a 12,12 0 1,0 -24,0 M 15 38 L 85 38 M 15 62 L 85 62 M 35 44 m -4,0 a 4,4 0 1,0 8,0 a 4,4 0 1,0 -8,0 M 50 44 m -4,0 a 4,4 0 1,0 8,0 a 4,4 0 1,0 -8,0 M 65 44 m -4,0 a 4,4 0 1,0 8,0 a 4,4 0 1,0 -8,0 M 15 62 L 15 88 M 85 62 L 85 88 M 35 62 L 35 80 M 65 62 L 65 80 M 15 80 L 85 80',
        viewBox: '0 0 100 100',
        defaultWidth: 120,
        defaultHeight: 70,
        parts: {
          belt: {
            partId: 'belt',
            label: 'Lona da Correia',
            defaultFill: '#1e293b',
            svgPath: 'M 15 38 L 85 38 M 15 62 L 85 62',
          },
          pulleys: {
            partId: 'pulleys',
            label: 'Tambor Tracionador e Cauda',
            defaultFill: '#0284c7',
            svgPath: 'M 15 50 m -12,0 a 12,12 0 1,0 24,0 a 12,12 0 1,0 -24,0 M 85 50 m -12,0 a 12,12 0 1,0 24,0 a 12,12 0 1,0 -24,0',
          },
          idlers: {
            partId: 'idlers',
            label: 'Roletes de Apoio',
            defaultFill: '#f59e0b',
            svgPath: 'M 35 44 m -4,0 a 4,4 0 1,0 8,0 a 4,4 0 1,0 -8,0 M 50 44 m -4,0 a 4,4 0 1,0 8,0 a 4,4 0 1,0 -8,0 M 65 44 m -4,0 a 4,4 0 1,0 8,0 a 4,4 0 1,0 -8,0',
          },
          structure: {
            partId: 'structure',
            label: 'Estrutura Suporte',
            defaultFill: '#475569',
            svgPath: 'M 15 62 L 15 88 M 85 62 L 85 88 M 35 62 L 35 80 M 65 62 L 65 80 M 15 80 L 85 80',
          },
        },
      },
      {
        id: 'pid-industrial-silo',
        name: 'Silo de Armazenamento',
        nameEn: 'Industrial Silo',
        category: 'Britagem & Mineração',
        subType: 'grouped_svg',
        svgPath: 'M 50 8 L 80 23 L 20 23 Z M 20 23 L 80 23 L 80 68 L 20 68 Z M 20 68 L 80 68 L 60 88 L 40 88 Z M 40 88 L 60 88 L 60 96 L 40 96 Z M 20 48 L 10 96 M 80 48 L 90 96 M 23 33 L 29 33 M 23 43 L 29 43 M 23 53 L 29 53 M 23 63 L 29 63',
        viewBox: '0 0 100 100',
        defaultWidth: 80,
        defaultHeight: 110,
        parts: {
          roof: {
            partId: 'roof',
            label: 'Teto Cônico',
            defaultFill: '#475569',
            svgPath: 'M 50 8 L 80 23 L 20 23 Z',
          },
          body: {
            partId: 'body',
            label: 'Corpo Cilíndrico (Nível)',
            defaultFill: '#0284c7',
            svgPath: 'M 20 23 L 80 23 L 80 68 L 20 68 Z',
          },
          cone: {
            partId: 'cone',
            label: 'Cone Inferior de Descarga',
            defaultFill: '#334155',
            svgPath: 'M 20 68 L 80 68 L 60 88 L 40 88 Z M 40 88 L 60 88 L 60 96 L 40 96 Z',
          },
          supports: {
            partId: 'supports',
            label: 'Suportes e Escadas',
            defaultFill: '#64748b',
            svgPath: 'M 20 48 L 10 96 M 80 48 L 90 96 M 23 33 L 29 33 M 23 43 L 29 43 M 23 53 L 29 53 M 23 63 L 29 63',
          },
        },
      },
    ],
  },
  {
    id: 'piroprocessamento_termica',
    title: 'Piroprocessamento & Térmica (4)',
    symbols: [
      {
        id: 'pid-rotary-kiln',
        name: 'Forno Rotativo',
        nameEn: 'Rotary Kiln',
        category: 'Piroprocessamento & Térmica',
        subType: 'grouped_svg',
        svgPath: 'M 10 32 L 85 22 L 88 52 L 13 62 Z M 28 25 L 36 24 L 39 59 L 31 60 Z M 62 20 L 70 19 L 73 54 L 65 55 Z M 28 65 m -4,0 a 4,4 0 1,0 8,0 a 4,4 0 1,0 -8,0 M 38 64 m -4,0 a 4,4 0 1,0 8,0 a 4,4 0 1,0 -8,0 M 62 60 m -4,0 a 4,4 0 1,0 8,0 a 4,4 0 1,0 -8,0 M 72 59 m -4,0 a 4,4 0 1,0 8,0 a 4,4 0 1,0 -8,0 M 88 37 L 98 37 M 88 37 C 82 32 80 42 75 37 C 80 47 84 40 88 37 M 45 15 C 55 10 60 15 55 22 M 58 20 L 55 22 L 53 17',
        viewBox: '0 0 100 100',
        defaultWidth: 140,
        defaultHeight: 80,
        parts: {
          cylinder: {
            partId: 'cylinder',
            label: 'Cilindro Tubular (Corpo)',
            defaultFill: '#0284c7',
            svgPath: 'M 10 32 L 85 22 L 88 52 L 13 62 Z',
          },
          tires: {
            partId: 'tires',
            label: 'Pistas de Rolamento (Tires)',
            defaultFill: '#f59e0b',
            svgPath: 'M 28 25 L 36 24 L 39 59 L 31 60 Z M 62 20 L 70 19 L 73 54 L 65 55 Z',
          },
          trunnions: {
            partId: 'trunnions',
            label: 'Rolos de Apoio (Trunnions)',
            defaultFill: '#475569',
            svgPath: 'M 28 65 m -4,0 a 4,4 0 1,0 8,0 a 4,4 0 1,0 -8,0 M 38 64 m -4,0 a 4,4 0 1,0 8,0 a 4,4 0 1,0 -8,0 M 62 60 m -4,0 a 4,4 0 1,0 8,0 a 4,4 0 1,0 -8,0 M 72 59 m -4,0 a 4,4 0 1,0 8,0 a 4,4 0 1,0 -8,0',
          },
          burner_flame: {
            partId: 'burner_flame',
            label: 'Chama do Queimador',
            defaultFill: '#ef4444',
            svgPath: 'M 88 37 L 98 37 M 88 37 C 82 32 80 42 75 37 C 80 47 84 40 88 37',
          },
        },
      },
      {
        id: 'pid-industrial-boiler',
        name: 'Caldeira Industrial',
        nameEn: 'Industrial Boiler',
        category: 'Piroprocessamento & Térmica',
        subType: 'grouped_svg',
        svgPath: 'M 15 25 L 75 25 L 75 85 L 15 85 Z M 25 35 m -8,0 a 8,8 0 1,0 16,0 a 8,8 0 1,0 -16,0 L 65 19 m -8,0 a 8,8 0 1,0 16,0 a 8,8 0 1,0 -16,0 Z M 25 79 m -6,0 a 6,6 0 1,0 12,0 a 6,6 0 1,0 -12,0 L 65 67 m -6,0 a 6,6 0 1,0 12,0 a 6,6 0 1,0 -12,0 Z M 32 35 L 32 67 M 40 35 L 40 67 M 48 35 L 48 67 M 56 35 L 56 67 M 64 35 L 64 67 M 60 25 L 60 8 L 70 8 L 70 25 Z M 62 5 Q 65 1 68 5 M 67 5 Q 70 1 73 5 M 35 85 L 35 96 L 55 96 L 55 85 Z',
        viewBox: '0 0 100 100',
        defaultWidth: 100,
        defaultHeight: 110,
        parts: {
          casing: {
            partId: 'casing',
            label: 'Corpo da Caldeira',
            defaultFill: '#0284c7',
            svgPath: 'M 15 25 L 75 25 L 75 85 L 15 85 Z',
          },
          steam_drum: {
            partId: 'steam_drum',
            label: 'Tubulão de Vapor Superior',
            defaultFill: '#38bdf8',
            svgPath: 'M 25 35 m -8,0 a 8,8 0 1,0 16,0 a 8,8 0 1,0 -16,0 L 65 19 m -8,0 a 8,8 0 1,0 16,0 a 8,8 0 1,0 -16,0 Z',
          },
          water_drum: {
            partId: 'water_drum',
            label: 'Tubulão de Água Inferior',
            defaultFill: '#0369a1',
            svgPath: 'M 25 79 m -6,0 a 6,6 0 1,0 12,0 a 6,6 0 1,0 -12,0 L 65 67 m -6,0 a 6,6 0 1,0 12,0 a 6,6 0 1,0 -12,0 Z',
          },
          tubes: {
            partId: 'tubes',
            label: 'Feixe Tubular Central',
            defaultFill: '#94a3b8',
            svgPath: 'M 32 35 L 32 67 M 40 35 L 40 67 M 48 35 L 48 67 M 56 35 L 56 67 M 64 35 L 64 67',
          },
          burner: {
            partId: 'burner',
            label: 'Queimador e Chaminé',
            defaultFill: '#ef4444',
            svgPath: 'M 60 25 L 60 8 L 70 8 L 70 25 Z M 35 85 L 35 96 L 55 96 L 55 85 Z',
          },
        },
      },
      {
        id: 'pid-heat-exchanger',
        name: 'Trocador de Calor (Casco e Tubos)',
        nameEn: 'Shell & Tube Heat Exchanger',
        category: 'Piroprocessamento & Térmica',
        subType: 'grouped_svg',
        svgPath: 'M 20 30 L 80 30 C 92 30 92 70 80 70 L 20 70 C 8 70 8 30 20 30 Z M 22 30 L 22 70 M 78 30 L 78 70 M 35 30 L 35 15 L 45 15 L 45 30 Z M 55 70 L 55 85 L 65 85 L 65 70 Z M 8 50 L 0 50 M 5 43 L 5 57 M 92 50 L 100 50 M 95 43 L 95 57 M 22 40 L 78 40 M 22 47 L 78 47 M 22 53 L 78 53 M 22 60 L 78 60 M 32 30 L 32 58 M 48 42 L 48 70 M 64 30 L 64 58',
        viewBox: '0 0 100 100',
        defaultWidth: 120,
        defaultHeight: 80,
        parts: {
          shell: {
            partId: 'shell',
            label: 'Casco Exterior',
            defaultFill: '#0284c7',
            svgPath: 'M 20 30 L 80 30 C 92 30 92 70 80 70 L 20 70 C 8 70 8 30 20 30 Z',
          },
          tubes: {
            partId: 'tubes',
            label: 'Feixe de Tubos Internos',
            defaultFill: '#38bdf8',
            svgPath: 'M 22 40 L 78 40 M 22 47 L 78 47 M 22 53 L 78 53 M 22 60 L 78 60',
          },
          baffles: {
            partId: 'baffles',
            label: 'Chicanas / Deflectores',
            defaultFill: '#f59e0b',
            svgPath: 'M 32 30 L 32 58 M 48 42 L 48 70 M 64 30 L 64 58',
          },
          nozzles: {
            partId: 'nozzles',
            label: 'Bocais de Entrada / Saída',
            defaultFill: '#475569',
            svgPath: 'M 35 30 L 35 15 L 45 15 L 45 30 Z M 55 70 L 55 85 L 65 85 L 65 70 Z',
          },
        },
      },
      {
        id: 'pid-preheater-cyclone',
        name: 'Ciclone Separador / Preaquecedor',
        nameEn: 'Preheater Cyclone',
        category: 'Piroprocessamento & Térmica',
        subType: 'grouped_svg',
        svgPath: 'M 25 25 L 75 25 L 75 55 L 25 55 Z M 43 5 L 43 35 L 57 35 L 57 5 Z M 38 5 L 62 5 M 10 25 L 25 25 L 25 40 L 10 35 Z M 10 25 L 10 35 M 25 55 L 75 55 L 56 88 L 44 88 Z M 40 88 L 60 88 L 60 96 L 40 96 Z M 38 92 L 62 92 M 50 35 Q 65 45 50 55 Q 35 65 50 75 Q 58 80 50 85',
        viewBox: '0 0 100 100',
        defaultWidth: 90,
        defaultHeight: 110,
        parts: {
          cyclone_body: {
            partId: 'cyclone_body',
            label: 'Corpo Cilíndrico Superior',
            defaultFill: '#0284c7',
            svgPath: 'M 25 25 L 75 25 L 75 55 L 25 55 Z',
          },
          cone: {
            partId: 'cone',
            label: 'Cone de Separação',
            defaultFill: '#0369a1',
            svgPath: 'M 25 55 L 75 55 L 56 88 L 44 88 Z',
          },
          top_duct: {
            partId: 'top_duct',
            label: 'Duto de Saída de Gases',
            defaultFill: '#64748b',
            svgPath: 'M 43 5 L 43 35 L 57 35 L 57 5 Z',
          },
          discharge: {
            partId: 'discharge',
            label: 'Válvula de Descarga Inferior',
            defaultFill: '#f59e0b',
            svgPath: 'M 40 88 L 60 88 L 60 96 L 40 96 Z',
          },
        },
      },
    ],
  },
  {
    id: 'moagem_mistura',
    title: 'Moagem & Mistura (3)',
    symbols: [
      {
        id: 'pid-ball-mill',
        name: 'Moinho de Bolas / Tubular',
        nameEn: 'Ball / Tube Mill',
        category: 'Moagem & Mistura',
        subType: 'grouped_svg',
        svgPath: 'M 25 25 L 75 25 L 75 75 L 25 75 Z M 25 25 L 12 38 L 12 62 L 25 75 Z M 12 42 L 2 42 L 2 58 L 12 58 Z M 75 25 L 88 38 L 88 62 L 75 75 Z M 88 42 L 98 42 L 98 58 L 88 58 Z M 46 20 L 54 20 L 54 80 L 46 80 Z M 46 20 L 46 16 L 54 16 L 54 20 M 46 80 L 46 84 L 54 84 L 54 80 M 5 58 L 14 58 L 16 75 L 3 75 Z M 86 58 L 95 58 L 97 75 L 84 75 Z M 32 60 m -3,0 a 3,3 0 1,0 6,0 a 3,3 0 1,0 -6,0 M 40 64 m -3.5,0 a 3.5,3.5 0 1,0 7,0 a 3.5,3.5 0 1,0 -7,0 M 60 62 m -3,0 a 3,3 0 1,0 6,0 a 3,3 0 1,0 -6,0 M 68 65 m -4,0 a 4,4 0 1,0 8,0 a 4,4 0 1,0 -8,0',
        viewBox: '0 0 100 100',
        defaultWidth: 130,
        defaultHeight: 80,
        parts: {
          shell: {
            partId: 'shell',
            label: 'Corpo Cilíndrico do Moinho',
            defaultFill: '#0284c7',
            svgPath: 'M 25 25 L 75 25 L 75 75 L 25 75 Z',
          },
          heads: {
            partId: 'heads',
            label: 'Tampas Cônicas (Alimentação/Descarga)',
            defaultFill: '#0369a1',
            svgPath: 'M 25 25 L 12 38 L 12 62 L 25 75 Z M 75 25 L 88 38 L 88 62 L 75 75 Z',
          },
          gear: {
            partId: 'gear',
            label: 'Coroa de Transmissão (Engrenagem)',
            defaultFill: '#f59e0b',
            svgPath: 'M 46 20 L 54 20 L 54 80 L 46 80 Z',
          },
          balls: {
            partId: 'balls',
            label: 'Carga de Bolas de Aço',
            defaultFill: '#94a3b8',
            svgPath: 'M 32 60 m -3,0 a 3,3 0 1,0 6,0 a 3,3 0 1,0 -6,0 M 40 64 m -3.5,0 a 3.5,3.5 0 1,0 7,0 a 3.5,3.5 0 1,0 -7,0 M 60 62 m -3,0 a 3,3 0 1,0 6,0 a 3,3 0 1,0 -6,0 M 68 65 m -4,0 a 4,4 0 1,0 8,0 a 4,4 0 1,0 -8,0',
          },
        },
      },
      {
        id: 'pid-vrm-mill',
        name: 'Moinho Vertical de Rolos (VRM)',
        nameEn: 'Vertical Roller Mill (VRM)',
        category: 'Moagem & Mistura',
        subType: 'grouped_svg',
        svgPath: 'M 20 20 L 80 20 L 80 85 L 20 85 Z M 25 75 L 75 75 L 70 82 L 30 82 Z M 50 82 L 50 95 M 26 58 L 40 50 L 45 66 L 31 74 Z M 33 58 L 12 48 M 12 42 L 12 54 M 74 58 L 60 50 L 55 66 L 69 74 Z M 67 58 L 88 48 M 88 42 L 88 54 M 35 20 L 35 38 L 65 38 L 65 20 Z M 40 20 L 40 5 M 60 20 L 60 5 M 35 29 L 65 29',
        viewBox: '0 0 100 100',
        defaultWidth: 100,
        defaultHeight: 110,
        parts: {
          housing: {
            partId: 'housing',
            label: 'Carcaça Externa',
            defaultFill: '#0284c7',
            svgPath: 'M 20 20 L 80 20 L 80 85 L 20 85 Z',
          },
          rollers: {
            partId: 'rollers',
            label: 'Mesa e Rolos de Moagem',
            defaultFill: '#f59e0b',
            svgPath: 'M 26 58 L 40 50 L 45 66 L 31 74 Z M 74 58 L 60 50 L 55 66 L 69 74 Z M 25 75 L 75 75 L 70 82 L 30 82 Z',
          },
          separator: {
            partId: 'separator',
            label: 'Classificador Superior',
            defaultFill: '#38bdf8',
            svgPath: 'M 35 20 L 35 38 L 65 38 L 65 20 Z',
          },
          gearbox: {
            partId: 'gearbox',
            label: 'Redutor de Velocidade Inferior',
            defaultFill: '#334155',
            svgPath: 'M 50 82 L 50 95 M 40 20 L 40 5 M 60 20 L 60 5',
          },
        },
      },
      {
        id: 'pid-agitator-vessel',
        name: 'Misturador / Agitador Industrial',
        nameEn: 'Reactor / Agitator Vessel',
        category: 'Moagem & Mistura',
        subType: 'grouped_svg',
        svgPath: 'M 20 25 L 80 25 C 80 15 20 15 20 25 L 20 75 C 20 90 80 90 80 75 Z M 42 2 L 58 2 L 58 14 L 42 14 Z M 46 14 L 54 14 L 54 18 L 46 18 Z M 50 18 L 50 78 M 32 45 L 50 48 L 68 45 M 35 51 L 50 48 L 65 51 M 30 70 L 50 73 L 70 70 M 34 76 L 50 73 L 66 76 M 23 28 L 23 72 M 77 28 L 77 72 M 45 86 L 55 86 L 55 96 L 45 96 Z',
        viewBox: '0 0 100 100',
        defaultWidth: 90,
        defaultHeight: 110,
        parts: {
          vessel: {
            partId: 'vessel',
            label: 'Vaso de Mistura (Corpo)',
            defaultFill: '#0284c7',
            svgPath: 'M 20 25 L 80 25 C 80 15 20 15 20 25 L 20 75 C 20 90 80 90 80 75 Z',
          },
          motor: {
            partId: 'motor',
            label: 'Motor Drive Superior',
            defaultFill: '#f59e0b',
            svgPath: 'M 42 2 L 58 2 L 58 14 L 42 14 Z',
          },
          impellers: {
            partId: 'impellers',
            label: 'Eixo e Pás Hélices',
            defaultFill: '#38bdf8',
            svgPath: 'M 50 18 L 50 78 M 32 45 L 50 48 L 68 45 M 35 51 L 50 48 L 65 51 M 30 70 L 50 73 L 70 70 M 34 76 L 50 73 L 66 76',
          },
        },
      },
    ],
  },
  {
    id: 'movimentacao_fluidos_solidos',
    title: 'Movimentação de Gases, Líquidos e Sólidos (4)',
    symbols: [
      {
        id: 'pid-centrifugal-fan',
        name: 'Ventilador / Exaustor Radial',
        nameEn: 'Centrifugal Fan / Blower',
        category: 'Movimentação de Gases, Líquidos e Sólidos',
        subType: 'grouped_svg',
        svgPath: 'M 50 50 m -35,0 a 35,35 0 1,0 70,0 a 35,35 0 1,0 -70,0 M 50 15 L 85 15 L 85 50 L 72 50 Z M 50 50 m -14,0 a 14,14 0 1,0 28,0 a 14,14 0 1,0 -28,0 M 50 36 L 50 20 M 50 64 L 50 80 M 36 50 L 20 50 M 64 50 L 80 50 M 40 40 L 29 29 M 60 60 L 71 71 M 40 60 L 29 71 M 60 40 L 71 29 M 20 85 L 80 85 L 80 95 L 20 95 Z',
        viewBox: '0 0 100 100',
        defaultWidth: 100,
        defaultHeight: 100,
        parts: {
          casing: {
            partId: 'casing',
            label: 'Carcaça Caracol',
            defaultFill: '#0284c7',
            svgPath: 'M 50 50 m -35,0 a 35,35 0 1,0 70,0 a 35,35 0 1,0 -70,0',
          },
          rotor: {
            partId: 'rotor',
            label: 'Rotor de Pás Radias',
            defaultFill: '#38bdf8',
            svgPath: 'M 50 50 m -14,0 a 14,14 0 1,0 28,0 a 14,14 0 1,0 -28,0 M 50 36 L 50 20 M 50 64 L 50 80 M 36 50 L 20 50 M 64 50 L 80 50',
          },
          discharge: {
            partId: 'discharge',
            label: 'Bocal de Descarga',
            defaultFill: '#f59e0b',
            svgPath: 'M 50 15 L 85 15 L 85 50 L 72 50 Z',
          },
          base: {
            partId: 'base',
            label: 'Base de Fixação',
            defaultFill: '#334155',
            svgPath: 'M 20 85 L 80 85 L 80 95 L 20 95 Z',
          },
        },
      },
      {
        id: 'pid-centrifugal-pump',
        name: 'Bomba Centrífuga',
        nameEn: 'Centrifugal Pump',
        category: 'Movimentação de Gases, Líquidos e Sólidos',
        subType: 'grouped_svg',
        svgPath: 'M 50 55 m -30,0 a 30,30 0 1,0 60,0 a 30,30 0 1,0 -60,0 M 40 25 L 40 8 L 60 8 L 60 25 Z M 35 8 L 65 8 M 20 45 L 5 45 L 5 65 L 20 65 Z M 5 40 L 5 70 M 20 55 L 75 35 L 75 75 Z M 25 85 L 75 85 M 30 85 L 25 95 M 70 85 L 75 95',
        viewBox: '0 0 100 100',
        defaultWidth: 95,
        defaultHeight: 95,
        parts: {
          volute: {
            partId: 'volute',
            label: 'Voluta / Carcaça',
            defaultFill: '#0284c7',
            svgPath: 'M 50 55 m -30,0 a 30,30 0 1,0 60,0 a 30,30 0 1,0 -60,0',
          },
          suction: {
            partId: 'suction',
            label: 'Bocal de Sucção',
            defaultFill: '#0369a1',
            svgPath: 'M 20 45 L 5 45 L 5 65 L 20 65 Z',
          },
          discharge: {
            partId: 'discharge',
            label: 'Flange de Descarga',
            defaultFill: '#f59e0b',
            svgPath: 'M 40 25 L 40 8 L 60 8 L 60 25 Z',
          },
          base: {
            partId: 'base',
            label: 'Base de Sustentação',
            defaultFill: '#334155',
            svgPath: 'M 25 85 L 75 85 M 30 85 L 25 95 M 70 85 L 75 95',
          },
        },
      },
      {
        id: 'pid-bucket-elevator',
        name: 'Elevador de Canecas',
        nameEn: 'Bucket Elevator',
        category: 'Movimentação de Gases, Líquidos e Sólidos',
        subType: 'grouped_svg',
        svgPath: 'M 25 20 C 25 8 75 8 75 20 L 75 30 L 25 30 Z M 25 30 L 25 78 M 42 30 L 42 78 M 58 30 L 58 78 M 75 30 L 75 78 M 25 78 L 75 78 L 75 95 L 25 95 Z M 50 20 m -8,0 a 8,8 0 1,0 16,0 a 8,8 0 1,0 -16,0 M 50 86 m -7,0 a 7,7 0 1,0 14,0 a 7,7 0 1,0 -14,0 M 27 36 L 38 36 L 36 44 L 29 44 Z M 27 52 L 38 52 L 36 60 L 29 60 Z M 27 68 L 38 68 L 36 76 L 29 76 Z M 62 36 L 73 36 L 71 44 L 64 44 Z M 62 52 L 73 52 L 71 60 L 64 60 Z M 62 68 L 73 68 L 71 76 L 64 76 Z',
        viewBox: '0 0 100 100',
        defaultWidth: 80,
        defaultHeight: 120,
        parts: {
          casing: {
            partId: 'casing',
            label: 'Torre / Carcaça Vertical',
            defaultFill: '#0284c7',
            svgPath: 'M 25 30 L 25 78 M 42 30 L 42 78 M 58 30 L 58 78 M 75 30 L 75 78',
          },
          head_pulley: {
            partId: 'head_pulley',
            label: 'Cabeçote Superior',
            defaultFill: '#38bdf8',
            svgPath: 'M 25 20 C 25 8 75 8 75 20 L 75 30 L 25 30 Z M 50 20 m -8,0 a 8,8 0 1,0 16,0 a 8,8 0 1,0 -16,0',
          },
          boot_pulley: {
            partId: 'boot_pulley',
            label: 'Base Inferior',
            defaultFill: '#334155',
            svgPath: 'M 25 78 L 75 78 L 75 95 L 25 95 Z M 50 86 m -7,0 a 7,7 0 1,0 14,0 a 7,7 0 1,0 -14,0',
          },
          buckets: {
            partId: 'buckets',
            label: 'Canecas de Carga',
            defaultFill: '#f59e0b',
            svgPath: 'M 27 36 L 38 36 L 36 44 L 29 44 Z M 27 52 L 38 52 L 36 60 L 29 60 Z M 27 68 L 38 68 L 36 76 L 29 76 Z M 62 36 L 73 36 L 71 44 L 64 44 Z M 62 52 L 73 52 L 71 60 L 64 60 Z M 62 68 L 73 68 L 71 76 L 64 76 Z',
          },
        },
      },
      {
        id: 'pid-rotary-airlock',
        name: 'Válvula Rotativa / Alimentador Celular',
        nameEn: 'Rotary Airlock Feeder',
        category: 'Movimentação de Gases, Líquidos e Sólidos',
        subType: 'grouped_svg',
        svgPath: 'M 50 50 m -28,0 a 28,28 0 1,0 56,0 a 28,28 0 1,0 -56,0 M 32 22 L 32 6 L 68 6 L 68 22 Z M 26 6 L 74 6 M 32 78 L 32 94 L 68 94 L 68 78 Z M 26 94 L 74 94 M 50 50 m -6,0 a 6,6 0 1,0 12,0 a 6,6 0 1,0 -12,0 M 50 44 L 50 22 M 50 56 L 50 78 M 56 50 L 78 50 M 44 50 L 22 50 M 54 46 L 70 30 M 54 54 L 70 70 M 46 54 L 30 70 M 46 46 L 30 30',
        viewBox: '0 0 100 100',
        defaultWidth: 90,
        defaultHeight: 100,
        parts: {
          housing: {
            partId: 'housing',
            label: 'Carcaça Externa',
            defaultFill: '#0284c7',
            svgPath: 'M 50 50 m -28,0 a 28,28 0 1,0 56,0 a 28,28 0 1,0 -56,0',
          },
          rotor: {
            partId: 'rotor',
            label: 'Rotor Celular de Alhetas',
            defaultFill: '#f59e0b',
            svgPath: 'M 50 50 m -6,0 a 6,6 0 1,0 12,0 a 6,6 0 1,0 -12,0 M 50 44 L 50 22 M 50 56 L 50 78 M 56 50 L 78 50 M 44 50 L 22 50 M 54 46 L 70 30 M 54 54 L 70 70 M 46 54 L 30 70 M 46 46 L 30 30',
          },
          flanges: {
            partId: 'flanges',
            label: 'Flanges Entrada e Saída',
            defaultFill: '#475569',
            svgPath: 'M 32 22 L 32 6 L 68 6 L 68 22 Z M 32 78 L 32 94 L 68 94 L 68 78 Z',
          },
        },
      },
    ],
  },
];
