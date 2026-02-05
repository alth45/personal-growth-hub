"use client"
import { useState, useEffect } from 'react';
import Navbar from '../components/Navbar';
import { getSkills } from '../actions/skills';
import { Trophy, Star, Zap, Crown, Shield } from 'lucide-react';
import { motion } from 'framer-motion';

export default function SkillsPage() {
    const [skills, setSkills] = useState<any[]>([]);

    useEffect(() => {
        loadSkills();
    }, []);

    const loadSkills = async () => {
        const data = await getSkills();
        setSkills(data);
    };

    // Helper: Tentukan Rank berdasarkan Level
    const getRank = (level: number) => {
        if (level >= 50) return { name: 'Grandmaster', color: 'text-yellow-500', icon: Crown, bg: 'bg-yellow-500/10 border-yellow-500' };
        if (level >= 20) return { name: 'Master', color: 'text-purple-500', icon: Star, bg: 'bg-purple-500/10 border-purple-500' };
        if (level >= 10) return { name: 'Expert', color: 'text-pink-500', icon: Zap, bg: 'bg-pink-500/10 border-pink-500' };
        if (level >= 5) return { name: 'Intermediate', color: 'text-blue-500', icon: Shield, bg: 'bg-blue-500/10 border-blue-500' };
        return { name: 'Novice', color: 'text-zinc-500', icon: Star, bg: 'bg-zinc-100 dark:bg-zinc-800 border-zinc-200' };
    };

    return (
        <div className="min-h-screen bg-zinc-50 dark:bg-black text-zinc-900 dark:text-zinc-100 p-8 font-sans">
            <div className="max-w-4xl mx-auto">

                <div className="mb-8">
                    <h1 className="text-4xl font-black mb-2 flex items-center gap-3">
                        <Trophy className="text-yellow-500 fill-yellow-500" size={32} /> Skill Mastery
                    </h1>
                    <p className="text-zinc-500">Gamifikasi keahlianmu. Semakin banyak kamu mencatat, semakin tinggi levelmu.</p>
                </div>

                <div className="mb-12"><Navbar /></div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {skills.length === 0 && (
                        <div className="col-span-2 text-center py-20 bg-white dark:bg-zinc-900 rounded-3xl border border-dashed border-zinc-200 dark:border-zinc-800">
                            <p className="text-zinc-400">Belum ada skill yang terdeteksi.</p>
                            <p className="text-sm text-zinc-500">Mulai buat Insight dengan #Tags untuk menaikkan level.</p>
                        </div>
                    )}

                    {skills.map((skill, index) => {
                        const rank = getRank(skill.level);
                        const maxXp = skill.level * 100;
                        const progress = (skill.xp / maxXp) * 100;

                        return (
                            <motion.div
                                key={skill.id}
                                initial={{ opacity: 0, scale: 0.9 }}
                                animate={{ opacity: 1, scale: 1 }}
                                transition={{ delay: index * 0.1 }}
                                className={`p-6 rounded-3xl border-2 ${rank.bg} relative overflow-hidden group`}
                            >
                                {/* Background Rank Icon (Faded) */}
                                <rank.icon className={`absolute -right-4 -bottom-4 w-32 h-32 opacity-10 ${rank.color}`} />

                                <div className="relative z-10">
                                    <div className="flex justify-between items-start mb-4">
                                        <div>
                                            <h3 className="text-2xl font-black capitalize">{skill.name}</h3>
                                            <div className={`flex items-center gap-1 text-xs font-bold uppercase tracking-widest ${rank.color}`}>
                                                <rank.icon size={12} /> {rank.name}
                                            </div>
                                        </div>
                                        <div className="text-center">
                                            <span className="block text-3xl font-black">{skill.level}</span>
                                            <span className="text-[10px] text-zinc-400 uppercase font-bold">Level</span>
                                        </div>
                                    </div>

                                    {/* Progress Bar */}
                                    <div className="w-full bg-white/50 dark:bg-black/20 h-3 rounded-full overflow-hidden backdrop-blur-sm">
                                        <motion.div
                                            initial={{ width: 0 }}
                                            animate={{ width: `${progress}%` }}
                                            transition={{ duration: 1, ease: "easeOut" }}
                                            className={`h-full rounded-full ${rank.color.replace('text-', 'bg-')}`}
                                        />
                                    </div>
                                    <div className="flex justify-between mt-2 text-xs font-bold text-zinc-400">
                                        <span>{skill.xp} XP</span>
                                        <span>{maxXp} XP (Next Lvl)</span>
                                    </div>
                                </div>
                            </motion.div>
                        );
                    })}
                </div>

            </div>
        </div>
    );
}