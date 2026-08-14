'use client';

import React, { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { useSCADAStore } from '@/lib/store/useSCADAStore';
import { EditorHeader } from '@/components/scada/editor/EditorHeader';
import { Toolbox } from '@/components/scada/editor/Toolbox';
import { PropertyPanel } from '@/components/scada/editor/PropertyPanel';
import { SCADAStage } from '@/components/scada/editor/SCADAStage';

export default function BuilderPage() {
  const params = useParams();
  const screenId = params.screenId as string;
  const { setScreenLayout, startTelemetryPolling } = useSCADAStore();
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
        console.error('Error loading screen layout:', e);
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
        <div className="w-10 h-10 border-4 border-sky-500 border-t-transparent rounded-full animate-spin mb-4" />
        Carregando layout da tela SCADA...
      </div>
    );
  }

  return (
    <div className="w-screen h-screen flex flex-col bg-slate-950 overflow-hidden text-slate-100 font-sans">
      <EditorHeader />
      <div className="flex-1 flex overflow-hidden">
        <Toolbox />
        <main className="flex-1 bg-slate-950 p-6 overflow-auto flex items-center justify-center relative">
          <SCADAStage />
        </main>
        <PropertyPanel />
      </div>
    </div>
  );
}
