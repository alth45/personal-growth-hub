"use client"
import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Play, Pause, CloudRain, Coffee, Volume2, CheckCircle2, Zap } from 'lucide-react';
import { addQuickInsight } from '@/app/actions/projects'; // Kita reuse action insight
import { addXp } from '@/app/actions/projects'; // Import addXp manual kalau perlu client side trigger, tapi better lewat server action wrapper
import { updateQuestProgress } from '@/app/actions/kaizen';

// --- Sound Assets (Bisa diganti file lokal nanti) ---
const SOUNDS = [
    { id: 'rain', name: 'Rainy Mood', icon: CloudRain, url: 'https://cdn.pixabay.com/audio/2022/05/17/audio_173b9d7997.mp3' },
    { id: 'cafe', name: 'Coffee Shop', icon: Coffee, url: 'https://cdn.pixabay.com/audio/2022/05/27/audio_1808fbf07a.mp3' },
    { id: 'white', name: 'White Noise', icon: Volume2, url: 'https://cdn.pixabay.com/audio/2022/01/18/audio_d0a13f69d2.mp3' }
];

export default function FocusModal({ isOpen, onClose, project }: { isOpen: boolean, onClose: () => void, project: any }) {
    const [timeLeft, setTimeLeft] = useState(25 * 60); // 25 Menit (Pomodoro Standard)
    const [isActive, setIsActive] = useState(false);
    const [sessionGoal, setSessionGoal] = useState('');
    const [activeSound, setActiveSound] = useState<string | null>(null);
    const [isFinished, setIsFinished] = useState(false);
    const [sessionInsight, setSessionInsight] = useState('');

    const audioRef = useRef<HTMLAudioElement | null>(null);

    // --- TIMER LOGIC ---
    useEffect(() => {
        let interval: any = null;
        if (isActive && timeLeft > 0) {
            interval = setInterval(() => {
                setTimeLeft((prev) => prev - 1);
            }, 1000);
        } else if (timeLeft === 0) {
            // Timer Selesai
            setIsActive(false);
            setIsFinished(true);
            if (audioRef.current) audioRef.current.pause();
        }
        return () => clearInterval(interval);
    }, [isActive, timeLeft]);

    // --- SOUND LOGIC ---
    useEffect(() => {
        if (audioRef.current) {
            if (activeSound && isActive) {
                audioRef.current.src = SOUNDS.find(s => s.id === activeSound)?.url || '';
                audioRef.current.play().catch(e => console.log("Audio play failed", e));
                audioRef.current.loop = true;
            } else {
                audioRef.current.pause();
            }
        }
    }, [activeSound, isActive]);

    // --- FORMAT TIME (MM:SS) ---
    const formatTime = (seconds: number) => {
        const m = Math.floor(seconds / 60);
        const s = seconds % 60;
        return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
    };

    const handleFinishSession = async () => {
        if (sessionInsight.trim()) {
            await addQuickInsight(project.id, `[Focus Session] ${sessionInsight}`);
        }
        await updateQuestProgress('FOCUS', 1);
        // Tutup Modal & Reset
        onClose();
        setTimeLeft(25 * 60);
        setIsFinished(false);
        setSessionInsight('');
        setActiveSound(null);
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-[90] bg-zinc-950 flex flex-col items-center justify-center text-white">
            {/* Hidden Audio Player */}
            <audio ref={audioRef} className="hidden" />

            {/* Background Decoration */}
            <div className="absolute inset-0 bg-gradient-to-br from-indigo-900/20 to-black pointer-events-none" />

            {/* --- PHASE 1: TIMER ACTIVE --- */}
            {!isFinished ? (
                <div className="relative z-10 w-full max-w-md p-6 text-center">
                    {/* Close Button */}
                    <button onClick={onClose} className="absolute top-0 right-6 text-zinc-500 hover:text-white">
                        <X size={24} />
                    </button>

                    <div className="mb-8">
                        <span className="inline-block px-3 py-1 rounded-full bg-zinc-800 text-xs font-bold uppercase tracking-widest text-zinc-400 mb-4">
                            Flow State Chamber
                        </span>
                        <h2 className="text-xl font-medium text-zinc-300">
                            {project.title}
                        </h2>
                        {/* Input Goal Kecil */}
                        <input
                            placeholder="Apa target fokus kamu sesi ini?"
                            value={sessionGoal}
                            onChange={e => setSessionGoal(e.target.value)}
                            className="mt-4 w-full bg-transparent text-center text-zinc-500 placeholder:text-zinc-700 focus:text-white outline-none border-b border-zinc-800 focus:border-indigo-500 transition-all pb-2"
                        />
                    </div>

                    {/* TIMER BIG DISPLAY */}
                    <div className="text-[6rem] font-black leading-none tabular-nums tracking-tighter mb-10 font-mono">
                        {formatTime(timeLeft)}
                    </div>

                    {/* CONTROLS */}
                    <div className="flex justify-center gap-6 mb-12">
                        <button
                            onClick={() => setIsActive(!isActive)}
                            className="w-16 h-16 rounded-full bg-white text-black flex items-center justify-center hover:scale-110 transition-transform shadow-xl shadow-white/20"
                        >
                            {isActive ? <Pause size={28} fill="black" /> : <Play size={28} fill="black" className="ml-1" />}
                        </button>
                    </div>

                    {/* SOUND SELECTOR */}
                    <div className="bg-zinc-900/50 backdrop-blur-md p-2 rounded-2xl inline-flex gap-2">
                        {SOUNDS.map(sound => (
                            <button
                                key={sound.id}
                                onClick={() => setActiveSound(activeSound === sound.id ? null : sound.id)}
                                className={`p-3 rounded-xl transition-all ${activeSound === sound.id
                                    ? 'bg-indigo-600 text-white shadow-lg'
                                    : 'text-zinc-500 hover:bg-zinc-800 hover:text-zinc-300'
                                    }`}
                                title={sound.name}
                            >
                                <sound.icon size={20} />
                            </button>
                        ))}
                    </div>
                </div>
            ) : (
                // --- PHASE 2: SESSION COMPLETE (INSIGHT CAPTURE) ---
                <motion.div
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="relative z-10 w-full max-w-lg p-8 bg-zinc-900 rounded-3xl border border-zinc-800 text-center"
                >
                    <div className="w-16 h-16 bg-green-500/20 text-green-500 rounded-full flex items-center justify-center mx-auto mb-6">
                        <CheckCircle2 size={32} />
                    </div>
                    <h2 className="text-3xl font-bold mb-2">Session Complete!</h2>
                    <p className="text-zinc-400 mb-8">Otakmu baru saja naik level. Jangan biarkan idemu hilang.</p>

                    <div className="text-left mb-6">
                        <label className="text-xs font-bold text-zinc-500 uppercase ml-1">Quick Capture Insight</label>
                        <textarea
                            autoFocus
                            placeholder="Apa satu hal penting yang kamu pelajari/selesaikan barusan?"
                            value={sessionInsight}
                            onChange={e => setSessionInsight(e.target.value)}
                            className="w-full h-32 mt-2 bg-black/50 border border-zinc-700 rounded-xl p-4 text-white placeholder:text-zinc-600 focus:ring-2 ring-indigo-500 outline-none resize-none"
                        />
                    </div>

                    <button
                        onClick={handleFinishSession}
                        className="w-full py-4 bg-white text-black font-bold rounded-xl hover:bg-zinc-200 transition-colors flex items-center justify-center gap-2"
                    >
                        <Zap size={18} fill="black" />
                        Save Insight & Claim XP
                    </button>
                </motion.div>
            )}
        </div>
    );
}