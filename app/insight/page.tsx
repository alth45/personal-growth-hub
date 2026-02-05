// src/app/insights/page.tsx
import { Sparkles } from 'lucide-react';

export default function InsightHub() {
    // Logic: Ambil semua insights dari semua project user
    const allInsights = []; // Fetch from DB nantinya

    return (
        <div className="max-w-4xl mx-auto py-12 px-4">
            <div className="flex items-center justify-between mb-8">
                <h1 className="text-3xl font-bold">Knowledge Hub</h1>
                <button className="flex items-center gap-2 bg-gradient-to-r from-purple-600 to-blue-600 text-white px-4 py-2 rounded-xl text-sm font-semibold">
                    <Sparkles size={16} />
                    AI Summary
                </button>
            </div>

            <div className="space-y-6">
                {/* Timeline View */}
                <div className="relative border-l-2 border-zinc-200 dark:border-zinc-800 ml-4 pl-8 space-y-10">
                    <div className="relative">
                        <span className="absolute -left-[41px] top-0 w-4 h-4 rounded-full bg-blue-600 ring-4 ring-white dark:ring-black" />
                        <p className="text-xs font-bold text-zinc-400 mb-1">JANUARY 26, 2026</p>
                        <div className="p-4 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl shadow-sm">
                            <p className="text-sm font-medium">"Baru nemu cara optimalin database query di Supabase lewat RLS."</p>
                            <div className="mt-2 text-[10px] text-blue-500 font-bold uppercase tracking-widest">
                                From: SaaS Development
                            </div>
                        </div>
                    </div>
                    {/* Repeat for other insights */}
                </div>
            </div>
        </div>
    );
}