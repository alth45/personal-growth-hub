"use client"
import { useState, useTransition } from 'react';
import FocusModal from '../focus/FocusModal'; // Pastikan path benar
import { addQuickInsight, updateProgress, deleteProject } from '@/app/actions/projects'; // Import fungsi baru
import { Send, Loader2, Lightbulb, Trash2, MoreVertical, Maximize2, Timer } from 'lucide-react';
import ProgressDetailModal from './ProgressDetailModal';

export default function ProgressCard({ data }: { data: any }) {
    const [newInsight, setNewInsight] = useState('');
    const [isPending, startTransition] = useTransition();
    const [showMenu, setShowMenu] = useState(false);
    const [isDetailOpen, setIsDetailOpen] = useState(false); // State Modal
    const [isFocusOpen, setIsFocusOpen] = useState(false); // State baru buat Focus Modal

    // Optimistic UI: Biar slider terasa instan, kita pakai state lokal dulu
    const [localProgress, setLocalProgress] = useState(data.current_value);

    // Di dalam handleSaveInsight
    const handleSaveInsight = async () => {
        if (!newInsight.trim() || isPending) return;
        startTransition(async () => {
            // Panggil method khusus Quick Insight
            const result = await addQuickInsight(data.id, newInsight);
            if (result.success) setNewInsight('');
        });
    };

    // Logic Update Progress (Debounce sederhana biar gak spam database)
    const handleUpdateProgress = (e: React.ChangeEvent<HTMLInputElement>) => {
        const newVal = Number(e.target.value);
        setLocalProgress(newVal); // Update tampilan langsung

        // Kirim ke server (biasanya pakai debounce, tapi ini versi simple dulu)
        startTransition(async () => {
            await updateProgress(data.id, newVal);
        });
    };

    // Logic Delete
    // const handleDelete = async () => {
    //     if (!confirm("Yakin mau hapus progress ini?")) return;
    //     startTransition(async () => {
    //         await deleteProject(data.id);
    //     });
    // };
    const handleDelete = async () => {
        const confirmDelete = confirm("Yakin mau hapus? Kamu bakal kehilangan 50 XP lho!");
        if (!confirmDelete) return;

        startTransition(async () => {
            await deleteProject(data.id);
        });
    };

    const percentage = Math.min(100, Math.max(0, (localProgress / data.target_value) * 100));

    return (
        <div className="relative group bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl p-6 hover:shadow-2xl hover:shadow-blue-500/10 transition-all duration-300">

            {/* Header & Menu Delete */}
            <div className="flex justify-between items-start mb-2">
                <h3 className="font-bold text-xl tracking-tight text-zinc-800 dark:text-zinc-100">{data.title}</h3>
                <div className="flex gap-1">
                    {/* --- TOMBOL FOCUS BARU --- */}
                    <button
                        onClick={() => setIsFocusOpen(true)}
                        className="p-1 text-zinc-400 hover:text-indigo-500 transition-colors"
                        title="Start Focus Session"
                    >
                        <Timer size={16} />
                    </button>
                    {/* TOMBOL BUKA MODAL BARU */}
                    <button
                        onClick={() => setIsDetailOpen(true)}
                        className="p-1 text-zinc-400 hover:text-blue-500 transition-colors"
                        title="Open Mission Control"
                    >
                        <Maximize2 size={16} />
                    </button>
                    <div className="relative">
                        <button onClick={() => setShowMenu(!showMenu)} className="p-1 text-zinc-400 hover:text-zinc-600">
                            <MoreVertical size={16} />
                        </button>
                        {showMenu && (
                            <div className="absolute right-0 mt-2 w-32 bg-white dark:bg-zinc-800 shadow-xl rounded-xl border border-zinc-100 dark:border-zinc-700 p-1 z-10">
                                <button
                                    onClick={handleDelete}
                                    className="flex items-center gap-2 w-full text-left px-3 py-2 text-xs text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg"
                                >
                                    <Trash2 size={12} /> Delete
                                </button>
                            </div>
                        )}
                    </div>
                </div>

            </div>

            <p className="text-sm text-zinc-500 mb-6 line-clamp-2 h-10">{data.description}</p>

            {/* Interactive Progress Slider */}
            <div className="space-y-3 mb-6">
                <div className="flex justify-between items-end">
                    <span className="text-xs font-bold text-zinc-400">PROGRESS</span>
                    <span className="text-lg font-black text-blue-600">{Math.round(percentage)}%</span>
                </div>

                <div className="relative h-4 w-full flex items-center">
                    {/* Range Input Invisible tapi bisa digeser */}
                    <input
                        type="range"
                        min="0"
                        max={data.target_value}
                        value={localProgress}
                        onChange={handleUpdateProgress}
                        className="absolute w-full h-full opacity-0 cursor-pointer z-10"
                    />
                    {/* Visual Bar */}
                    <div className="h-3 w-full bg-zinc-100 dark:bg-zinc-800 rounded-full overflow-hidden">
                        <div
                            className="h-full bg-gradient-to-r from-blue-600 to-indigo-500 transition-all duration-300 ease-out"
                            style={{ width: `${percentage}%` }}
                        />
                    </div>
                    {/* Thumb Indicator (Opsional visual candy) */}
                    <div
                        className="absolute h-5 w-1 bg-white border-2 border-blue-600 rounded-full shadow pointer-events-none transition-all duration-300"
                        style={{ left: `calc(${percentage}% - 2px)` }}
                    />
                </div>
                <div className="text-right text-[10px] text-zinc-400">
                    {localProgress} / {data.target_value} {data.target_type === 'points' ? 'pts' : ''}
                </div>
            </div>

            {/* Input Tempel Ide */}
            <div className="relative mb-6">
                <input
                    type="text"
                    value={newInsight}
                    onChange={(e) => setNewInsight(e.target.value)}
                    disabled={isPending}
                    placeholder="Tempel ide/pembelajaran..."
                    className="w-full pl-4 pr-12 py-3 bg-zinc-50 dark:bg-zinc-800/50 border border-zinc-200 dark:border-zinc-700 rounded-2xl text-sm focus:ring-2 ring-blue-500 outline-none transition-all disabled:opacity-50"
                    onKeyDown={(e) => e.key === 'Enter' && handleSaveInsight()}
                />
                <button
                    onClick={handleSaveInsight}
                    disabled={isPending}
                    className="absolute right-2 top-1/2 -translate-y-1/2 p-2 bg-blue-600 text-white rounded-xl hover:bg-blue-700 transition-colors disabled:bg-zinc-400"
                >
                    {isPending ? <Loader2 size={16} className="animate-spin" /> : <Send size={16} />}
                </button>
            </div>

            {/* List Ide Terbaru */}
            <div className="space-y-3 min-h-[100px]">
                <div className="flex items-center gap-2 text-[10px] font-bold text-zinc-400 tracking-[0.2em] uppercase">
                    <Lightbulb size={12} className="text-yellow-500" />
                    Captured Insights
                </div>
                <div className="space-y-2">
                    {data.insights?.slice(0, 1).map((insight: any) => (
                        <div key={insight.id} className="text-xs p-3 bg-zinc-50 dark:bg-zinc-800/30 rounded-xl border border-zinc-100 dark:border-zinc-800 italic text-zinc-600 dark:text-zinc-400 animate-in fade-in slide-in-from-bottom-1">
                            "{insight.content}"
                        </div>
                    ))}
                    {(!data.insights || data.insights.length === 0) && (
                        <p className="text-[10px] text-zinc-400 italic">Belum ada ide. Tempel sekarang!</p>
                    )}
                </div>
            </div>
            {/* RENDER FOCUS MODAL DISINI */}
            <FocusModal
                project={data}
                isOpen={isFocusOpen}
                onClose={() => setIsFocusOpen(false)}
            />
            {/* RENDER MODAL DI LUAR CARD BIAR TIDAK KEPOTONG */}
            <ProgressDetailModal
                project={data}
                isOpen={isDetailOpen}
                onClose={() => setIsDetailOpen(false)}
            />
        </div>
    );
}
