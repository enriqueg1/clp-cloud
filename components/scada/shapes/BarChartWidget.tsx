'use client';

import React, { useEffect, useState } from 'react';
import { ResponsiveContainer, BarChart as RechartsBarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';
import { SCADAElement, HistoricalTelemetryPoint } from '@/types/scada';
import { BarChart as BarChartIcon, RefreshCw } from 'lucide-react';

interface BarChartWidgetProps {
  element: SCADAElement;
}

export const BarChartWidget: React.FC<BarChartWidgetProps> = ({ element }) => {
  const tagName = element.binding?.tagName || 'MOTOR_01_CURRENT';
  const unit = element.binding?.unit || 'A';
  const [data, setData] = useState<HistoricalTelemetryPoint[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchHistory = async () => {
    try {
      setLoading(true);
      const res = await fetch(`/api/telemetry/history?tag=${tagName}&minutes=20`);
      const json = await res.json();
      if (json.points) {
        // Take last 12 points for bar chart display
        setData(json.points.slice(-12));
      }
    } catch (e) {
      console.error('Bar chart fetch error:', e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchHistory();
    const interval = setInterval(fetchHistory, 10000);
    return () => clearInterval(interval);
  }, [tagName]);

  return (
    <div
      className="w-full h-full bg-slate-950/90 backdrop-blur-md border border-slate-800 rounded-lg p-3 flex flex-col justify-between shadow-2xl text-slate-100 overflow-hidden"
      style={{
        width: `${element.width}px`,
        height: `${element.height}px`,
      }}
    >
      {/* Header */}
      <div className="flex items-center justify-between border-b border-slate-800/80 pb-2 mb-1">
        <div className="flex items-center gap-2">
          <BarChartIcon className="w-4 h-4 text-purple-400" />
          <span className="font-semibold text-xs text-purple-200 tracking-wide uppercase">
            Gráfico de Barras ({tagName})
          </span>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-[10px] text-slate-400 font-mono">Unidade: {unit}</span>
          <button
            onClick={fetchHistory}
            className="p-1 hover:bg-slate-800 rounded text-slate-400 hover:text-slate-200 transition-colors"
          >
            <RefreshCw className={`w-3 h-3 ${loading ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </div>

      {/* Chart */}
      <div className="flex-1 w-full min-h-0 pt-1">
        {data.length > 0 ? (
          <ResponsiveContainer width="100%" height="100%">
            <RechartsBarChart data={data} margin={{ top: 5, right: 10, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
              <XAxis dataKey="time" stroke="#64748b" fontSize={10} tickLine={false} />
              <YAxis stroke="#64748b" fontSize={10} tickLine={false} domain={['auto', 'auto']} />
              <Tooltip
                contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '6px', fontSize: '12px' }}
                labelStyle={{ color: '#94a3b8' }}
              />
              <Bar dataKey="value" name={tagName} fill="#a855f7" radius={[4, 4, 0, 0]} />
            </RechartsBarChart>
          </ResponsiveContainer>
        ) : (
          <div className="w-full h-full flex items-center justify-center text-xs text-slate-500">
            Carregando gráfico de barras...
          </div>
        )}
      </div>
    </div>
  );
};
