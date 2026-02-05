"use client"
import { useState, useEffect } from 'react';
import Navbar from '../components/Navbar';
import GemCounter from '../components/dashboard/GemCounter';
import { getDailyQuests, claimQuestReward, rerollQuest } from '@/app/actions/kaizen';
import { motion } from 'framer-motion';
import { Sword, Scroll, CheckCircle, RefreshCw, Gift, Diamond, Zap } from 'lucide-react';
import confetti from 'canvas-confetti';

export default function KaizenPage() {
    const [quests, setQuests] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        load();
    }, []);

    const load = async () => {
        const data = await getDailyQuests();
        setQuests(data);
        setLoading(false);
    };

    const handleClaim = async (q: any) => {
        const res = await claimQuestReward(q.id);
        if (res.success) {
            confetti({ particleCount: 50, spread: 50, origin: { y: 0.7 } });
            load(); // Refresh status
        }
    };

    const handleReroll = async (q: any) => {
        if (confirm("Ganti misi ini? Biaya: 2 Gems.")) {
            const res = await rerollQuest(q.id);
            if (res.success) {
                load();
            } else {
                alert(res.message);
            }
        }
    };

    // Helper Icon
    const getIcon = (type: string) => {
        if (type === 'INSIGHT') return <Scroll className="text-blue-500" />;
        if (type === 'FOCUS') return <Zap className="text-yellow-500" />;
        return <Sword className="text-red-500" />;
    };

    return (
        <div className="min-h-screen bg-zinc-50 dark:bg-black text-zinc-900 dark:text-zinc-100 p-8 font-sans">
            <div className="max-w-3xl mx-auto">

                {/* Header */}
                <div className="flex justify-between items-end mb-8">
                    <div>
                        <h1 className="text-4xl font-black mb-2 flex items-center gap-3">
                            <Sword className="text-indigo-600" size={32} /> Daily Kaizen
                        </h1>
                        <p className="text-zinc-500">Perbaikan diri tiada henti. Selesaikan 3 misi ini setiap hari.</p>
                    </div>
                    <GemCounter />
                </div>

                <div className="mb-12"><Navbar /></div>

                {/* Quest Board */}
                <div className="space-y-4">
                    {loading && <div className="text-center py-20 animate-pulse">Mengambil misi dari Guild...</div>}

                    {quests.map((q, i) => (
                        <motion.div
                            key={q.id}
                            initial={{ opacity: 0, x: -20 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: i * 0.1 }}
                            className={`
                        relative p-6 rounded-3xl border-2 flex items-center gap-6 shadow-sm transition-all
                        ${q.is_completed
                                    ? (q.is_claimed ? 'bg-zinc-100 dark:bg-zinc-900 border-zinc-200 opacity-60' : 'bg-green-50 dark:bg-green-900/20 border-green-500')
                                    : 'bg-white dark:bg-zinc-900 border-zinc-200 dark:border-zinc-800'}
                    `}
                        >
                            {/* Icon Box */}
                            <div className={`
                        w-16 h-16 rounded-2xl flex items-center justify-center shrink-0
                        ${q.is_completed ? 'bg-green-200 dark:bg-green-800' : 'bg-zinc-100 dark:bg-zinc-800'}
                    `}>
                                {q.is_completed ? <CheckCircle className="text-green-700" size={32} /> : getIcon(q.type)}
                            </div>

                            {/* Content */}
                            <div className="flex-1">
                                <div className="flex justify-between items-start mb-1">
                                    <h3 className={`text-lg font-bold ${q.is_completed && q.is_claimed ? 'line-through text-zinc-400' : ''}`}>
                                        {q.title}
                                    </h3>
                                    {/* Reroll Button (Cuma muncul kalau belum kelar) */}
                                    {!q.is_completed && (
                                        <button onClick={() => handleReroll(q)} className="text-zinc-400 hover:text-red-500 text-xs flex items-center gap-1">
                                            <RefreshCw size={12} /> Reroll (2 <Diamond size={10} />)
                                        </button>
                                    )}
                                </div>

                                {/* Progress Bar */}
                                <div className="w-full h-2 bg-zinc-100 dark:bg-zinc-800 rounded-full mt-2 overflow-hidden">
                                    <motion.div
                                        className={`h-full ${q.is_completed ? 'bg-green-500' : 'bg-indigo-500'}`}
                                        initial={{ width: 0 }}
                                        animate={{ width: `${Math.min((q.current_count / q.target_count) * 100, 100)}%` }}
                                    />
                                </div>
                                <div className="flex justify-between text-xs font-bold text-zinc-400 mt-1">
                                    <span>Progress: {q.current_count}/{q.target_count}</span>
                                    <span className="flex items-center gap-2">
                                        <span className="text-yellow-500 flex items-center gap-1">+{q.reward_xp} XP</span>
                                        <span className="text-cyan-400 flex items-center gap-1">+{q.reward_gems} <Diamond size={10} /></span>
                                    </span>
                                </div>
                            </div>

                            {/* Claim Button */}
                            {q.is_completed && !q.is_claimed && (
                                <button
                                    onClick={() => handleClaim(q)}
                                    className="absolute right-4 top-1/2 -translate-y-1/2 px-6 py-3 bg-green-500 hover:bg-green-600 text-white font-bold rounded-xl shadow-lg shadow-green-500/30 flex items-center gap-2 animate-bounce"
                                >
                                    <Gift size={18} /> Claim
                                </button>
                            )}
                        </motion.div>
                    ))}
                </div>

            </div>
        </div>
    );
}