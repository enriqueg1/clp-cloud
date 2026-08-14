'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  Monitor,
  Plus,
  Edit3,
  ExternalLink,
  Clock,
  Layers,
  Search,
  Activity,
} from 'lucide-react';

interface ScreenSummary {
  id: string;
  title: string;
  description?: string;
  is_public: boolean;
  updated_at: string;
}

export default function ScreensDashboard() {
  const router = useRouter();
  const [screens, setScreens] = useState<ScreenSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  const fetchScreens = async () => {
    try {
      setLoading(true);
      const res = await fetch('/api/screens');
      if (res.ok) {
        const data = await res.json();
        setScreens(data);
      }
    } catch (e) {
      console.error('Error fetching screens:', e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchScreens();
  }, []);

  const createNewScreen = () => {
    const newId = `screen-${Date.now()}`;
    router.push(`/builder/${newId}`);
  };

  const filteredScreens = screens.filter((s) =>
    s.title.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans flex flex-col">
      {/* Header */}
      <header className="border-b border-slate-800 bg-slate-900/60 backdrop-blur-md sticky top-0 z-20 px-8 py-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-sky-500/10 border border-sky-500/30 rounded-xl">
            <Monitor className="w-6 h-6 text-sky-400" />
          </div>
          <div>
            <h1 className="text-lg font-bold text-slate-100">Visão SCADA & Dashboards</h1>
            <p className="text-xs text-slate-400">
              Plataforma de visualização industrial no estilo AVEVA / OSIsoft PI Vision
            </p>
          </div>
        </div>

        <button
          onClick={createNewScreen}
          className="flex items-center gap-2 bg-sky-600 hover:bg-sky-500 text-white font-semibold text-sm px-4 py-2.5 rounded-xl shadow-lg shadow-sky-600/20 transition-all hover:scale-105"
        >
          <Plus className="w-4 h-4" />
          Criar Nova Tela SCADA
        </button>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-8 space-y-8">
        {/* Top Controls */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 bg-slate-900/40 p-4 border border-slate-800/80 rounded-2xl">
          <div className="relative w-full sm:w-96">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
            <input
              type="text"
              placeholder="Buscar telas por título..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-10 pr-4 py-2 text-sm text-slate-200 focus:outline-none focus:border-sky-500 transition-colors"
            />
          </div>
          <div className="flex items-center gap-2 text-xs text-slate-400">
            <Activity className="w-4 h-4 text-emerald-400" />
            <span>{screens.length} telas registradas no Supabase</span>
          </div>
        </div>

        {/* Screen Cards Grid */}
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3].map((i) => (
              <div
                key={i}
                className="h-56 bg-slate-900/40 border border-slate-800 rounded-2xl animate-pulse p-6"
              />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredScreens.map((screen) => (
              <div
                key={screen.id}
                className="bg-slate-900/60 hover:bg-slate-900 border border-slate-800 hover:border-slate-700 rounded-2xl p-6 flex flex-col justify-between transition-all duration-200 group shadow-lg hover:shadow-2xl"
              >
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <span className="px-2.5 py-1 bg-sky-500/10 border border-sky-500/20 text-sky-400 text-[10px] font-bold uppercase rounded-full tracking-wider">
                      {screen.is_public ? 'Pública' : 'Privada'}
                    </span>
                    <div className="flex items-center gap-1.5 text-xs text-slate-500 font-mono">
                      <Clock className="w-3.5 h-3.5" />
                      {new Date(screen.updated_at).toLocaleDateString()}
                    </div>
                  </div>

                  <h3 className="text-base font-bold text-slate-100 group-hover:text-sky-300 transition-colors">
                    {screen.title}
                  </h3>
                  <p className="text-xs text-slate-400 mt-2 line-clamp-2 leading-relaxed">
                    {screen.description || 'Tela personalizada SCADA sem descrição fornecida.'}
                  </p>
                </div>

                <div className="flex items-center gap-3 pt-6 mt-4 border-t border-slate-800/80">
                  <Link
                    href={`/builder/${screen.id}`}
                    className="flex-1 flex items-center justify-center gap-2 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold py-2.5 rounded-xl transition-colors"
                  >
                    <Edit3 className="w-4 h-4 text-sky-400" />
                    Editar
                  </Link>

                  <Link
                    href={`/display/${screen.id}`}
                    className="flex-1 flex items-center justify-center gap-2 bg-sky-600 hover:bg-sky-500 text-white text-xs font-semibold py-2.5 rounded-xl transition-colors shadow-md"
                  >
                    <ExternalLink className="w-4 h-4" />
                    Viewer Mode
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
