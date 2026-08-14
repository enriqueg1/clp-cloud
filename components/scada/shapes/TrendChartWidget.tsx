'use client';

import React, { useEffect, useState } from 'react';
import { ResponsiveContainer, LineChart, Line, XAxis, YAxis, Tooltip, CartesianGrid, Legend } from 'recharts';
import { SCADAElement, PenConfig } from '@/types/scada';
import { Activity, RefreshCw } from 'lucide-react';

interface TrendChartWidgetProps {
  element: SCADAElement;
  zoomScale?: number;
}

export const TrendChartWidget: React.FC<TrendChartWidgetProps> = ({ element }) => {
  const pens: PenConfig[] = element.pens && element.pens.length > 0
    ? element.pens
    : [
        {
          id: 'default-pen',
          tagName: element.binding?.tagName || 'REACTOR_TEMP',
          label: element.binding?.tagName || 'REACTOR_TEMP',
          color: '#38bdf8',
          thickness: 2,
          style: 'solid',
          marker: 'none',
        },
      ];

  const [chartData, setChartData] = useState<Record<string, any>[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchHistory = async () => {
    try {
      setLoading(true);
      // Fetch history for all pens in parallel
      const fetchPromises = pens.map(async (pen) => {
        const res = await fetch(`/api/telemetry/history?tag=${encodeURIComponent(pen.tagName)}&minutes=30`);
        const json = await res.json();
        return { penId: pen.id, points: json.points || [] };
      });

      const results = await Promise.all(fetchPromises);

      // Merge points by time index
      const timeMap: Record<string, Record<string, any>> = {};

      results.forEach(({ penId, points }) => {
        points.forEach((p: { time: string; value: number }) => {
          if (!timeMap[p.time]) {
            timeMap[p.time] = { time: p.time };
          }
          timeMap[p.time][penId] = p.value;
        });
      });

      const merged = Object.values(timeMap);
      setChartData(merged);
    } catch (e) {
      console.error('Trend multi-pen history fetch error:', e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchHistory();
    const interval = setInterval(fetchHistory, 10000);
    return () => clearInterval(interval);
  }, [JSON.stringify(pens)]);

  const getDashArray = (style?: string) => {
    if (style === 'dashed') return '5 5';
    if (style === 'dotted') return '2 2';
    return undefined;
  };

  return (
    <div
      className="w-full h-full bg-[#0a0f19] border border-slate-800 rounded-lg p-2.5 flex flex-col justify-between shadow-2xl text-slate-100 overflow-hidden select-none font-sans"
      style={{
        width: `${element.width}px`,
        height: `${element.height}px`,
      }}
    >
      {/* Header do Gráfico de Tendência (Supervisório Web) */}
      <div className="flex items-center justify-between border-b border-slate-800/80 pb-1.5 mb-1">
        <div className="flex items-center gap-2">
          <Activity className="w-4 h-4 text-sky-400 animate-pulse" />
          <span className="font-bold text-xs text-sky-200 tracking-wide">
            {element.name || 'Tendência Multi-Pena'} ({pens.length} {pens.length === 1 ? 'Pena' : 'Penas'})
          </span>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={fetchHistory}
            className="p-1 hover:bg-slate-800 rounded text-slate-400 hover:text-slate-200 transition-colors"
            title="Atualizar dados"
          >
            <RefreshCw className={`w-3 h-3 ${loading ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </div>

      {/* Recharts Multi-Pen Canvas */}
      <div className="flex-1 w-full min-h-0 pt-0.5">
        {chartData.length > 0 ? (
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={chartData} margin={{ top: 10, right: 15, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
              <XAxis dataKey="time" stroke="#64748b" fontSize={10} tickLine={false} />
              <YAxis stroke="#64748b" fontSize={10} tickLine={false} domain={['auto', 'auto']} />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#0f172a',
                  borderColor: '#334155',
                  borderRadius: '6px',
                  fontSize: '11px',
                  boxShadow: '0 10px 15px -3px rgba(0,0,0,0.5)',
                }}
                labelStyle={{ color: '#94a3b8', fontWeight: 'bold' }}
              />
              <Legend
                verticalAlign="top"
                height={24}
                iconType="plainline"
                wrapperStyle={{ fontSize: '10px', color: '#cbd5e1' }}
              />
              {pens.map((pen) => (
                <Line
                  key={pen.id}
                  type="monotone"
                  dataKey={pen.id}
                  name={pen.label || pen.tagName}
                  stroke={pen.color || '#38bdf8'}
                  strokeWidth={pen.thickness || 2}
                  strokeDasharray={getDashArray(pen.style)}
                  dot={
                    pen.marker && pen.marker !== 'none'
                      ? { r: 3, fill: pen.color, strokeWidth: 1 }
                      : false
                  }
                  activeDot={{ r: 5, stroke: pen.color, strokeWidth: 2, fill: '#0f172a' }}
                />
              ))}
            </LineChart>
          </ResponsiveContainer>
        ) : (
          <div className="w-full h-full flex items-center justify-center text-xs text-slate-500">
            Carregando histórico das penas do InfluxDB...
          </div>
        )}
      </div>
    </div>
  );
};
