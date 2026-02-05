"use client"
import { motion } from 'framer-motion';

export default function ManifestoSection() {
    return (
        <section id="manifesto" className="relative z-10 py-32 px-6 bg-black text-white overflow-hidden">
            {/* Abstract Background */}
            <div className="absolute top-0 right-0 w-[600px] h-[600px] bg-zinc-900/50 rounded-full blur-[120px] pointer-events-none" />

            <div className="max-w-4xl mx-auto text-center relative z-20">
                <motion.div
                    initial={{ opacity: 0, y: 30 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.8 }}
                >
                    <h2 className="text-sm font-bold text-red-500 uppercase tracking-[0.2em] mb-6">The Manifesto</h2>
                    <h3 className="text-4xl md:text-6xl font-black leading-tight mb-8">
                        Era "Belajar Pasif" <br /> Sudah Berakhir.
                    </h3>

                    <div className="space-y-6 text-lg md:text-xl text-zinc-400 leading-relaxed text-left max-w-2xl mx-auto">
                        <p>
                            Kita hidup di zaman di mana informasi melimpah, tapi <span className="text-white font-bold">kebijaksanaan langka</span>. Kamu menonton 10 jam tutorial YouTube, tapi blank saat membuka Code Editor kosong.
                        </p>
                        <p>
                            Itu namanya <span className="text-red-400 italic">Tutorial Hell</span>. Otakmu merasa produktif, padahal cuma terhibur.
                        </p>
                        <p>
                            <span className="text-cyan-400 font-bold">Evolve.OS</span> dibangun dengan satu prinsip: <b className="text-white">Active Recall & Deep Work.</b> Kami tidak membiarkanmu nyaman. Kami memaksamu berpikir, menulis, dan mengeksekusi.
                        </p>
                        <p className="font-bold text-white border-l-4 border-cyan-500 pl-4 py-2 mt-8 bg-zinc-900/50">
                            "Jangan cuma mengonsumsi. Mulailah berevolusi."
                        </p>
                    </div>
                </motion.div>
            </div>
        </section>
    );
}