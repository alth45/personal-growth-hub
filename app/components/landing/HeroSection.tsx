"use client"
import Link from 'next/link';
import { motion } from 'framer-motion';
import { ArrowRight, Flame, Zap } from 'lucide-react';

export default function HeroSection() {
    return (
        <section className="relative z-10 pt-20 pb-32 px-6 text-center max-w-5xl mx-auto">
            <motion.div
                initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8 }}
            >
                <span className="px-3 py-1 rounded-full border border-zinc-800 bg-zinc-900/50 text-xs font-bold text-cyan-400 mb-6 inline-block backdrop-blur-md">
                    ✨ The RPG Productivity System
                </span>
                <h1 className="text-5xl md:text-7xl font-black tracking-tight leading-[1.1] mb-6 text-white">
                    Stop Learning Randomly. <br />
                    <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 via-indigo-500 to-purple-600">
                        Gamify Your Mastery.
                    </span>
                </h1>
                <p className="text-lg md:text-xl text-zinc-400 max-w-2xl mx-auto mb-10 leading-relaxed">
                    Platform pertama yang menggabungkan <b>Deep Work</b>, <b>AI Sensei</b>, dan <b>Filosofi Jepang</b> untuk mengubahmu dari pemula menjadi master.
                </p>

                <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
                    <Link href="/sign-up" className="w-full sm:w-auto px-8 py-4 bg-gradient-to-r from-cyan-600 to-indigo-600 rounded-xl font-bold text-lg text-white flex items-center justify-center gap-2 hover:shadow-lg hover:shadow-cyan-500/25 transition-all">
                        Start Your Journey <ArrowRight size={20} />
                    </Link>
                    <Link href="#features" className="w-full sm:w-auto px-8 py-4 bg-zinc-900 border border-zinc-800 rounded-xl font-bold text-lg text-zinc-300 hover:bg-zinc-800 transition-all">
                        Explore Features
                    </Link>
                </div>
            </motion.div>

            {/* Hero Visual / Mockup */}
            <motion.div
                initial={{ opacity: 0, y: 50 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3, duration: 0.8 }}
                className="mt-20 p-2 bg-gradient-to-b from-zinc-800 to-transparent rounded-3xl"
            >
                <div className="bg-zinc-950 rounded-2xl border border-zinc-800 aspect-video overflow-hidden relative shadow-2xl flex items-center justify-center group">
                    <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-10" />
                    <div className="text-center z-10">
                        <p className="text-zinc-500 text-sm font-mono mb-2">SYSTEM STATUS</p>
                        <div className="flex items-center gap-4 text-3xl md:text-5xl font-black text-white">
                            <span className="opacity-50">SLEEP</span>
                            <ArrowRight className="text-zinc-700" />
                            <span className="text-cyan-400 animate-pulse">EVOLVE</span>
                        </div>
                    </div>

                    {/* Floating Cards Animation */}
                    <motion.div animate={{ y: [0, -20, 0] }} transition={{ duration: 4, repeat: Infinity }} className="absolute top-10 left-10 p-4 bg-zinc-900 border border-zinc-800 rounded-xl shadow-xl hidden md:block">
                        <div className="flex items-center gap-2 text-red-500 font-bold mb-1"><Flame size={16} /> Daruma Vow</div>
                        <div className="w-32 h-2 bg-zinc-800 rounded-full"><div className="w-[70%] h-full bg-red-500 rounded-full" /></div>
                    </motion.div>

                    <motion.div animate={{ y: [0, 20, 0] }} transition={{ duration: 5, repeat: Infinity }} className="absolute bottom-10 right-10 p-4 bg-zinc-900 border border-zinc-800 rounded-xl shadow-xl hidden md:block">
                        <div className="flex items-center gap-2 text-indigo-500 font-bold mb-1"><Zap size={16} /> Zen Mode</div>
                        <div className="text-2xl font-mono text-white">24:59</div>
                    </motion.div>
                </div>
            </motion.div>
        </section>
    );
}