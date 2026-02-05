"use client"
import { motion } from 'framer-motion';

export default function DarumaFigure({
    color = 'red',
    leftEye = false,
    rightEye = false,
    onClickRightEye,
    isWobbling = false
}: any) {

    const colors: any = {
        red: 'bg-red-600 border-red-800', // Luck & Good Fortune
        gold: 'bg-yellow-500 border-yellow-700', // Wealth
        purple: 'bg-purple-600 border-purple-800', // Health/Self-improvement
        black: 'bg-zinc-800 border-zinc-950', // Protection
    };

    return (
        <motion.div
            animate={isWobbling ? { rotate: [0, -10, 10, -5, 5, 0] } : {}}
            transition={{ duration: 0.5 }}
            className={`relative w-40 h-40 md:w-56 md:h-56 rounded-[45%] ${colors[color]} border-b-8 shadow-2xl flex items-center justify-center mx-auto transition-colors`}
        >
            {/* Wajah Putih */}
            <div className="w-[70%] h-[65%] bg-zinc-50 rounded-[40%] relative mt-4 shadow-inner">

                {/* Alis Khas Daruma (Crane & Turtle) */}
                <div className="absolute top-4 left-4 w-8 h-2 bg-black rounded-full -rotate-12 opacity-80" />
                <div className="absolute top-4 right-4 w-8 h-2 bg-black rounded-full rotate-12 opacity-80" />

                {/* Mata Kiri (User paint saat Start) */}
                <div className="absolute top-10 left-3 w-8 h-8 md:w-10 md:h-10 bg-zinc-200 rounded-full border-2 border-zinc-300 flex items-center justify-center overflow-hidden">
                    {leftEye && (
                        <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} className="w-full h-full bg-black rounded-full" />
                    )}
                </div>

                {/* Mata Kanan (User paint saat Finish) */}
                <div
                    onClick={!rightEye && onClickRightEye ? onClickRightEye : undefined}
                    className={`absolute top-10 right-3 w-8 h-8 md:w-10 md:h-10 bg-zinc-200 rounded-full border-2 border-zinc-300 flex items-center justify-center overflow-hidden ${!rightEye && onClickRightEye ? 'cursor-pointer hover:bg-yellow-100 animate-pulse' : ''}`}
                >
                    {rightEye && (
                        <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} className="w-full h-full bg-black rounded-full" />
                    )}
                </div>

                {/* Kumis & Mulut */}
                <div className="absolute bottom-6 left-1/2 -translate-x-1/2 w-12 h-4 bg-black rounded-full opacity-80" />
                <div className="absolute bottom-3 left-1/2 -translate-x-1/2 w-4 h-2 bg-red-400 rounded-full" />

                {/* Tulisan Kanji (Hiasan) - "Fuku" (Luck) */}
                <div className="absolute -bottom-8 left-1/2 -translate-x-1/2 text-gold-500 font-black text-xl opacity-50 select-none">
                    福
                </div>
            </div>
        </motion.div>
    );
}