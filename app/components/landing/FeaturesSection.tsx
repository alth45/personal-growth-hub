"use client"
import { Flame, Zap, Brain, Globe, Sword } from 'lucide-react';

export default function FeaturesSection() {
    return (
        <section id="features" className="relative z-10 py-32 px-6 bg-zinc-950/50 text-white">
            <div className="max-w-6xl mx-auto">
                <div className="text-center mb-16">
                    <h2 className="text-3xl md:text-5xl font-black mb-4">Fitur Kelas Dewa.</h2>
                    <p className="text-zinc-400 max-w-xl mx-auto">Kami tidak membuat fitur biasa. Kami membuat sistem untuk memaksa otakmu berkembang.</p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 auto-rows-[minmax(250px,auto)]">

                    {/* Daruma */}
                    <div className="md:col-span-2 bg-gradient-to-br from-red-900/20 to-zinc-900 border border-red-500/20 rounded-3xl p-8 relative overflow-hidden group hover:border-red-500/50 transition-colors">
                        <div className="relative z-10">
                            <div className="w-12 h-12 bg-red-500/20 rounded-full flex items-center justify-center mb-4 text-red-500">
                                <Flame size={24} />
                            </div>
                            <h3 className="text-2xl font-bold mb-2">Digital Daruma</h3>
                            <p className="text-zinc-400 max-w-sm">Filosofi Jepang kuno. Tetapkan sumpah, warnai mata kiri. Daruma akan menatapmu sampai kamu menyelesaikannya.</p>
                        </div>
                        <Flame className="absolute -right-10 -bottom-10 w-64 h-64 text-red-600/10 group-hover:text-red-600/20 transition-colors" />
                    </div>

                    {/* Zen Mode */}
                    <div className="md:col-span-1 bg-zinc-900 border border-zinc-800 rounded-3xl p-8 flex flex-col justify-between group hover:border-indigo-500/50 transition-colors">
                        <div>
                            <div className="w-12 h-12 bg-indigo-500/20 rounded-full flex items-center justify-center mb-4 text-indigo-500">
                                <Zap size={24} />
                            </div>
                            <h3 className="text-xl font-bold mb-2">Zen Chamber</h3>
                            <p className="text-zinc-400 text-sm">Masuk ke deep work dengan soundscape binaural beats.</p>
                        </div>
                    </div>

                    {/* AI Sensei */}
                    <div className="md:col-span-1 bg-zinc-900 border border-zinc-800 rounded-3xl p-8 flex flex-col justify-between group hover:border-cyan-500/50 transition-colors">
                        <div>
                            <div className="w-12 h-12 bg-cyan-500/20 rounded-full flex items-center justify-center mb-4 text-cyan-500">
                                <Brain size={24} />
                            </div>
                            <h3 className="text-xl font-bold mb-2">Neuro Sensei</h3>
                            <p className="text-zinc-400 text-sm">AI menganalisa gaya belajarmu (Otak Kiri vs Kanan) dan menilai kualitas Insightmu.</p>
                        </div>
                    </div>

                    {/* The Hive */}
                    <div className="md:col-span-2 bg-gradient-to-br from-blue-900/20 to-zinc-900 border border-blue-500/20 rounded-3xl p-8 relative overflow-hidden group hover:border-blue-500/50 transition-colors">
                        <div className="relative z-10">
                            <div className="w-12 h-12 bg-blue-500/20 rounded-full flex items-center justify-center mb-4 text-blue-500">
                                <Globe size={24} />
                            </div>
                            <h3 className="text-2xl font-bold mb-2">The Hive</h3>
                            <p className="text-zinc-400 max-w-sm">Koneksi ke pikiran kolektif. Bagikan insight, curi (fork) ilmu orang lain, dan berdiskusi secara realtime.</p>
                        </div>
                        <Globe className="absolute -right-10 -bottom-10 w-64 h-64 text-blue-600/10 group-hover:text-blue-600/20 transition-colors" />
                    </div>

                    {/* Kaizen */}
                    <div className="md:col-span-3 bg-zinc-900 border border-zinc-800 rounded-3xl p-8 flex flex-col md:flex-row items-center justify-between gap-8 group hover:border-green-500/50 transition-colors">
                        <div className="flex-1">
                            <div className="flex items-center gap-3 mb-4">
                                <div className="w-10 h-10 bg-green-500/20 rounded-full flex items-center justify-center text-green-500">
                                    <Sword size={20} />
                                </div>
                                <h3 className="text-2xl font-bold">Daily Kaizen</h3>
                            </div>
                            <p className="text-zinc-400">Terima 3 misi harian dari AI yang disesuaikan dengan kelemahanmu. Selesaikan untuk dapat Gems & XP.</p>
                        </div>
                        <div className="flex items-center gap-4 bg-black/40 p-4 rounded-xl border border-zinc-800">
                            <div className="text-center">
                                <p className="text-xs text-zinc-500 font-bold uppercase">Reward</p>
                                <p className="text-yellow-500 font-bold">+200 XP</p>
                            </div>
                            <div className="w-px h-8 bg-zinc-800" />
                            <div className="text-center">
                                <p className="text-xs text-zinc-500 font-bold uppercase">Loot</p>
                                <p className="text-cyan-400 font-bold">+10 Gems</p>
                            </div>
                        </div>
                    </div>

                </div>
            </div>
        </section>
    );
}