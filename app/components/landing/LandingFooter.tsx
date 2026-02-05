"use client"
import Link from 'next/link';
import { Brain, Twitter, Github, Linkedin, Heart, Circle } from 'lucide-react';

export default function LandingFooter() {
    return (
        <footer className="relative bg-black border-t border-zinc-900 pt-16 pb-8 overflow-hidden">
            {/* Background Noise */}
            <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-5 pointer-events-none" />

            <div className="max-w-7xl mx-auto px-6 relative z-10">

                {/* --- TOP SECTION: GRID LINKS --- */}
                <div className="grid grid-cols-2 md:grid-cols-12 gap-8 mb-16">

                    {/* BRAND COLUMN (4 col) */}
                    <div className="col-span-2 md:col-span-4 space-y-4">
                        <div className="flex items-center gap-2 font-black text-xl tracking-tighter text-white">
                            <div className="w-8 h-8 bg-zinc-800 rounded-lg flex items-center justify-center border border-zinc-700">
                                <Brain size={18} className="text-white" />
                            </div>
                            <span>Evolve<span className="text-cyan-400">.OS</span></span>
                        </div>
                        <p className="text-zinc-500 text-sm leading-relaxed max-w-xs">
                            Sistem operasi kedua untuk otakmu. Gabungkan Deep Work, Active Recall, dan Gamification untuk menguasai skill baru lebih cepat.
                        </p>
                        <div className="flex gap-4 pt-2">
                            <Link href="#" className="p-2 bg-zinc-900 rounded-full text-zinc-400 hover:text-white hover:bg-zinc-800 transition-all"><Twitter size={16} /></Link>
                            <Link href="#" className="p-2 bg-zinc-900 rounded-full text-zinc-400 hover:text-white hover:bg-zinc-800 transition-all"><Github size={16} /></Link>
                            <Link href="#" className="p-2 bg-zinc-900 rounded-full text-zinc-400 hover:text-white hover:bg-zinc-800 transition-all"><Linkedin size={16} /></Link>
                        </div>
                    </div>

                    {/* LINKS COLUMN 1 */}
                    <div className="col-span-1 md:col-span-2 md:col-start-6">
                        <h4 className="font-bold text-white mb-4">Product</h4>
                        <ul className="space-y-3 text-sm text-zinc-500">
                            <li><Link href="#features" className="hover:text-cyan-400 transition-colors">Features</Link></li>
                            <li><Link href="#pricing" className="hover:text-cyan-400 transition-colors">Pricing</Link></li>
                            <li><Link href="#" className="hover:text-cyan-400 transition-colors">Changelog</Link></li>
                            <li><Link href="#" className="hover:text-cyan-400 transition-colors">Roadmap</Link></li>
                        </ul>
                    </div>

                    {/* LINKS COLUMN 2 */}
                    <div className="col-span-1 md:col-span-2">
                        <h4 className="font-bold text-white mb-4">Resources</h4>
                        <ul className="space-y-3 text-sm text-zinc-500">
                            <li><Link href="#manifesto" className="hover:text-cyan-400 transition-colors">Manifesto</Link></li>
                            <li><Link href="#" className="hover:text-cyan-400 transition-colors">Community</Link></li>
                            <li><Link href="#faq" className="hover:text-cyan-400 transition-colors">Help Center</Link></li>
                            <li><Link href="#" className="hover:text-cyan-400 transition-colors">API Docs</Link></li>
                        </ul>
                    </div>

                    {/* LINKS COLUMN 3 */}
                    <div className="col-span-1 md:col-span-2">
                        <h4 className="font-bold text-white mb-4">Legal</h4>
                        <ul className="space-y-3 text-sm text-zinc-500">
                            <li><Link href="#" className="hover:text-cyan-400 transition-colors">Privacy Policy</Link></li>
                            <li><Link href="#" className="hover:text-cyan-400 transition-colors">Terms of Service</Link></li>
                            <li><Link href="#" className="hover:text-cyan-400 transition-colors">Cookie Policy</Link></li>
                        </ul>
                    </div>
                </div>

                {/* --- BOTTOM SECTION --- */}
                <div className="border-t border-zinc-900 pt-8 flex flex-col md:flex-row justify-between items-center gap-4">
                    <p className="text-zinc-600 text-xs text-center md:text-left">
                        © {new Date().getFullYear()} Evolve.OS Inc. All rights reserved.
                    </p>

                    <div className="flex items-center gap-6">
                        <div className="flex items-center gap-2 text-xs font-bold text-green-500 bg-green-500/10 px-3 py-1 rounded-full border border-green-500/20">
                            <span className="relative flex h-2 w-2">
                                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
                                <span className="relative inline-flex rounded-full h-2 w-2 bg-green-500"></span>
                            </span>
                            All Systems Normal
                        </div>

                        <p className="text-zinc-600 text-xs flex items-center gap-1">
                            Made with <Heart size={10} className="text-red-500 fill-red-500" /> by You
                        </p>
                    </div>
                </div>

            </div>
        </footer>
    );
}