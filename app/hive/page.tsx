"use client"
import { useState, useEffect } from 'react';
import Navbar from '../components/Navbar';
import { getPublicStream } from '@/app/actions/hive';
import { createClient } from '@supabase/supabase-js';
import { AnimatePresence } from 'framer-motion';
import { Globe, RefreshCw } from 'lucide-react';
import { useUser } from '@clerk/nextjs';
import HiveCard from '../hive/HiveCard'; // Import komponen baru

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;
const supabaseClient = createClient(supabaseUrl, supabaseKey);

export default function HivePage() {
    const { user } = useUser();
    const [stream, setStream] = useState<any[]>([]);
    const [activeCount, setActiveCount] = useState(0);

    useEffect(() => {
        loadStream();

        // Realtime Listener
        const channel = supabaseClient
            .channel('public-insights')
            .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'insights', filter: 'is_public=eq.true' },
                (payload) => {
                    setStream(prev => [payload.new, ...prev]);
                }
            )
            .subscribe();

        return () => { supabaseClient.removeChannel(channel); };
    }, []);

    const loadStream = async () => {
        const data = await getPublicStream();
        setStream(data);
    };

    return (
        <div className="min-h-screen bg-zinc-950 text-zinc-100 p-8 font-sans overflow-hidden relative">
            <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-10 pointer-events-none" />

            <div className="max-w-3xl mx-auto relative z-10">

                {/* Header */}
                <div className="mb-8 flex justify-between items-end border-b border-zinc-800 pb-6">
                    <div>
                        <h1 className="text-4xl font-black mb-2 flex items-center gap-3 text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-blue-600">
                            <Globe size={32} className="text-cyan-400" /> The Hive
                        </h1>
                        <p className="text-zinc-500">Kolektif Intelijen. Realtime.</p>
                    </div>

                    <div className="flex items-center gap-2 bg-zinc-900 border border-zinc-800 px-3 py-1 rounded-full">
                        <span className="relative flex h-3 w-3">
                            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
                            <span className="relative inline-flex rounded-full h-3 w-3 bg-green-500"></span>
                        </span>
                        <span className="text-xs font-bold text-green-400">{activeCount} Users Live</span>
                    </div>
                </div>

                <div className="mb-8"><Navbar /></div>

                {/* Manual Refresh (Optional) */}
                <div className="flex justify-center mb-4">
                    <button onClick={loadStream} className="flex items-center gap-2 text-xs font-bold text-zinc-500 hover:text-cyan-400">
                        <RefreshCw size={12} /> Refresh Stream
                    </button>
                </div>

                {/* STREAM LIST */}
                <div className="space-y-6">
                    <AnimatePresence initial={false}>
                        {stream.map((insight) => (
                            <HiveCard
                                key={insight.id}
                                insight={insight}
                                currentUserId={user?.id}
                            />
                        ))}
                    </AnimatePresence>

                    {stream.length === 0 && (
                        <div className="text-center py-20 text-zinc-600">
                            Menunggu sinyal kehidupan...
                        </div>
                    )}
                </div>

            </div>
        </div>
    );
}