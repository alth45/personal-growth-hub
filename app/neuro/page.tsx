"use client"
import { useState, useEffect } from 'react';
import Navbar from '../components/Navbar';
import { analyzeNeuroProfile, getNeuroProfile } from '@/app/actions/neuro';
import { motion } from 'framer-motion';
import { Brain, Sparkles, Loader2, RefreshCcw, ScanLine, Microscope } from 'lucide-react';

export default function NeuroPage() {
    const [loading, setLoading] = useState(true);
    const [analyzing, setAnalyzing] = useState(false);
    const [profile, setProfile] = useState<any>(null);
    const [analysisResult, setAnalysisResult] = useState<any>(null); // Buat nampung teks analisis AI

    useEffect(() => {
        loadProfile();
    }, []);

    const loadProfile = async () => {
        const data = await getNeuroProfile();
        setProfile(data);
        setLoading(false);
    };

    const handleScan = async () => {
        setAnalyzing(true);
        const res = await analyzeNeuroProfile();
        if (res.success) {
            setProfile({
                dominance: res.data.dominance,
                left_score: res.data.left_score,
                right_score: res.data.right_score
            });
            setAnalysisResult(res.data); // Simpan detail analisis buat ditampilkan
        } else {
            alert(res.message);
        }
        setAnalyzing(false);
    };

    // --- KOMPONEN VISUALISASI OTAK ---
    const renderBrainVisual = () => {
        if (!profile) return null;
        return (
            <div className="relative w-64 h-64 mx-auto mb-8 flex items-center justify-center">
                {/* Brain Circle Left */}
                <motion.div
                    initial={{ scale: 0 }} animate={{ scale: 1 }}
                    className={`absolute left-0 w-32 h-64 bg-gradient-to-r from-pink-600 to-pink-400 rounded-l-full opacity-50 blur-xl ${profile.dominance === 'Left-Brained' ? 'opacity-100 blur-md' : ''}`}
                />
                {/* Brain Circle Right */}
                <motion.div
                    initial={{ scale: 0 }} animate={{ scale: 1 }}
                    className={`absolute right-0 w-32 h-64 bg-gradient-to-l from-purple-600 to-purple-400 rounded-r-full opacity-50 blur-xl ${profile.dominance === 'Right-Brained' ? 'opacity-100 blur-md' : ''}`}
                />
                <Brain size={120} className="relative z-10 text-white drop-shadow-lg" />

                {/* Percentage Label */}
                <div className="absolute left-4 top-1/2 -translate-y-1/2 text-white font-black text-xl z-20">
                    {profile.left_score}%
                </div>
                <div className="absolute right-4 top-1/2 -translate-y-1/2 text-white font-black text-xl z-20">
                    {profile.right_score}%
                </div>
            </div>
        )
    };

    return (
        <div className="min-h-screen bg-zinc-50 dark:bg-black text-zinc-900 dark:text-zinc-100 p-8 font-sans">
            <div className="max-w-4xl mx-auto">

                <div className="mb-8">
                    <h1 className="text-4xl font-black mb-2 flex items-center gap-3">
                        <Microscope className="text-pink-500" size={32} /> Neuro-Linguistic Analysis
                    </h1>
                    <p className="text-zinc-500">AI membedah gaya belajarmu berdasarkan data Insight & Cards yang kamu buat.</p>
                </div>

                <div className="mb-12"><Navbar /></div>

                {loading ? (
                    <div className="text-center py-20 animate-pulse text-zinc-400">Loading profile data...</div>
                ) : !profile ? (
                    // --- EMPTY STATE (BELUM ADA DATA) ---
                    <div className="bg-white dark:bg-zinc-900 border-2 border-dashed border-zinc-200 dark:border-zinc-800 rounded-3xl p-12 text-center">
                        <ScanLine size={64} className="mx-auto text-zinc-300 mb-6 animate-pulse" />
                        <h2 className="text-2xl font-bold mb-2">Belum ada Data Otak</h2>
                        <p className="text-zinc-500 mb-8 max-w-md mx-auto">
                            Sistem membutuhkan data Insight/Notes kamu untuk menganalisa pola bahasamu.
                        </p>
                        <button
                            onClick={handleScan}
                            disabled={analyzing}
                            className="px-8 py-4 bg-pink-600 text-white rounded-2xl font-black hover:bg-pink-700 transition-all flex items-center gap-3 mx-auto shadow-xl shadow-pink-500/20 disabled:opacity-50"
                        >
                            {analyzing ? <Loader2 className="animate-spin" /> : <Sparkles size={20} fill="white" />}
                            {analyzing ? "Analyzing Patterns..." : "Start AI Analysis"}
                        </button>
                    </div>
                ) : (
                    // --- RESULT DASHBOARD ---
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-start">

                        {/* KIRI: Visualisasi & Skor */}
                        <div className="bg-zinc-900 text-white p-8 rounded-3xl relative overflow-hidden text-center shadow-2xl">
                            <div className="absolute top-0 left-0 w-full h-full bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-20" />

                            <p className="text-zinc-400 font-bold uppercase tracking-widest text-xs mb-8">Dominance Detected</p>

                            {renderBrainVisual()}

                            <h2 className="text-4xl font-black mb-2">{profile.dominance}</h2>
                            <p className="text-zinc-400 text-sm">
                                Based on your writing syntax & structure.
                            </p>

                            <button
                                onClick={handleScan}
                                disabled={analyzing}
                                className="mt-8 px-6 py-2 bg-white/10 hover:bg-white/20 rounded-full text-xs font-bold transition-colors flex items-center gap-2 mx-auto"
                            >
                                {analyzing ? <Loader2 size={12} className="animate-spin" /> : <RefreshCcw size={12} />}
                                Update Analysis
                            </button>
                        </div>

                        {/* KANAN: Analisis Textual */}
                        <div className="space-y-6">
                            {/* Kotak Analisis (Hanya muncul kalau abis scan atau ada data tersimpan di state/db) */}
                            <div className="bg-white dark:bg-zinc-900 p-8 rounded-3xl border border-zinc-200 dark:border-zinc-800">
                                <h3 className="font-bold flex items-center gap-2 mb-4 text-pink-600">
                                    <Microscope size={20} /> Evidence Based Analysis
                                </h3>
                                <p className="text-zinc-600 dark:text-zinc-300 leading-relaxed italic">
                                    "{analysisResult?.analysis || "Pola bahasamu menunjukkan kecenderungan spesifik dalam memproses informasi baru."}"
                                </p>
                            </div>

                            {/* Rekomendasi */}
                            <div className="bg-gradient-to-br from-indigo-600 to-blue-600 text-white p-8 rounded-3xl shadow-lg relative overflow-hidden">
                                <Brain className="absolute -right-6 -bottom-6 w-32 h-32 text-white/10" />
                                <h3 className="font-bold mb-4 relative z-10 flex items-center gap-2">
                                    Strategic Advice
                                </h3>
                                <p className="text-indigo-100 leading-relaxed relative z-10 font-medium">
                                    {analysisResult?.recommendation || "Lakukan scan ulang untuk mendapatkan strategi belajar terbaru."}
                                </p>
                            </div>
                        </div>
                    </div>
                )}

            </div>
        </div>
    );
}