'use client';

import React, { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { useSCADAStore } from '@/lib/store/useSCADAStore';
import { SCADAStage } from '@/components/scada/editor/SCADAStage';
import { Activity, Radio, ArrowLeft } from 'lucide-react';
import Link from 'next/link';

export default function DisplayPage() {
  const params = useParams();
  const screenId = params.screenId as string;
  const { title, setScreenLayout, startTelemetryPolling } = useSCADAStore();
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchLayout = async () => {
      try {
        setLoading(true);
        const res = await fetch(`/api/screens/${screenId}`);
        if (res.ok) {
          const layout = await res.json();
          setScreenLayout(layout);
        }
      } catch (e) {
        console.error('Error loading display screen layout:', e);
      } finally {
        setLoading(false);
      }
    };

    if (screenId) {
      fetchLayout();
    }
  }, [screenId, setScreenLayout]);

  useEffect(() => {
    const stopPolling = startTelemetryPolling();
    return () => stopPolling();
  }, [startTelemetryPolling]);

  if (loading) {
    return (
      <div className="w-screen h-screen bg-slate-950 flex flex-col items-center justify-center text-slate-300 font-mono">
        <div className="w-10 h-10 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin mb-4" />
        Inicializando Viewer SCADA em Tempo Real...
      </div>
    );
  }

  return (
    <div className="w-screen h-screen bg-slate-950 flex flex-col overflow-hidden relative font-sans">
      {/* Floating Control Bar for Operators */}
      <div className="absolute top-4 left-4 z-50 flex items-center gap-3 bg-slate-900/90 backdrop-blur-md border border-slate-800 px-4 py-2 rounded-full shadow-2xl">
        <Link
          href="/screens"
          className="p-1 hover:bg-slate-800 rounded-full text-slate-400 hover:text-slate-200 transition-colors"
          title="Voltar para Telas"
        >
          <ArrowLeft className="w-4 h-4" />
        </Link>

        <div className="h-4 w-px bg-slate-800" />

        <div className="flex items-center gap-2">
          <Activity className="w-4 h-4 text-emerald-400" />
          <h1 className="text-xs font-bold text-slate-100 tracking-wide">{title}</h1>
        </div>

        <div className="flex items-center gap-1.5 px-2.5 py-0.5 bg-emerald-500/10 border border-emerald-500/30 rounded-full">
          <Radio className="w-3 h-3 text-emerald-400 animate-pulse" />
          <span className="text-[10px] font-bold text-emerald-400 uppercase tracking-wider">LIVE REALTIME</span>
        </div>
      </div>

      {/* Main Fullscreen SCADA Display Stage */}
      <main className="w-full h-full flex items-center justify-center overflow-auto p-4 bg-slate-950">
        <SCADAStage readOnly={true} />
      </main>
    </div>
  );
}
