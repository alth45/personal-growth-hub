"use client"
import { motion } from 'framer-motion';
import { Target, Trophy, Calendar } from 'lucide-react';

export default function RetroReportView({ report }: { report: any }) {
    if (!report) return null;

    return (
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
            {/* Header Periode (Opsional) */}
            <div className="flex items-center gap-2 text-zinc-500 text-sm font-bold uppercase tracking-widest">
                <Calendar size={14} />
                Periode: {report.period_start} - {report.period_end}
            </div>

            {/* Score Card */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="md:col-span-1 bg-gradient-to-br from-zinc-900 to-black text-white p-8 rounded-3xl flex flex-col justify-center items-center shadow-xl">
                    <span className="text-sm font-bold text-zinc-400 uppercase tracking-widest mb-2">Growth Score</span>
                    <div className="text-7xl font-black bg-clip-text text-transparent bg-gradient-to-b from-white to-zinc-400">
                        {report.score}
                    </div>
                    <div className="mt-4 px-4 py-1 bg-white/10 text-white rounded-full text-xs font-bold uppercase border border-white/10">
                        Weekly Performance
                    </div>
                </div>

                <div className="md:col-span-2 bg-white dark:bg-zinc-900 p-8 rounded-3xl border border-zinc-200 dark:border-zinc-800 flex flex-col justify-center shadow-sm">
                    <h3 className="text-sm font-bold text-zinc-400 uppercase tracking-widest mb-4">Coach's Summary</h3>
                    <p className="text-xl font-medium leading-relaxed italic text-zinc-700 dark:text-zinc-300">
                        "{report.summary}"
                    </p>
                </div>
            </div>

            {/* Focus Items */}
            <div className="bg-blue-600 text-white p-8 rounded-3xl shadow-xl shadow-blue-500/20 relative overflow-hidden">
                <Trophy className="absolute -right-6 -bottom-6 w-48 h-48 text-white/10" />
                <h3 className="text-lg font-bold mb-6 flex items-center gap-2 relative z-10">
                    <Target size={24} /> 3 Strategic Focus for Next Week
                </h3>
                <div className="grid gap-4 relative z-10">
                    {report.focus_next_week?.map((item: string, i: number) => (
                        <div key={i} className="bg-white/10 backdrop-blur-md p-4 rounded-2xl flex items-center gap-4 border border-white/10 hover:bg-white/20 transition-colors">
                            <div className="w-8 h-8 bg-white text-blue-600 rounded-full flex items-center justify-center font-black shrink-0">{i + 1}</div>
                            <p className="font-bold">{item}</p>
                        </div>
                    ))}
                </div>
            </div>
        </motion.div>
    );
}