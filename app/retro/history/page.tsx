"use client"
import { useState, useEffect } from 'react';
import Link from 'next/link';
import { getRetroHistory, deleteRetro } from '@/app/actions/retro'; // Import deleteRetro
import { ArrowLeft, Calendar, Trash2, TrendingUp, AlertTriangle } from 'lucide-react';

export default function HistoryPage() {
    const [history, setHistory] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        load();
    }, []);

    async function load() {
        const data = await getRetroHistory();
        setHistory(data);
        setLoading(false);
    }

    // LOGIC DELETE
    const handleDelete = async (e: any, id: string) => {
        e.preventDefault(); // Cegah Link ke-klik
        e.stopPropagation(); // Cegah Link ke-klik (Double protection)

        if (confirm("Yakin mau hapus raport ini? Data tidak bisa kembali.")) {
            // Optimistic UI update (Hapus dari layar dulu biar cepet)
            setHistory(prev => prev.filter(item => item.id !== id));

            // Hapus di server
            await deleteRetro(id);
        }
    };

    // Helper warna score
    const getScoreColor = (score: number) => {
        if (score >= 80) return "text-green-500 bg-green-500/10 border-green-500/20";
        if (score >= 60) return "text-yellow-500 bg-yellow-500/10 border-yellow-500/20";
        return "text-red-500 bg-red-500/10 border-red-500/20";
    };

    return (
        <div className="min-h-screen bg-zinc-50 dark:bg-black text-zinc-900 dark:text-zinc-100 p-8">
            <div className="max-w-5xl mx-auto">

                {/* Header */}
                <div className="mb-8 flex items-center gap-4">
                    <Link href="/retro" className="p-2 bg-white dark:bg-zinc-900 rounded-xl border border-zinc-200 dark:border-zinc-800 hover:bg-zinc-100 transition-colors">
                        <ArrowLeft size={20} />
                    </Link>
                    <div>
                        <h1 className="text-2xl font-black">Riwayat Laporan</h1>
                        <p className="text-zinc-500 text-sm">Arsip evaluasi mingguanmu.</p>
                    </div>
                </div>

                {/* LOADING STATE */}
                {loading && <div className="text-center text-zinc-500 py-20">Memuat riwayat...</div>}

                {/* EMPTY STATE */}
                {!loading && history.length === 0 && (
                    <div className="text-center py-20 bg-white dark:bg-zinc-900 rounded-3xl border border-dashed border-zinc-200 dark:border-zinc-800">
                        <div className="w-16 h-16 bg-zinc-100 dark:bg-zinc-800 rounded-full flex items-center justify-center mx-auto mb-4 text-zinc-400">
                            <AlertTriangle />
                        </div>
                        <p className="text-zinc-500">Belum ada laporan tersimpan.</p>
                    </div>
                )}

                {/* GRID LAYOUT (1:1 Cards) */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                    {history.map((retro) => {
                        const style = getScoreColor(retro.score);

                        return (
                            <Link
                                key={retro.id}
                                href={`/retro/history/${retro.id}`}
                                className={`group relative aspect-square rounded-3xl border-2 p-6 flex flex-col justify-between hover:shadow-xl transition-all hover:-translate-y-1 bg-white dark:bg-zinc-900 ${style.split(' ')[2]} hover:border-blue-500`}
                            >
                                {/* DELETE BUTTON (Pojok Kanan Atas) */}
                                <button
                                    onClick={(e) => handleDelete(e, retro.id)}
                                    className="absolute top-4 right-4 p-2 text-zinc-300 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors z-20 opacity-0 group-hover:opacity-100"
                                    title="Hapus Laporan"
                                >
                                    <Trash2 size={20} />
                                </button>

                                {/* Top: Date */}
                                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-zinc-400">
                                    <Calendar size={12} />
                                    {new Date(retro.period_start).toLocaleDateString('id-ID', { day: 'numeric', month: 'short' })}
                                    {' - '}
                                    {new Date(retro.period_end).toLocaleDateString('id-ID', { day: 'numeric', month: 'short' })}
                                </div>

                                {/* Center: Score (HERO) */}
                                <div className="flex flex-col items-center justify-center flex-1">
                                    <span className={`text-7xl font-black ${style.split(' ')[0]}`}>
                                        {retro.score}
                                    </span>
                                    <span className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase mt-2 ${style}`}>
                                        Performance Score
                                    </span>
                                </div>

                                {/* Bottom: Action Hint */}
                                <div className="flex items-center justify-center text-zinc-400 text-xs font-bold gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                    Lihat Detail <TrendingUp size={12} />
                                </div>
                            </Link>
                        );
                    })}
                </div>

            </div>
        </div>
    );
}