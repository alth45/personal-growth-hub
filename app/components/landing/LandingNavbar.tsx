"use client"
import { useState } from 'react';
import Link from 'next/link';
import { Brain, Menu, X } from 'lucide-react';
import { useAuth } from '@clerk/nextjs';
import { motion, AnimatePresence } from 'framer-motion';

// UPDATE LINK DISINI SESUAI ID SECTION
const NAV_LINKS = [
    { name: 'Features', href: '#features' },
    { name: 'Manifesto', href: '#manifesto' }, // Nyambung ke ManifestoSection
    { name: 'Pricing', href: '#pricing' },     // Nyambung ke PricingSection
    { name: 'FAQ', href: '#faq' },             // Nyambung ke FAQSection
];

export default function LandingNavbar() {
    const { isSignedIn } = useAuth();
    const [isOpen, setIsOpen] = useState(false);

    // Helper biar scroll halus pas klik di mobile lalu menutup menu
    const handleMobileClick = () => {
        setIsOpen(false);
    };

    return (
        <>
            <nav className="fixed top-0 left-0 right-0 z-50 transition-all duration-300 bg-black/50 backdrop-blur-md border-b border-white/5">
                <div className="max-w-7xl mx-auto px-6 h-20 flex justify-between items-center">

                    {/* 1. LOGO (Klik balik ke atas) */}
                    <Link href="#" className="flex items-center gap-2 font-black text-xl tracking-tighter text-white z-50">
                        <div className="w-8 h-8 bg-gradient-to-tr from-cyan-400 to-indigo-500 rounded-lg flex items-center justify-center shadow-lg shadow-cyan-500/20">
                            <Brain size={18} className="text-white" />
                        </div>
                        <span>Evolve<span className="text-cyan-400">.OS</span></span>
                    </Link>

                    {/* 2. DESKTOP MENU */}
                    <div className="hidden md:flex items-center gap-8">
                        {NAV_LINKS.map((link) => (
                            <Link
                                key={link.name}
                                href={link.href}
                                className="text-sm font-medium text-zinc-400 hover:text-white hover:text-shadow-glow transition-all"
                            >
                                {link.name}
                            </Link>
                        ))}
                    </div>

                    {/* 3. DESKTOP AUTH BUTTONS */}
                    <div className="hidden md:flex items-center gap-4">
                        <Link href={isSignedIn ? "/dashboard" : "/sign-in"} className="text-sm font-bold text-zinc-400 hover:text-white transition-colors">
                            {isSignedIn ? "Dashboard" : "Login"}
                        </Link>
                        <Link
                            href={isSignedIn ? "/dashboard" : "/sign-up"}
                            className="px-5 py-2 bg-white text-black rounded-full text-sm font-bold hover:scale-105 transition-transform shadow-lg shadow-white/10"
                        >
                            {isSignedIn ? "Continue" : "Get Started"}
                        </Link>
                    </div>

                    {/* 4. MOBILE HAMBURGER BUTTON */}
                    <button
                        onClick={() => setIsOpen(!isOpen)}
                        className="md:hidden p-2 text-zinc-300 hover:text-white z-50 relative"
                    >
                        {isOpen ? <X /> : <Menu />}
                    </button>
                </div>
            </nav>

            {/* 5. MOBILE MENU OVERLAY */}
            <AnimatePresence>
                {isOpen && (
                    <motion.div
                        initial={{ opacity: 0, y: -20 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -20 }}
                        className="fixed inset-0 z-40 bg-black/95 backdrop-blur-xl pt-24 px-6 md:hidden flex flex-col gap-6"
                    >
                        {NAV_LINKS.map((link) => (
                            <Link
                                key={link.name}
                                href={link.href}
                                onClick={handleMobileClick}
                                className="text-2xl font-bold text-zinc-400 hover:text-white border-b border-zinc-800 pb-4"
                            >
                                {link.name}
                            </Link>
                        ))}

                        <div className="flex flex-col gap-4 mt-4">
                            <Link
                                href="/sign-in"
                                className="w-full py-4 text-center rounded-xl border border-zinc-800 text-white font-bold"
                            >
                                Login
                            </Link>
                            <Link
                                href="/sign-up"
                                className="w-full py-4 text-center rounded-xl bg-cyan-600 text-white font-bold"
                            >
                                Get Started
                            </Link>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </>
    );
}