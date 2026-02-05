"use client"
import { Check } from 'lucide-react';
import Link from 'next/link';

export default function PricingSection() {
    return (
        <section id="pricing" className="relative z-10 py-32 px-6 bg-zinc-950 border-t border-zinc-900">
            <div className="max-w-5xl mx-auto">
                {/* ... Header Text ... */}
                <div className="text-center mb-16">
                    <h2 className="text-3xl md:text-5xl font-black mb-4 text-white">Investasi Leher ke Atas.</h2>
                    <p className="text-zinc-400">Pilih jalur evolusimu.</p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-4xl mx-auto">

                    {/* PLAN 1: BETA (FREE) */}
                    <div className="bg-zinc-900/50 border border-zinc-800 p-8 rounded-3xl relative hover:border-cyan-500/50 transition-colors">
                        <div className="absolute top-0 right-0 bg-cyan-600 text-white text-xs font-bold px-3 py-1 rounded-bl-xl rounded-tr-2xl">
                            LIMITED TIME
                        </div>
                        <h3 className="text-xl font-bold text-white mb-2">Early Adopter</h3>
                        <div className="text-4xl font-black text-white mb-6">Rp 0 <span className="text-lg font-medium text-zinc-500">/ selamanya</span></div>
                        <p className="text-zinc-400 text-sm mb-8">Akses penuh selama masa Private Beta untuk para pembelajar serius.</p>

                        <ul className="space-y-4 mb-8">
                            <li className="flex items-center gap-3 text-zinc-300 text-sm"><Check size={16} className="text-cyan-400" /> <b>50 Neural Gems</b> / hari</li>
                            <li className="flex items-center gap-3 text-zinc-300 text-sm"><Check size={16} className="text-cyan-400" /> Unlimited Projects & Insights</li>
                            <li className="flex items-center gap-3 text-zinc-300 text-sm"><Check size={16} className="text-cyan-400" /> Akses The Hive (Community)</li>
                            <li className="flex items-center gap-3 text-zinc-300 text-sm"><Check size={16} className="text-cyan-400" /> 1 Active Daruma Goal</li>
                        </ul>

                        {/* --- INI TOMBOLNYA --- */}
                        <Link
                            href="/sign-up"
                            className="block w-full py-4 bg-cyan-600 hover:bg-cyan-500 text-white font-bold text-center rounded-xl transition-colors shadow-lg shadow-cyan-900/20"
                        >
                            Klaim Akses Gratis
                        </Link>
                    </div>

                    {/* PLAN 2: PRO (LOCKED) */}
                    <div className="bg-black border border-zinc-800 p-8 rounded-3xl relative opacity-60 grayscale hover:grayscale-0 hover:opacity-100 transition-all duration-500">
                        <div className="absolute inset-0 bg-zinc-950/50 backdrop-blur-[1px] z-10 flex items-center justify-center rounded-3xl">
                            <span className="bg-zinc-800 text-white px-4 py-2 rounded-full font-bold text-sm border border-zinc-700">Coming Soon</span>
                        </div>

                        <h3 className="text-xl font-bold text-white mb-2">Super Human</h3>
                        <div className="text-4xl font-black text-white mb-6">Rp 99k <span className="text-lg font-medium text-zinc-500">/ bulan</span></div>
                        <p className="text-zinc-400 text-sm mb-8">Untuk mereka yang ingin mendominasi skill baru dengan kecepatan penuh.</p>

                        <ul className="space-y-4 mb-8">
                            <li className="flex items-center gap-3 text-zinc-300 text-sm"><Check size={16} className="text-indigo-400" /> <b>Unlimited Gems</b> (No Limit)</li>
                            <li className="flex items-center gap-3 text-zinc-300 text-sm"><Check size={16} className="text-indigo-400" /> AI Sensei: Advanced Review</li>
                            <li className="flex items-center gap-3 text-zinc-300 text-sm"><Check size={16} className="text-indigo-400" /> Multi Daruma Goals</li>
                            <li className="flex items-center gap-3 text-zinc-300 text-sm"><Check size={16} className="text-indigo-400" /> Priority Support</li>
                        </ul>

                        <button disabled className="block w-full py-4 bg-zinc-800 text-zinc-500 font-bold text-center rounded-xl cursor-not-allowed">
                            Join Waitlist
                        </button>
                    </div>

                </div>
            </div>
        </section>
    );
}