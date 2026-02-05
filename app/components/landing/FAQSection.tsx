"use client"
import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronDown } from 'lucide-react';

const FAQS = [
    {
        q: "Apa itu Neural Gems?",
        a: "Neural Gems adalah energi untuk menggunakan fitur AI (seperti Neuro Scan & Quest Reroll). Kamu dapat 50 Gems gratis setiap hari. Ini agar kamu bijak menggunakan AI, bukan sekadar spamming."
    },
    {
        q: "Apakah ini cocok untuk pemula?",
        a: "Sangat. Justru Evolve.OS didesain untuk mengeluarkanmu dari fase pemula (Tutorial Hell) menuju fase Mahir lewat praktik nyata (Project & Insight)."
    },
    {
        q: "Apa bedanya dengan Notion/Obsidian?",
        a: "Notion itu 'Gudang' (tempat simpan barang). Evolve.OS itu 'Gym' (tempat latihan). Kami punya fitur aktif seperti Zen Mode, Quiz, dan AI Feedback yang tidak dimiliki aplikasi catatan biasa."
    },
    {
        q: "Kenapa ada konsep Daruma Jepang?",
        a: "Karena kami percaya pada filosofi 'Ganbaru' (melakukan yang terbaik sampai akhir). Daruma adalah visualisasi komitmen yang kuat secara psikologis."
    }
];

export default function FAQSection() {
    const [openIndex, setOpenIndex] = useState<number | null>(0);

    return (
        <section id="faq" className="relative z-10 py-32 px-6 bg-black">
            <div className="max-w-3xl mx-auto">
                <h2 className="text-3xl md:text-5xl font-black mb-12 text-center text-white">Sering Ditanyakan</h2>

                <div className="space-y-4">
                    {FAQS.map((faq, i) => (
                        <div key={i} className="border border-zinc-800 bg-zinc-900/30 rounded-2xl overflow-hidden">
                            <button
                                onClick={() => setOpenIndex(openIndex === i ? null : i)}
                                className="w-full flex items-center justify-between p-6 text-left hover:bg-zinc-800/50 transition-colors"
                            >
                                <span className="font-bold text-lg text-zinc-200">{faq.q}</span>
                                <ChevronDown
                                    className={`text-zinc-500 transition-transform duration-300 ${openIndex === i ? 'rotate-180' : ''}`}
                                />
                            </button>
                            <AnimatePresence>
                                {openIndex === i && (
                                    <motion.div
                                        initial={{ height: 0, opacity: 0 }}
                                        animate={{ height: 'auto', opacity: 1 }}
                                        exit={{ height: 0, opacity: 0 }}
                                        className="px-6 pb-6 text-zinc-400 leading-relaxed"
                                    >
                                        {faq.a}
                                    </motion.div>
                                )}
                            </AnimatePresence>
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
}