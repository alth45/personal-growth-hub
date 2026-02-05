"use client"
import { useEffect, useState } from 'react';
import { getUserGems } from '@/app/actions/economy';
import { Diamond, Plus } from 'lucide-react';
import { motion } from 'framer-motion';

export default function GemCounter() {
    const [gems, setGems] = useState<number | null>(null);

    useEffect(() => {
        // Polling setiap 5 detik biar update kalau abis pake fitur
        // Atau bisa panggil manual pas action selesai, tapi ini cara males yang aman
        const fetchGems = async () => {
            const bal = await getUserGems();
            setGems(bal);
        };

        fetchGems();
        const interval = setInterval(fetchGems, 5000);
        return () => clearInterval(interval);
    }, []);

    if (gems === null) return <div className="w-16 h-8 bg-zinc-800/50 rounded-full animate-pulse" />;

    return (
        <div className="flex items-center gap-1 bg-black/40 border border-zinc-800 backdrop-blur-md px-3 py-1.5 rounded-full shadow-inner shadow-black/50 group cursor-help" title="Reset harian: 50 Gems">
            <motion.div
                key={gems} // Animasi setiap angka berubah
                initial={{ scale: 1.5, color: '#22d3ee' }}
                animate={{ scale: 1, color: '#ffffff' }}
                className="flex items-center gap-2"
            >
                <Diamond size={16} className="text-cyan-400 fill-cyan-400/20" />
                <span className={`font-bold font-mono text-sm ${gems < 5 ? 'text-red-500' : 'text-white'}`}>
                    {gems}
                </span>
            </motion.div>

            {/* Indikator Max */}
            <span className="text-[10px] text-zinc-500 font-bold ml-1">/ 50</span>
        </div>
    );
}