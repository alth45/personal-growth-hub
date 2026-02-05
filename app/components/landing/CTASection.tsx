"use client"
import Link from 'next/link';
import { Lock } from 'lucide-react';

export default function CTASection() {
    return (
        <section className="relative z-10 py-32 px-6 text-center">
            <div className="max-w-4xl mx-auto bg-gradient-to-b from-zinc-900 to-black border border-zinc-800 p-12 md:p-20 rounded-[3rem] relative overflow-hidden">
                <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-20" />
                <div className="absolute -top-24 left-1/2 -translate-x-1/2 w-[500px] h-[500px] bg-cyan-500/20 rounded-full blur-[100px] pointer-events-none" />

                <div className="relative z-10">
                    <h2 className="text-4xl md:text-6xl font-black mb-6 tracking-tight text-white">Siap Untuk Berevolusi?</h2>
                    <p className="text-xl text-zinc-400 mb-10 max-w-xl mx-auto">
                        Jangan biarkan potensi otakmu sia-sia. Gabung sekarang dan mulai bangun Second Brain-mu.
                    </p>

                    <Link href="/sign-up" className="inline-flex items-center gap-3 px-10 py-5 bg-white text-black rounded-2xl font-black text-xl hover:scale-105 transition-transform shadow-xl shadow-white/10">
                        <Lock size={20} className="text-black" /> Join Private Beta
                    </Link>
                    <p className="mt-6 text-sm text-zinc-600 font-bold">Gratis 50 Neural Gems Setiap Hari</p>
                </div>
            </div>
        </section>
    );
}