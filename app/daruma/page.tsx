"use client"
import { useState, useEffect } from 'react';
import Navbar from '../components/Navbar'; // Pastikan path sesuai
import DarumaFigure from '../components/daruma/DarumaFigure';
import {
    createDaruma,
    getActiveDaruma,
    completeDaruma,
    getDarumaCollection,
    getAvailableInsights,
    offerInsightToDaruma
} from '@/app/actions/daruma';
import { motion, AnimatePresence } from 'framer-motion';
import { Flame, Trophy, Scroll, Send, Loader2, Lock } from 'lucide-react';
import confetti from 'canvas-confetti';
import { useToast } from '../components/ui/ToastProvider';

export default function DarumaPage() {
    const { toast } = useToast();
    const [activeDaruma, setActiveDaruma] = useState<any>(null);
    const [collection, setCollection] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    // Form Create State
    const [isCreating, setIsCreating] = useState(false);
    const [title, setTitle] = useState('');
    const [color, setColor] = useState('red');

    // Offering (Strict Sensei) State
    const [availableInsights, setAvailableInsights] = useState<any[]>([]);
    const [selectedInsight, setSelectedInsight] = useState('');
    const [isOffering, setIsOffering] = useState(false);
    const [showOfferModal, setShowOfferModal] = useState(false);

    useEffect(() => {
        loadData();
    }, []);

    const loadData = async () => {
        const active = await getActiveDaruma();
        const coll = await getDarumaCollection();
        setActiveDaruma(active);
        setCollection(coll);
        setLoading(false);
    };

    const handleCreate = async () => {
        if (!title) return;
        await createDaruma(title, 1000, color); // Target fix 1000 XP
        setIsCreating(false);
        loadData();
    };

    const handleOpenOffer = async () => {
        // Load insight yang belum pernah dipakai (Unused)
        const data = await getAvailableInsights();
        setAvailableInsights(data);
        setShowOfferModal(true);
    };

    const handleOffer = async () => {
        if (!selectedInsight) return;
        setIsOffering(true);

        const res = await offerInsightToDaruma(activeDaruma.id, selectedInsight);

        if (res.success) {
            // alert("SENSEI MENERIMA! " + res.message);
            toast("Sensei Menerima!" + res.message);
            setShowOfferModal(false);
            loadData(); // Refresh Progress Daruma
        } else {
            // alert("SENSEI MENOLAK! " + res.message);
            toast("Sensei Menolak!" + res.message);
        }

        setIsOffering(false);
    };

    const handlePaintEye = async () => {
        if (activeDaruma && activeDaruma.current_xp >= activeDaruma.target_xp) {
            // Efek Confetti JEPANG Style
            confetti({
                particleCount: 150,
                spread: 70,
                origin: { y: 0.6 },
                colors: ['#ef4444', '#eab308', '#000000']
            });

            await completeDaruma(activeDaruma.id);
            loadData();
        } else {
            // alert("Belum layak! Selesaikan target XP dulu.");
            toast("Belum layak! Selesaikan target XP dulu.");
        }
    };

    return (
        <div className="min-h-screen bg-zinc-50 dark:bg-black text-zinc-900 dark:text-zinc-100 p-8 font-sans">
            <div className="max-w-4xl mx-auto">

                {/* HEADER */}
                <div className="mb-8">
                    <h1 className="text-4xl font-black mb-2 flex items-center gap-3">
                        <span className="text-red-600 text-5xl">👺</span> Digital Daruma
                    </h1>
                    <p className="text-zinc-500">Filosofi Jepang: Tetapkan tujuan, warnai mata kiri. Selesaikan, warnai mata kanan.</p>
                </div>

                <div className="mb-12"><Navbar /></div>

                {loading ? <div className="text-center py-20 text-zinc-500">Memanggil roh Daruma...</div> : (
                    <div className="space-y-12">

                        {/* --- ACTIVE GOAL AREA --- */}
                        {!activeDaruma ? (
                            // FORM CREATE (Kalau belum ada tujuan)
                            <div className="bg-white dark:bg-zinc-900 p-8 rounded-3xl border-2 border-dashed border-zinc-200 dark:border-zinc-800 text-center">
                                {!isCreating ? (
                                    <div className="py-10">
                                        <div className="scale-75 origin-bottom">
                                            <DarumaFigure color="black" leftEye={false} rightEye={false} />
                                        </div>
                                        <h2 className="text-2xl font-bold mt-6 mb-2">Kamu Tidak Punya Sumpah</h2>
                                        <p className="text-zinc-500 mb-6">Fokuskan energimu pada satu tujuan besar.</p>
                                        <button onClick={() => setIsCreating(true)} className="px-8 py-3 bg-red-600 text-white font-bold rounded-xl hover:bg-red-700 shadow-lg shadow-red-500/30">
                                            Buat Sumpah Baru (New Vow)
                                        </button>
                                    </div>
                                ) : (
                                    <div className="max-w-md mx-auto text-left">
                                        <h3 className="text-xl font-bold mb-4">Set Your Intention</h3>
                                        <div className="space-y-4">
                                            <div>
                                                <label className="text-xs font-bold uppercase text-zinc-400">Apa tujuan besarmu?</label>
                                                <input
                                                    value={title} onChange={e => setTitle(e.target.value)}
                                                    className="w-full mt-1 p-3 bg-zinc-100 dark:bg-zinc-800 rounded-xl font-bold outline-none border-2 border-transparent focus:border-red-500 transition-all"
                                                    placeholder="Contoh: Finish React Course"
                                                    autoFocus
                                                />
                                            </div>
                                            <div>
                                                <label className="text-xs font-bold uppercase text-zinc-400">Pilih Energi (Warna)</label>
                                                <div className="flex gap-4 mt-2">
                                                    {['red', 'gold', 'purple', 'black'].map(c => (
                                                        <button
                                                            key={c} onClick={() => setColor(c)}
                                                            className={`w-10 h-10 rounded-full border-4 ${color === c ? 'border-white ring-2 ring-zinc-500' : 'border-transparent opacity-50'} bg-${c === 'gold' ? 'yellow-500' : c === 'black' ? 'zinc-800' : c + '-600'}`}
                                                        />
                                                    ))}
                                                </div>
                                            </div>
                                            <div className="pt-4 flex gap-2">
                                                <button onClick={() => setIsCreating(false)} className="flex-1 py-3 font-bold text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-300">Batal</button>
                                                <button onClick={handleCreate} className="flex-1 py-3 bg-red-600 text-white font-bold rounded-xl">Mulai Ritual</button>
                                            </div>
                                        </div>
                                    </div>
                                )}
                            </div>
                        ) : (
                            // ACTIVE DARUMA DISPLAY
                            <div className="bg-gradient-to-b from-zinc-100 to-white dark:from-zinc-900 dark:to-black p-10 rounded-3xl border border-zinc-200 dark:border-zinc-800 relative overflow-hidden">
                                {/* Progress Bar Top */}
                                <div className="absolute top-0 left-0 w-full h-2 bg-zinc-200 dark:bg-zinc-800">
                                    <motion.div
                                        className="h-full bg-red-500"
                                        initial={{ width: 0 }}
                                        animate={{ width: `${(activeDaruma.current_xp / activeDaruma.target_xp) * 100}%` }}
                                    />
                                </div>

                                <div className="text-center mb-8">
                                    <span className="bg-red-100 text-red-600 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-widest">Active Vow</span>
                                    <h2 className="text-4xl font-black mt-4 mb-2">{activeDaruma.title}</h2>
                                    <p className="text-zinc-500 font-bold font-mono">
                                        {activeDaruma.current_xp} / {activeDaruma.target_xp} XP
                                    </p>
                                </div>

                                <DarumaFigure
                                    color={activeDaruma.theme_color}
                                    leftEye={true} // Mata kiri selalu ada
                                    rightEye={false} // Mata kanan kosong sampai selesai
                                    onClickRightEye={handlePaintEye} // Klik buat namatin
                                    isWobbling={activeDaruma.current_xp >= activeDaruma.target_xp} // Goyang kalau siap
                                />

                                <div className="text-center mt-8">
                                    {activeDaruma.current_xp >= activeDaruma.target_xp ? (
                                        <p className="text-green-500 font-bold animate-bounce text-lg">
                                            🎯 Tujuan Tercapai! Klik mata kanan Daruma untuk menyelesaikan ritual.
                                        </p>
                                    ) : (
                                        <div className="flex flex-col items-center gap-4">
                                            <p className="text-sm text-zinc-400 italic max-w-md">
                                                "Aku hanya menerima ilmu baru. Sensei akan menolak pengulangan."
                                            </p>

                                            {/* TOMBOL OFFERING */}
                                            <button
                                                onClick={handleOpenOffer}
                                                className="px-6 py-3 bg-zinc-800 hover:bg-red-600 hover:text-white text-zinc-200 rounded-xl font-bold flex items-center gap-2 border border-zinc-700 hover:border-red-500 transition-all hover:scale-105 shadow-lg"
                                            >
                                                <Scroll size={18} /> Persembahkan Insight (Offering)
                                            </button>
                                        </div>
                                    )}
                                </div>
                            </div>
                        )}

                        {/* --- HALL OF FAME (COLLECTION) --- */}
                        {collection.length > 0 && (
                            <div className="pt-8 border-t border-zinc-200 dark:border-zinc-800">
                                <h3 className="text-xl font-bold mb-6 flex items-center gap-2">
                                    <Trophy size={20} className="text-yellow-500" /> Hall of Fame
                                </h3>
                                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                                    {collection.map(d => (
                                        <div key={d.id} className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 p-4 rounded-2xl text-center opacity-75 hover:opacity-100 transition-all hover:scale-105 shadow-sm">
                                            <div className="scale-50 -my-6 origin-center">
                                                <DarumaFigure color={d.theme_color} leftEye={true} rightEye={true} />
                                            </div>
                                            <p className="font-bold text-sm truncate mt-4">{d.title}</p>
                                            <p className="text-[10px] text-zinc-500 font-mono mt-1">
                                                Completed: {new Date(d.completed_at).toLocaleDateString()}
                                            </p>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}

                        {/* --- MODAL OFFERING (POPUP) --- */}
                        <AnimatePresence>
                            {showOfferModal && (
                                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
                                    <motion.div
                                        initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}
                                        exit={{ scale: 0.95, opacity: 0 }}
                                        className="bg-zinc-900 w-full max-w-lg rounded-3xl p-6 border border-zinc-700 shadow-2xl relative"
                                    >
                                        <h3 className="text-xl font-bold text-white mb-2 flex items-center gap-2">
                                            <Flame className="text-red-500" /> Ritual Persembahan
                                        </h3>
                                        <p className="text-zinc-400 text-sm mb-6 leading-relaxed">
                                            Pilih Insight untuk dikorbankan ke Daruma ini.
                                            <br />
                                            <span className="text-red-400 italic">"AI Sensei akan menilai apakah ini materi BARU atau sekadar pengulangan."</span>
                                        </p>

                                        {availableInsights.length === 0 ? (
                                            <div className="text-center py-8 bg-black/30 rounded-xl mb-6 border border-zinc-800 border-dashed">
                                                <Lock className="mx-auto text-zinc-500 mb-2" />
                                                <p className="text-zinc-400 text-sm font-bold">Stok Insight Kosong</p>
                                                <p className="text-xs text-zinc-600 mt-1">Pergi ke Dashboard dan catat ilmu baru dulu!</p>
                                            </div>
                                        ) : (
                                            <div className="space-y-4 mb-6">
                                                <select
                                                    value={selectedInsight}
                                                    onChange={e => setSelectedInsight(e.target.value)}
                                                    className="w-full p-4 bg-black rounded-xl border border-zinc-700 text-white outline-none focus:border-red-500 appearance-none cursor-pointer hover:border-zinc-500 transition-colors"
                                                >
                                                    <option value="">-- Pilih Insight untuk Dikorbankan --</option>
                                                    {availableInsights.map(ins => (
                                                        <option key={ins.id} value={ins.id}>
                                                            {ins.title}
                                                        </option>
                                                    ))}
                                                </select>
                                            </div>
                                        )}

                                        <div className="flex gap-3">
                                            <button
                                                onClick={() => setShowOfferModal(false)}
                                                className="flex-1 py-3 font-bold text-zinc-500 hover:text-white hover:bg-zinc-800 rounded-xl transition-colors"
                                            >
                                                Batal
                                            </button>
                                            <button
                                                onClick={handleOffer}
                                                disabled={!selectedInsight || isOffering}
                                                className="flex-1 py-3 bg-red-600 hover:bg-red-700 text-white rounded-xl font-bold flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed shadow-lg shadow-red-900/20"
                                            >
                                                {isOffering ? <Loader2 className="animate-spin" /> : <Send size={16} />}
                                                {isOffering ? "Sensei Menilai..." : "Korbankan Insight"}
                                            </button>
                                        </div>
                                    </motion.div>
                                </div>
                            )}
                        </AnimatePresence>

                    </div>
                )}
            </div>
        </div>
    );
}