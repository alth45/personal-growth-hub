"use client"
import { useState, useRef, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
    LayoutDashboard,
    BookOpen,
    BrainCircuit,
    Scale,
    Activity,
    Loader2,
    Flame,
    ChevronLeft,
    ChevronRight,
    Share2,
    Trophy,
    Brain,
    Calendar,
    Globe,
    Sword,
} from 'lucide-react';
import { generateDailyQuiz } from '@/app/actions/quiz';
import QuizModal from './quiz/QuizModal';

export default function Navbar() {
    const pathname = usePathname();

    // --- STATE QUIZ ---
    const [loadingQuiz, setLoadingQuiz] = useState(false);
    const [quizData, setQuizData] = useState<any[]>([]);
    const [isQuizOpen, setIsQuizOpen] = useState(false);

    // --- STATE SCROLL ---
    const scrollRef = useRef<HTMLDivElement>(null);
    const [canScrollLeft, setCanScrollLeft] = useState(false);
    const [canScrollRight, setCanScrollRight] = useState(false);



    const navs = [
        { name: 'Dashboard', href: '/', icon: LayoutDashboard },
        { name: 'Rituals', href: '/rituals', icon: Flame },
        { name: 'Logic Lab', href: '/logic', icon: Scale },
        { name: 'Memory Bank', href: '/memory', icon: BrainCircuit },
        { name: 'Knowledge Hub', href: '/insights', icon: BookOpen },
        { name: 'Skill Mastery', href: '/skills', icon: Trophy }, // <--- MENU BARU (OP!)
        { name: 'Neural Graph', href: '/graph', icon: Share2 }, // <--- MENU BARU
        { name: 'AI Analytics', href: '/analytics', icon: Activity },
        { name: 'Timeline', href: '/planner', icon: Calendar },
        { name: 'The Hive', href: '/hive', icon: Globe }, // <--- MENU BARU
        { name: 'Daruma Vow', href: '/daruma', icon: Flame }, // <--- FITUR JEPANG
        { name: 'Neuro Type', href: '/neuro', icon: Brain }, // <--- MENU BARU
        { name: 'AI Retro', href: '/retro', icon: Activity },
        // { name: 'Kaizen', href: '/kaizen', icon: Sword }, // <--- MENU BARU
    ];

    // --- LOGIC SCROLL ---
    const checkScroll = () => {
        if (scrollRef.current) {
            const { scrollLeft, scrollWidth, clientWidth } = scrollRef.current;
            setCanScrollLeft(scrollLeft > 0);
            // Toleransi 1px untuk pembulatan browser
            setCanScrollRight(scrollLeft < scrollWidth - clientWidth - 1);
        }
    };

    useEffect(() => {
        checkScroll();
        window.addEventListener('resize', checkScroll);
        return () => window.removeEventListener('resize', checkScroll);
    }, []);

    const scroll = (direction: 'left' | 'right') => {
        if (scrollRef.current) {
            const scrollAmount = 200;
            scrollRef.current.scrollBy({
                left: direction === 'left' ? -scrollAmount : scrollAmount,
                behavior: 'smooth',
            });
        }
    };

    const handleStartQuiz = async () => {
        setLoadingQuiz(true);
        try {
            const res = await generateDailyQuiz();

            if (res.quiz && res.quiz.length > 0) {
                setQuizData(res.quiz);
                setIsQuizOpen(true);
            } else {
                alert(res.message || "Belum ada soal buat hari ini, bro!");
            }
        } catch (e) {
            alert("Gagal memuat kuis.");
        } finally {
            setLoadingQuiz(false);
        }
    };
    return (
        <>
            <div className="flex items-center mb-8 bg-zinc-100 dark:bg-zinc-900/50 p-1.5 rounded-2xl w-full max-w-full border border-zinc-200 dark:border-zinc-800/50 relative">

                {/* --- SCROLLABLE NAV AREA --- */}
                <div className="flex-1 relative min-w-0 group">

                    {/* Left Arrow Fade */}
                    {canScrollLeft && (
                        <div className="absolute left-0 top-0 bottom-0 z-10 flex items-center bg-gradient-to-r from-zinc-100 via-zinc-100 to-transparent dark:from-zinc-900 dark:via-zinc-900 pr-4 pl-1 rounded-l-xl">
                            <button
                                onClick={() => scroll('left')}
                                className="p-1 rounded-full bg-white dark:bg-zinc-800 shadow-md border border-zinc-200 dark:border-zinc-700 hover:scale-110 transition-transform text-zinc-600 dark:text-zinc-300"
                            >
                                <ChevronLeft size={14} />
                            </button>
                        </div>
                    )}

                    {/* Scroll Container */}
                    <div
                        ref={scrollRef}
                        onScroll={checkScroll}
                        className="flex items-center gap-1 overflow-x-auto no-scrollbar scroll-smooth px-1"
                        style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
                    >
                        {navs.map((n) => {
                            const isActive = pathname === n.href;
                            return (
                                <Link
                                    key={n.name}
                                    href={n.href}
                                    className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-bold transition-all whitespace-nowrap shrink-0 ${isActive
                                        ? 'bg-white dark:bg-zinc-800 text-blue-600 shadow-sm ring-1 ring-zinc-200 dark:ring-zinc-700'
                                        : 'text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-300 hover:bg-zinc-200/50 dark:hover:bg-zinc-800/50'
                                        }`}
                                >
                                    <n.icon size={16} className={isActive ? 'text-blue-600' : 'opacity-70'} />
                                    {n.name}
                                </Link>
                            )
                        })}
                    </div>

                    {/* Right Arrow Fade */}
                    {canScrollRight && (
                        <div className="absolute right-0 top-0 bottom-0 z-10 flex items-center bg-gradient-to-l from-zinc-100 via-zinc-100 to-transparent dark:from-zinc-900 dark:via-zinc-900 pl-4 pr-1">
                            <button
                                onClick={() => scroll('right')}
                                className="p-1 rounded-full bg-white dark:bg-zinc-800 shadow-md border border-zinc-200 dark:border-zinc-700 hover:scale-110 transition-transform text-zinc-600 dark:text-zinc-300"
                            >
                                <ChevronRight size={14} />
                            </button>
                        </div>
                    )}
                </div>

                {/* --- FIXED AREA (DIVIDER & BUTTON) --- */}
                <div className="flex items-center pl-2 shrink-0 z-20 bg-zinc-100 dark:bg-zinc-900/50">
                    {/* Divider */}
                    <div className="w-px h-8 bg-zinc-300 dark:bg-zinc-700 mx-2" />

                    {/* TOMBOL BRAIN WORKOUT BARU */}
                    <button
                        onClick={handleStartQuiz}
                        disabled={loadingQuiz}
                        className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-purple-600 to-indigo-600 text-white rounded-lg text-sm font-bold shadow-lg shadow-purple-500/20 hover:opacity-90 transition-all active:scale-95 disabled:opacity-70 whitespace-nowrap"
                    >
                        {loadingQuiz ? <Loader2 size={16} className="animate-spin" /> : <BrainCircuit size={16} />}
                        {loadingQuiz ? 'Generating...' : 'Brain Workout'}
                    </button>
                </div>

            </div>

            {/* Modal Quiz */}
            <QuizModal
                isOpen={isQuizOpen}
                onClose={() => setIsQuizOpen(false)}
                questions={quizData}
            />
        </>
    );
}