"use client"
import { useState } from 'react';
import Navbar from '../components/Navbar';
import { generateWeeklyRetro, saveRetro } from '@/app/actions/retro'; // Import action baru
import { BarChart3, Zap, Loader2, Sparkles, History, Save } from 'lucide-react';
import RetroReportView from "./RetroReportView"; // Import komponen tampilan
import Link from 'next/link';
import { useRouter } from 'next/navigation';

export default function AnalyticsPage() {
    const [isGenerating, setIsGenerating] = useState(false);
    const [isSaving, setIsSaving] = useState(false);
    const [report, setReport] = useState<any>(null); // Ini data preview
    const router = useRouter();

    const handleGenerate = async () => {
        setIsGenerating(true);
        const res = await generateWeeklyRetro(); // Skrg return preview doang
        if (res.success) {
            setReport(res.data);
        } else {
            alert("Gagal generate, coba lagi nanti.");
        }
        setIsGenerating(false);
    };

    const handleSave = async () => {
        if (!report) return;
        setIsSaving(true);
        const res = await saveRetro(report); // Simpan ke DB
        if (res.success) {
            router.push('/retro/history'); // Redirect ke history
        } else {
            alert("Gagal menyimpan.");
        }
        setIsSaving(false);
    };

    return (
        <div className="min-h-screen bg-zinc-50 dark:bg-black text-zinc-900 dark:text-zinc-100 p-8">
            <div className="max-w-4xl mx-auto">
                <div className="mb-8 flex justify-between items-end">
                    <div>
                        <h1 className="text-4xl font-black mb-2 flex items-center gap-3">
                            <BarChart3 className="text-blue-500" size={32} /> Analytics
                        </h1>
                        <p className="text-zinc-500">Evaluasi performa mingguanmu dengan AI Coach.</p>
                    </div>
                    {/* Tombol ke History Page */}
                    <Link href="/retro/history" className="flex items-center gap-2 font-bold text-zinc-500 hover:text-blue-600 transition-colors px-4 py-2 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl hover:shadow-md">
                        <History size={18} /> Riwayat Laporan
                    </Link>
                </div>

                <div className="mb-12"><Navbar /></div>

                {!report ? (
                    // TAMPILAN AWAL (BELUM GENERATE)
                    <div className="bg-white dark:bg-zinc-900 border-2 border-dashed border-zinc-200 dark:border-zinc-800 rounded-3xl p-12 text-center">
                        <div className="w-20 h-20 bg-blue-100 dark:bg-blue-900/30 rounded-full flex items-center justify-center mx-auto mb-6">
                            <Sparkles className="text-blue-600" size={32} />
                        </div>
                        <h2 className="text-2xl font-bold mb-2">Siap untuk Review Mingguan?</h2>
                        <p className="text-zinc-500 mb-8 max-w-sm mx-auto">AI akan menganalisa seluruh aktivitasmu 7 hari terakhir.</p>
                        <button
                            onClick={handleGenerate}
                            disabled={isGenerating}
                            className="px-8 py-4 bg-blue-600 text-white rounded-2xl font-black hover:bg-blue-700 transition-all flex items-center gap-3 mx-auto shadow-xl shadow-blue-500/20 disabled:opacity-50"
                        >
                            {isGenerating ? <Loader2 className="animate-spin" /> : <Zap size={20} fill="white" />}
                            {isGenerating ? "Analyzing..." : "Generate Report"}
                        </button>
                    </div>
                ) : (
                    // TAMPILAN PREVIEW + TOMBOL SAVE
                    <div>
                        <RetroReportView report={report} />

                        {/* Action Bar Bawah */}
                        <div className="mt-8 flex justify-end gap-4 p-4 bg-white dark:bg-zinc-900 rounded-2xl border border-zinc-200 dark:border-zinc-800 shadow-lg sticky bottom-8">
                            <button
                                onClick={() => setReport(null)}
                                className="px-6 py-3 font-bold text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-100"
                            >
                                Buang & Ulangi
                            </button>
                            <button
                                onClick={handleSave}
                                disabled={isSaving}
                                className="px-8 py-3 bg-green-600 hover:bg-green-700 text-white rounded-xl font-bold flex items-center gap-2 shadow-lg shadow-green-500/20 disabled:opacity-50 transition-all"
                            >
                                {isSaving ? <Loader2 className="animate-spin" size={18} /> : <Save size={18} />}
                                Simpan ke Riwayat
                            </button>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}