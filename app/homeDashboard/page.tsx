import DashboardHeader from '../components/dashboard/DashboardHeader';
import ProgressGrid from '../components/progress/ProgressGrid';
import ProgressFormModal from '../components/progress/ProgressFormModal';
import HeaderActions from '../components/HeaderActions';
import UserLevelDisplay from '../components/dashboard/UserLevelDisplay';
import { supabase } from '../lib/supabase';
import Navbar from '../components/Navbar';
import UserArea from '../components/dashboard/UserArea'; // <--- Import Komponen Baru
import GemCounter from '../components/dashboard/GemCounter';
import { redirect } from 'next/navigation'; // <--- Import ini

import { currentUser } from '@clerk/nextjs/server';

// --- DATA FETCHING ---
async function getProjects(userId: string) {
    const { data: projects } = await supabase
        .from('projects')
        .select(`*, insights (*)`)
        .eq('user_id', userId)
        .order('created_at', { ascending: false });

    return projects || [];
}

async function getUserStats(userId: string) {
    const { data } = await supabase
        .from('profiles')
        .select('*')
        .eq('user_id', userId)
        .single();

    return data || { xp: 0, level: 1 };
}

// --- MAIN PAGE ---
export default async function HomeDashboard() {
    const user = await currentUser();

    if (!user) redirect('/');

    // Jalankan fetching secara paralel biar lebih cepat
    const [projects, stats] = await Promise.all([
        getProjects(user.id),
        getUserStats(user.id)
    ]);

    return (
        <main className="min-h-screen bg-zinc-50 dark:bg-black text-zinc-900 dark:text-zinc-100 font-sans selection:bg-blue-100 dark:selection:bg-blue-900">
            <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10">

                {/* --- HEADER --- */}
                <header className="mb-12">
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-8">
                        {/* Kiri: Identitas */}
                        <div className="flex items-center gap-5">

                            {/* Gunakan Komponen Terpisah agar Hydration Aman */}
                            <UserArea />

                            <div className="space-y-1">
                                <h1 className="text-3xl font-extrabold tracking-tight text-zinc-800 dark:text-zinc-100">
                                    Hi, {user.firstName}! <span className="animate-wave inline-block">👋</span>
                                </h1>
                                <p className="text-zinc-500 dark:text-zinc-400 text-sm font-medium">
                                    Let's make some progress today.
                                </p>
                            </div>
                        </div>

                        {/* Kanan: Actions */}
                        <div className="flex-shrink-0">
                            <div className="mb-2">
                                <GemCounter />
                            </div>
                            <HeaderActions />
                        </div>
                    </div>

                    <div className="mb-8">
                        <Navbar />
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                        <div className="lg:col-span-1">
                            <UserLevelDisplay stats={stats} name={user.firstName} />
                        </div>
                        <div className="lg:col-span-2">
                            <DashboardHeader initialData={projects} />
                        </div>
                    </div>
                </header>

                {/* --- CONTENT --- */}
                <section className="mt-12">
                    <div className="flex items-center justify-between mb-6">
                        <h2 className="text-2xl font-bold tracking-tight flex items-center gap-3">
                            Your Journeys
                            <span className="bg-zinc-200 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400 text-xs px-2.5 py-0.5 rounded-full font-bold">
                                {projects.length}
                            </span>
                        </h2>
                    </div>
                    <ProgressGrid initialData={projects} />
                </section>

                <ProgressFormModal />
            </div>
        </main>
    );
}