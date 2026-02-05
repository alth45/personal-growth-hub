"use client"
import { useState, useTransition, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Check, Plus, Wand2, Flame, CalendarDays, Loader2 } from 'lucide-react';
import { getHabits, toggleHabit, generateAiHabits } from '@/app/actions/habits';
import Navbar from '../components/Navbar';

export default function RitualsPage() {
    const [habits, setHabits] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [isPending, startTransition] = useTransition();
    const [generating, setGenerating] = useState(false);

    // Fetch data
    useEffect(() => {
        loadData();
    }, []);

    const loadData = async () => {
        const data = await getHabits();
        setHabits(data);
        setLoading(false);
    };

    const handleCheck = (id: string) => {
        // Optimistic UI Update
        setHabits(prev => prev.map(h =>
            h.id === id ? { ...h, isCompletedToday: !h.isCompletedToday } : h
        ));

        startTransition(async () => {
            await toggleHabit(id);
            await loadData();
        });
    };

    const handleAiGenerate = async () => {
        setGenerating(true);
        await generateAiHabits();
        await loadData();
        setGenerating(false);
    };

    return (
        <div className="min-h-screen bg-zinc-50 dark:bg-black text-zinc-900 dark:text-zinc-100 p-8 font-sans">
            <div className="max-w-4xl mx-auto">

                {/* 1. HEADER TITLE (Sekarang di paling atas) */}
                <div className="mt-4 mb-8 flex justify-between items-end">
                    <div>
                        <h1 className="text-4xl font-black mb-2 flex items-center gap-3">
                            <Flame className="text-orange-500 fill-orange-500" size={32} /> Daily Rituals
                        </h1>
                        <p className="text-zinc-500">Bangun sistem, bukan sekadar tujuan. Konsistensi adalah kunci.</p>
                    </div>

                    <button
                        onClick={handleAiGenerate}
                        disabled={generating}
                        className="px-4 py-2 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-xl font-bold text-sm flex items-center gap-2 hover:opacity-90 transition-all disabled:opacity-70 shadow-lg shadow-indigo-500/20"
                    >
                        {generating ? <Loader2 className="animate-spin" size={16} /> : <Wand2 size={16} />}
                        AI Habit Architect
                    </button>
                </div>

                {/* 2. NAVBAR (Sekarang di bawah Title) */}
                <div className="mb-12">
                    <Navbar />
                </div>

                {/* 3. LIST HABITS */}
                {loading ? (
                    <div className="text-center py-20 text-zinc-400 flex flex-col items-center gap-2">
                        <Loader2 className="animate-spin text-zinc-300" />
                        <span>Loading rituals...</span>
                    </div>
                ) : (
                    <div className="grid gap-4">
                        {habits.length === 0 && (
                            <div className="text-center py-20 bg-white dark:bg-zinc-900 rounded-3xl border border-dashed border-zinc-200 dark:border-zinc-800">
                                <p className="text-zinc-500 mb-4">Belum ada ritual harian.</p>
                                <button onClick={handleAiGenerate} className="text-blue-600 font-bold hover:underline flex items-center gap-2 mx-auto">
                                    <Wand2 size={16} /> Minta AI buatkan sekarang
                                </button>
                            </div>
                        )}

                        {habits.map((habit) => (
                            <motion.div
                                key={habit.id}
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                className={`p-4 rounded-2xl border transition-all flex items-center justify-between group hover:shadow-md ${habit.isCompletedToday
                                    ? 'bg-green-50 dark:bg-green-900/10 border-green-200 dark:border-green-900/30'
                                    : 'bg-white dark:bg-zinc-900 border-zinc-200 dark:border-zinc-800'
                                    }`}
                            >
                                <div className="flex items-center gap-4">
                                    {/* Checkbox Custom */}
                                    <button
                                        onClick={() => handleCheck(habit.id)}
                                        className={`w-12 h-12 rounded-xl flex items-center justify-center transition-all ${habit.isCompletedToday
                                            ? 'bg-green-500 text-white shadow-lg shadow-green-500/30 scale-110'
                                            : 'bg-zinc-100 dark:bg-zinc-800 text-zinc-300 hover:bg-zinc-200 dark:hover:bg-zinc-700'
                                            }`}
                                    >
                                        <Check size={24} strokeWidth={4} className={`transition-all ${habit.isCompletedToday ? 'opacity-100' : 'opacity-0'}`} />
                                    </button>

                                    <div>
                                        <h3 className={`text-lg font-bold transition-all ${habit.isCompletedToday ? 'text-green-800 dark:text-green-400 line-through decoration-2' : ''}`}>
                                            {habit.title}
                                        </h3>
                                        <div className="flex items-center gap-2 text-xs font-bold text-zinc-400 uppercase tracking-widest mt-1">
                                            <CalendarDays size={12} />
                                            {/* Simple Heatmap Mini (Mockup Visual) */}
                                            <div className="flex gap-1">
                                                {[...Array(5)].map((_, i) => (
                                                    <div key={i} className={`w-1.5 h-1.5 rounded-full ${i > 2 ? 'bg-zinc-200 dark:bg-zinc-800' : 'bg-green-400'}`} />
                                                ))}
                                            </div>
                                            <span>• Total Streak: {habit.habit_logs?.length || 0} Days</span>
                                        </div>
                                    </div>
                                </div>
                            </motion.div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}