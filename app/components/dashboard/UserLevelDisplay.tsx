import { Zap, Trophy } from 'lucide-react';

export default function UserLevelDisplay({ stats, name }: { stats: any, name: string | null }) {
    const xpToNext = stats.level * 100;
    const progress = (stats.xp / xpToNext) * 100; // Simplified logic logic level XP nya harus disesuaikan nanti biar gak numpuk

    // Rumus XP Bar RPG yang benar biasanya: (Current XP - XP at start of level) / (XP needed for next level)
    // Tapi buat simpel visualisasi sekarang kita anggap XP reset tiap level atau kumulatif sederhana.
    // Kita pakai visualisasi sederhana: Sisa XP menuju level depan.

    return (
        <div className="flex items-center gap-4 bg-white dark:bg-zinc-900 p-4 rounded-2xl border border-zinc-200 dark:border-zinc-800 shadow-sm">
            <div className="relative">
                <div className="w-12 h-12 rounded-full bg-gradient-to-tr from-yellow-400 to-orange-500 flex items-center justify-center text-white font-black text-xl shadow-lg shadow-orange-500/30">
                    {stats.level}
                </div>
                <div className="absolute -bottom-1 -right-1 bg-blue-600 text-[10px] font-bold text-white px-1.5 py-0.5 rounded-md border-2 border-white dark:border-zinc-900">
                    LVL
                </div>
            </div>

            <div className="flex-1 min-w-[200px]">
                <div className="flex justify-between text-xs font-bold mb-1.5">
                    <span className="text-zinc-700 dark:text-zinc-200">Mastery Progress</span>
                    <span className="text-orange-500">{stats.xp} XP</span>
                </div>
                <div className="h-2.5 w-full bg-zinc-100 dark:bg-zinc-800 rounded-full overflow-hidden">
                    <div
                        className="h-full bg-gradient-to-r from-orange-400 to-red-500 transition-all duration-1000"
                        style={{ width: `${Math.min(100, (stats.xp % 100))}%` }} // Visualisasi % menuju level up berikutnya
                    />
                </div>
                <p className="text-[10px] text-zinc-400 mt-1">
                    {100 - (stats.xp % 100)} XP lagi menuju Level {stats.level + 1}
                </p>
            </div>
        </div>
    )
}