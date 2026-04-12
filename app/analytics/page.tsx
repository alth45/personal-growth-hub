"use client"
import { useState } from 'react';
import Navbar from '../components/Navbar';
import { generateGrowthReport } from '@/app/actions/analytics';
import { Activity, BrainCircuit, Target, Zap, Loader2, GitMerge } from 'lucide-react';
import NeuronNetwork from '../components/analytics/NeuronNetwork';

export default function AnalyticsPage() {
    const [report, setReport] = useState<any>(null);
    const [loading, setLoading] = useState(false);

    const handleAnalyze = async () => {
        setLoading(true);
        try {
            const data = await generateGrowthReport();
            if (data.error) {
                alert(data.error);
            } else {
                setReport(data.data);
            }
        } catch (e) {
            alert("Terjadi kesalahan.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <main className="min-h-screen bg-zinc-50 dark:bg-black text-zinc-900 dark:text-zinc-100 font-sans">
            <div className="max-w-5xl mx-auto px-4 py-10">

                <header className="mb-8">
                    <h1 className="text-3xl font-extrabold mb-2 flex items-center gap-2">
                        Growth Analytics <Activity className="text-blue-500" />
                    </h1>
                    <p className="text-zinc-500 mb-6">Biarkan AI mengukur seberapa "lurus" jalan ninjamu.</p>
                    <Navbar />
                </header>

                {/* Tombol Trigger Analisa */}
                {!report && !loading && (
                    <div className="text-center py-20 bg-white dark:bg-zinc-900 rounded-3xl border border-dashed border-zinc-300 dark:border-zinc-800">
                        <BrainCircuit size={48} className="mx-auto text-zinc-300 mb-4" />
                        <h3 className="text-xl font-bold mb-2">Ready to connect the dots?</h3>
                        <p className="text-zinc-500 mb-6 max-w-md mx-auto">AI akan membaca seluruh card dan insight kamu untuk menemukan pola tersembunyi.</p>
                        <button
                            onClick={handleAnalyze}
                            className="bg-blue-600 hover:bg-blue-700 text-white px-8 py-3 rounded-xl font-bold shadow-lg shadow-blue-500/30 transition-all active:scale-95"
                        >
                            Start AI Analysis
                        </button>
                    </div>
                )}

                {/* Loading State */}
                {loading && (
                    <div className="flex flex-col items-center justify-center py-20 space-y-4">
                        <Loader2 size={40} className="animate-spin text-blue-500" />
                        <p className="text-zinc-500 animate-pulse">Menghubungkan neuron data kamu...</p>
                    </div>
                )}

                {/* Result Dashboard */}
                {report && (
                    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">

                        <div className="mt-8">
                            <h3 className="font-bold text-xl mb-6 flex items-center gap-2">
                                <BrainCircuit className="text-blue-500" />
                                Your Knowledge Neural Map
                            </h3>
                            <NeuronNetwork data={report.graphData} />
                        </div>
                        {/* 1. Score Cards */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            {/* Consistency Score */}
                            <div className="bg-white dark:bg-zinc-900 p-6 rounded-3xl border border-zinc-200 dark:border-zinc-800 shadow-sm relative overflow-hidden">
                                <div className="absolute top-0 right-0 p-4 opacity-10">
                                    <Target size={100} />
                                </div>
                                <h3 className="text-zinc-500 font-bold text-sm uppercase tracking-wider mb-2">Consistency Score</h3>
                                <div className="flex items-end gap-3 mb-4">
                                    <span className="text-5xl font-black text-zinc-800 dark:text-zinc-100">{report.consistencyScore}</span>
                                    <span className="text-xl font-medium text-zinc-400 mb-1">/ 100</span>
                                </div>
                                <div className="w-full bg-zinc-100 dark:bg-zinc-800 h-3 rounded-full overflow-hidden mb-4">
                                    <div
                                        className={`h-full rounded-full ${report.consistencyScore > 70 ? 'bg-green-500' : 'bg-orange-500'}`}
                                        style={{ width: `${report.consistencyScore}%` }}
                                    />
                                </div>
                                <p className="text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed">
                                    {report.consistencyAnalysis}
                                </p>
                            </div>

                            {/* Depth Level */}
                            <div className="bg-gradient-to-br from-indigo-600 to-purple-700 text-white p-6 rounded-3xl shadow-xl shadow-indigo-500/20">
                                <h3 className="text-indigo-200 font-bold text-sm uppercase tracking-wider mb-2">Knowledge Depth</h3>
                                <div className="text-4xl font-black mb-4 flex items-center gap-2">
                                    {report.depthLevel} <Zap fill="currentColor" />
                                </div>
                                <p className="text-sm text-indigo-100 leading-relaxed opacity-90">
                                    {report.depthAnalysis}
                                </p>
                            </div>
                        </div>

                        {/* 2. Connected Dots (Insight Connections) */}
                        <div className="bg-white dark:bg-zinc-900 p-8 rounded-3xl border border-zinc-200 dark:border-zinc-800 shadow-sm">
                            <h3 className="font-bold text-xl mb-6 flex items-center gap-2">
                                <GitMerge className="text-blue-500" />
                                Connected Insights
                            </h3>
                            <div className="space-y-4">
                                {report.connections.map((conn: string, idx: number) => (
                                    <div key={idx} className="flex gap-4 p-4 bg-zinc-50 dark:bg-zinc-800/50 rounded-2xl border border-zinc-100 dark:border-zinc-700">
                                        <div className="mt-1">
                                            <div className="w-2 h-2 bg-blue-500 rounded-full ring-4 ring-blue-100 dark:ring-blue-900/30" />
                                            <div className="w-0.5 h-full bg-zinc-200 dark:bg-zinc-700 mx-auto mt-1" />
                                        </div>
                                        <p className="text-sm font-medium text-zinc-700 dark:text-zinc-300">{conn}</p>
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* 3. AI Recommendation */}
                        <div className="bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 p-6 rounded-3xl">
                            <h3 className="font-bold text-yellow-800 dark:text-yellow-500 mb-2">🚀 Next Step Recommendation</h3>
                            <p className="text-yellow-900 dark:text-yellow-200 font-medium">"{report.recommendation}"</p>
                        </div>

                        {/* Tombol Reset */}
                        <button
                            onClick={() => setReport(null)}
                            className="w-full py-4 text-zinc-400 hover:text-zinc-600 text-sm font-bold"
                        >
                            Analyze Again
                        </button>

                    </div>
                )}

            </div>
        </main>
    );
}
