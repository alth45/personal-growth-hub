import { supabase } from '../lib/supabase';
import { currentUser } from '@clerk/nextjs/server';
import Navbar from '../components/Navbar';
import { Calendar, Hash, ArrowRight } from 'lucide-react';

// Fungsi Fetch Data dengan JOIN TABLE
async function getAllInsights(userId: string) {
    // Teknik Supabase: Ambil insights, dan ambil data project induknya (inner join)
    // Filter: Hanya insights yang project-nya milik userId ini
    const { data } = await supabase
        .from('insights')
        .select('*, projects!inner(title, status)')
        .eq('projects.user_id', userId)
        .order('created_at', { ascending: false });

    return data || [];
}

export default async function InsightsPage() {
    const user = await currentUser();
    if (!user) return null;

    const insights = await getAllInsights(user.id);

    return (
        <main className="min-h-screen bg-zinc-50 dark:bg-black text-zinc-900 dark:text-zinc-100 font-sans">
            <div className="max-w-4xl mx-auto px-4 py-10">

                <header className="mb-10">
                    <h1 className="text-3xl font-extrabold mb-2">Knowledge Timeline 🧠</h1>
                    <p className="text-zinc-500 mb-8">Jejak digital semua hal yang sudah kamu pelajari.</p>
                    <Navbar />
                </header>

                <section className="space-y-8 relative before:absolute before:inset-0 before:ml-5 before:-translate-x-px md:before:mx-auto md:before:translate-x-0 before:h-full before:w-0.5 before:bg-gradient-to-b before:from-transparent before:via-zinc-300 before:to-transparent">

                    {insights.length === 0 && (
                        <div className="text-center py-20 bg-white dark:bg-zinc-900 rounded-3xl border border-dashed border-zinc-300">
                            <p className="text-zinc-500">Belum ada insight. Mulai catat di Dashboard!</p>
                        </div>
                    )}

                    {insights.map((item: any) => (
                        <div key={item.id} className="relative flex items-center justify-between md:justify-normal md:odd:flex-row-reverse group is-active">

                            {/* Icon Titik Tengah */}
                            <div className="flex items-center justify-center w-10 h-10 rounded-full border border-white dark:border-zinc-900 bg-zinc-100 dark:bg-zinc-800 group-[.is-active]:bg-blue-600 text-zinc-500 group-[.is-active]:text-white shadow shrink-0 md:order-1 md:group-odd:-translate-x-1/2 md:group-even:translate-x-1/2">
                                <Hash size={16} />
                            </div>

                            {/* Card Content */}
                            <div className="w-[calc(100%-4rem)] md:w-[calc(50%-2.5rem)] p-6 bg-white dark:bg-zinc-900 rounded-3xl border border-zinc-200 dark:border-zinc-800 shadow-sm hover:shadow-md transition-all">
                                <div className="flex items-center justify-between mb-3">
                                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-bold bg-blue-50 text-blue-600 dark:bg-blue-900/20 dark:text-blue-400 uppercase tracking-wide">
                                        {item.projects.title}
                                    </span>
                                    <time className="text-xs font-medium text-zinc-400 flex items-center gap-1">
                                        <Calendar size={12} />
                                        {new Date(item.created_at).toLocaleDateString('id-ID', { day: 'numeric', month: 'short' })}
                                    </time>
                                </div>

                                <p className="text-sm text-zinc-700 dark:text-zinc-300 leading-relaxed font-medium">
                                    "{item.content}"
                                </p>
                            </div>

                        </div>
                    ))}

                </section>

            </div>
        </main>
    );
}