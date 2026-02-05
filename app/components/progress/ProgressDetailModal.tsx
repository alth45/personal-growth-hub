"use client"
import { useState, useTransition } from 'react';
import { X, Calendar, Link as LinkIcon, Trash2, Clock, ExternalLink, Plus, BookOpen, Save, Loader2, Zap } from 'lucide-react';
import { updateDeadline, addResource, removeResource, addJournalInsight } from '@/app/actions/projects';
import { findMilestoneResources, generateProjectRoadmap, toggleMilestone } from '@/app/actions/roadmap';
import { ListChecks, Wand2, CheckCircle } from 'lucide-react';
import { motion } from 'framer-motion';
import InsightDetailModal from './InsightDetailModal';

export default function ProgressDetailModal({ project, isOpen, onClose }: { project: any, isOpen: boolean, onClose: () => void }) {
    const [activeTab, setActiveTab] = useState('overview');
    const [isPending, startTransition] = useTransition();

    // State form Link
    const [linkTitle, setLinkTitle] = useState('');
    const [linkUrl, setLinkUrl] = useState('');

    // State form Insight
    const [insightTitle, setInsightTitle] = useState('');
    const [insightContent, setInsightContent] = useState('');

    const [loadingRoadmap, setLoadingRoadmap] = useState(false);
    const [searchingId, setSearchingId] = useState<number | null>(null);
    const [resources, setResources] = useState<{ [key: number]: any[] }>({});

    // --- STATE UNTUK POPUP INSIGHT ---
    const [selectedInsight, setSelectedInsight] = useState<any>(null);

    if (!isOpen) return null;

    // Logic Hitung Mundur Deadline
    const getDaysLeft = () => {
        if (!project.deadline) return null;
        const diff = new Date(project.deadline).getTime() - new Date().getTime();
        const days = Math.ceil(diff / (1000 * 3600 * 24));
        return days;
    };

    const daysLeft = getDaysLeft();

    // Handle Add Link
    const handleAddLink = () => {
        if (!linkTitle || !linkUrl) return;
        startTransition(async () => {
            await addResource(project.id, project.resources || [], { title: linkTitle, url: linkUrl });
            setLinkTitle('');
            setLinkUrl('');
        });
    };

    // Handle Set Deadline
    const handleDateChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        startTransition(async () => {
            await updateDeadline(project.id, e.target.value);
        });
    };

    // Handle Save Full Insight
    const handleSaveFullInsight = () => {
        if (!insightContent.trim()) return;
        startTransition(async () => {
            const result = await addJournalInsight(project.id, insightTitle, insightContent);
            if (result.success) {
                setInsightTitle('');
                setInsightContent('');
            } else {
                alert(result.message);
            }
        });
    };

    return (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/60 backdrop-blur-md animate-in fade-in duration-200">
            <div className="bg-white dark:bg-zinc-900 w-full max-w-2xl h-[85vh] rounded-3xl shadow-2xl border border-zinc-200 dark:border-zinc-800 flex flex-col overflow-hidden">

                {/* HEADER */}
                <div className="p-6 border-b border-zinc-100 dark:border-zinc-800 flex justify-between items-start">
                    <div>
                        <div className="flex items-center gap-3 mb-1">
                            <h2 className="text-2xl font-bold tracking-tight">{project.title}</h2>
                            <span className="bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400 px-2.5 py-0.5 rounded-lg text-xs font-bold uppercase">
                                {project.status}
                            </span>
                        </div>
                        <p className="text-zinc-500 text-sm">{project.description}</p>
                    </div>
                    <button onClick={onClose} className="p-2 bg-zinc-100 dark:bg-zinc-800 rounded-full hover:bg-zinc-200 dark:hover:bg-zinc-700 transition-colors">
                        <X size={20} />
                    </button>
                </div>

                {/* TABS */}
                <div className="flex gap-6 px-6 border-b border-zinc-100 dark:border-zinc-800">
                    {['overview', 'history', 'roadmap'].map((tab) => (
                        <button
                            key={tab}
                            onClick={() => setActiveTab(tab)}
                            className={`py-3 text-sm font-bold border-b-2 transition-all capitalize ${activeTab === tab
                                ? 'border-blue-600 text-blue-600'
                                : 'border-transparent text-zinc-400 hover:text-zinc-600'
                                }`}
                        >
                            {tab === 'roadmap' ? '🎯 AI Roadmap' : tab}
                        </button>
                    ))}
                </div>

                {/* CONTENT */}
                <div className="flex-1 overflow-y-auto p-6 bg-zinc-50/50 dark:bg-black/20">

                    {/* --- TAB OVERVIEW --- */}
                    {activeTab === 'overview' && (
                        <div className="space-y-8">
                            {/* 1. DEADLINE SECTION */}
                            <div className="bg-white dark:bg-zinc-900 p-5 rounded-2xl border border-zinc-200 dark:border-zinc-800 shadow-sm">
                                <div className="flex justify-between items-center mb-4">
                                    <h3 className="font-bold flex items-center gap-2 text-zinc-700 dark:text-zinc-200">
                                        <Clock size={18} className="text-orange-500" /> Target Deadline
                                    </h3>
                                    <input
                                        type="date"
                                        defaultValue={project.deadline ? new Date(project.deadline).toISOString().split('T')[0] : ''}
                                        onChange={handleDateChange}
                                        className="text-xs bg-zinc-100 dark:bg-zinc-800 border-none rounded-lg px-3 py-1.5 focus:ring-2 ring-blue-500 outline-none"
                                    />
                                </div>
                                {daysLeft !== null && (
                                    <div className={`text-center py-4 rounded-xl ${daysLeft < 0 ? 'bg-red-100 text-red-700' : 'bg-orange-50 text-orange-700'} dark:bg-zinc-800`}>
                                        <span className="text-3xl font-black">{Math.abs(daysLeft)}</span>
                                        <span className="text-xs font-bold uppercase ml-1 block opacity-70">
                                            {daysLeft < 0 ? 'Days Overdue' : 'Days Remaining'}
                                        </span>
                                    </div>
                                )}
                                {!project.deadline && <p className="text-sm text-zinc-400 text-center py-2">Set tanggal target biar semangat!</p>}
                            </div>

                            {/* 2. RESOURCES SECTION */}
                            <div className="bg-white dark:bg-zinc-900 p-5 rounded-2xl border border-zinc-200 dark:border-zinc-800 shadow-sm">
                                <h3 className="font-bold flex items-center gap-2 text-zinc-700 dark:text-zinc-200 mb-4">
                                    <LinkIcon size={18} className="text-blue-500" /> Resources & Links
                                </h3>

                                <div className="space-y-3 mb-4">
                                    {project.resources?.map((res: any, idx: number) => (
                                        <div key={idx} className="flex items-center justify-between p-3 bg-zinc-50 dark:bg-zinc-800/50 rounded-xl border border-zinc-100 dark:border-zinc-700 group">
                                            <a href={res.url} target="_blank" rel="noreferrer" className="flex items-center gap-3 text-sm font-medium hover:text-blue-600 truncate">
                                                <ExternalLink size={14} className="text-zinc-400" />
                                                {res.title}
                                            </a>
                                            <button
                                                onClick={() => {
                                                    startTransition(async () => {
                                                        await removeResource(project.id, project.resources, idx);
                                                    });
                                                }}
                                                className="opacity-0 group-hover:opacity-100 p-1.5 text-red-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-all"
                                                disabled={isPending}
                                            >
                                                <Trash2 size={14} />
                                            </button>
                                        </div>
                                    ))}
                                    {(!project.resources || project.resources.length === 0) && (
                                        <p className="text-sm text-zinc-400 italic">Belum ada link tersimpan.</p>
                                    )}
                                </div>

                                {/* Form Add Link */}
                                <div className="flex gap-2">
                                    <input
                                        placeholder="Judul (ex: Repo)"
                                        value={linkTitle}
                                        onChange={e => setLinkTitle(e.target.value)}
                                        className="flex-1 text-sm bg-zinc-100 dark:bg-zinc-800 border-none rounded-xl px-3 py-2 outline-none focus:ring-1 ring-blue-500"
                                    />
                                    <input
                                        placeholder="URL (https://...)"
                                        value={linkUrl}
                                        onChange={e => setLinkUrl(e.target.value)}
                                        className="flex-[2] text-sm bg-zinc-100 dark:bg-zinc-800 border-none rounded-xl px-3 py-2 outline-none focus:ring-1 ring-blue-500"
                                    />
                                    <button
                                        onClick={handleAddLink}
                                        disabled={isPending}
                                        className="bg-blue-600 hover:bg-blue-700 text-white p-2 rounded-xl transition-colors disabled:opacity-50"
                                    >
                                        <Plus size={18} />
                                    </button>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* --- TAB HISTORY --- */}
                    {activeTab === 'history' && (
                        <div className="space-y-8">
                            <div className="bg-white dark:bg-zinc-900 p-5 rounded-2xl border border-zinc-200 dark:border-zinc-800 shadow-sm">
                                <h3 className="font-bold flex items-center gap-2 text-zinc-700 dark:text-zinc-200 mb-4">
                                    <BookOpen size={18} className="text-purple-500" /> Tulis Jurnal Baru
                                </h3>

                                <div className="space-y-3">
                                    <input
                                        placeholder="Judul Pelajaran (Contoh: Konsep React Hooks)"
                                        value={insightTitle}
                                        onChange={(e) => setInsightTitle(e.target.value)}
                                        disabled={isPending}
                                        className="w-full text-sm font-bold bg-zinc-50 dark:bg-zinc-800 border-none rounded-xl px-4 py-3 outline-none focus:ring-2 ring-blue-500/50 placeholder:font-normal"
                                    />
                                    <textarea
                                        placeholder="Apa detail yang kamu pelajari hari ini? Tulis sedetail mungkin..."
                                        value={insightContent}
                                        onChange={(e) => setInsightContent(e.target.value)}
                                        disabled={isPending}
                                        className="w-full min-h-[100px] text-sm bg-zinc-50 dark:bg-zinc-800 border-none rounded-xl px-4 py-3 outline-none focus:ring-2 ring-blue-500/50 resize-y"
                                    />
                                    <div className="flex justify-end">
                                        <button
                                            onClick={handleSaveFullInsight}
                                            disabled={isPending || !insightContent}
                                            className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-5 py-2 rounded-xl text-sm font-bold transition-all disabled:opacity-50"
                                        >
                                            <Save size={16} /> Simpan Jurnal
                                        </button>
                                    </div>
                                </div>
                            </div>

                            {/* <div>
                                <h3 className="text-sm font-bold text-zinc-400 uppercase tracking-wider mb-4 px-2">Riwayat Pembelajaran</h3>
                                {project.insights?.length === 0 ? (
                                    <div className="text-center py-10">
                                        <p className="text-zinc-500">Belum ada insight. Yuk mulai menulis!</p>
                                    </div>
                                ) : (
                                    <div className="space-y-6">
                                        {project.insights?.map((insight: any) => (
                                            <div key={insight.id} className="flex gap-4 group">
                                                <div className="flex flex-col items-center pt-1">
                                                    <div className="w-3 h-3 bg-purple-500 rounded-full ring-4 ring-purple-100 dark:ring-purple-900/30 group-hover:scale-110 transition-transform" />
                                                    <div className="w-0.5 flex-1 bg-zinc-200 dark:bg-zinc-800 my-1 group-last:hidden" />
                                                </div>
                                                <div className="flex-1 pb-2">
                                                    <p className="text-xs font-bold text-zinc-400 mb-1.5 flex items-center gap-2">
                                                        {new Date(insight.created_at).toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
                                                        <span className="w-1 h-1 bg-zinc-300 rounded-full" />
                                                        {new Date(insight.created_at).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })}
                                                    </p>
                                                    <div className="bg-white dark:bg-zinc-800 p-5 rounded-2xl border border-zinc-200 dark:border-zinc-700 shadow-sm hover:shadow-md transition-shadow">
                                                        {insight.title && insight.title !== "Quick Note" && (
                                                            <h4 className="font-bold text-zinc-800 dark:text-zinc-100 mb-2 text-lg">
                                                                {insight.title}
                                                            </h4>
                                                        )}
                                                        <p className="text-sm text-zinc-600 dark:text-zinc-300 leading-relaxed whitespace-pre-wrap">
                                                            {insight.content}
                                                        </p>
                                                    </div>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div> */}
                            {/* List Timeline (MODIFIKASI: KLIK UNTUK BUKA POPUP) */}
                            <div>
                                <h3 className="text-sm font-bold text-zinc-400 uppercase tracking-wider mb-4 px-2">Riwayat Pembelajaran</h3>
                                {project.insights?.length === 0 ? (
                                    <div className="text-center py-10">
                                        <p className="text-zinc-500">Belum ada insight. Yuk mulai menulis!</p>
                                    </div>
                                ) : (
                                    <div className="space-y-6">
                                        {project.insights?.map((insight: any) => (
                                            <div key={insight.id} className="flex gap-4 group">
                                                <div className="flex flex-col items-center pt-1">
                                                    <div className="w-3 h-3 bg-purple-500 rounded-full ring-4 ring-purple-100 dark:ring-purple-900/30 group-hover:scale-110 transition-transform" />
                                                    <div className="w-0.5 flex-1 bg-zinc-200 dark:bg-zinc-800 my-1 group-last:hidden" />
                                                </div>
                                                <div className="flex-1 pb-2">
                                                    <p className="text-xs font-bold text-zinc-400 mb-1.5 flex items-center gap-2">
                                                        {new Date(insight.created_at).toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
                                                        <span className="w-1 h-1 bg-zinc-300 rounded-full" />
                                                        {new Date(insight.created_at).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })}
                                                    </p>

                                                    {/* --- CLICKABLE AREA --- */}
                                                    <div
                                                        onClick={() => setSelectedInsight(insight)} // Trigger Popup
                                                        className="bg-white dark:bg-zinc-900 p-5 rounded-2xl border border-zinc-200 dark:border-zinc-700 shadow-sm hover:shadow-lg hover:border-blue-300 dark:hover:border-blue-700 cursor-pointer transition-all active:scale-[0.99]"
                                                    >
                                                        {insight.title && insight.title !== "Quick Note" && (
                                                            <h4 className="font-bold text-zinc-800 dark:text-zinc-100 mb-2 text-lg">
                                                                {insight.title}
                                                            </h4>
                                                        )}
                                                        {/* Limit text visual di list, full text di popup */}
                                                        <p className="text-sm text-zinc-600 dark:text-zinc-300 leading-relaxed whitespace-pre-wrap line-clamp-3">
                                                            {insight.content}
                                                        </p>
                                                        <div className="mt-3 text-xs text-blue-500 font-bold opacity-0 group-hover:opacity-100 transition-opacity">
                                                            Click to read more &rarr;
                                                        </div>
                                                    </div>
                                                    {/* ---------------------- */}
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>
                        </div>
                    )}

                    {/* --- TAB ROADMAP (SUDAH DIPERBAIKI) --- */}
                    {activeTab === 'roadmap' && (
                        <div className="space-y-6">
                            {(!project.roadmap || project.roadmap.length === 0) ? (
                                <div className="text-center py-10 bg-white dark:bg-zinc-900 rounded-3xl border border-dashed border-zinc-200 dark:border-zinc-800">
                                    <Wand2 className="mx-auto mb-4 text-blue-500 animate-bounce" size={40} />
                                    <h3 className="font-bold text-lg mb-2">Generate Your Path</h3>
                                    <p className="text-sm text-zinc-500 mb-6">AI akan menganalisa goal kamu dan membuatkan kurikulum belajar.</p>
                                    <button
                                        onClick={async () => {
                                            setLoadingRoadmap(true);
                                            await generateProjectRoadmap(project.id, project.title, project.description);
                                            setLoadingRoadmap(false);
                                        }}
                                        className="bg-blue-600 text-white px-6 py-2 rounded-xl font-bold disabled:opacity-50"
                                        disabled={loadingRoadmap}
                                    >
                                        {loadingRoadmap ? 'Creating Plan...' : 'Bantu Saya Belajar!'}
                                    </button>
                                </div>
                            ) : (
                                <div className="space-y-3">
                                    <div className="flex items-center justify-between mb-4">
                                        <h3 className="font-bold text-zinc-500 text-xs uppercase tracking-widest">Learning Path</h3>
                                        <span className="text-xs font-bold text-blue-600 bg-blue-50 px-2 py-1 rounded-md">
                                            {project.roadmap.filter((i: any) => i.completed).length} / {project.roadmap.length} Steps
                                        </span>
                                    </div>

                                    {project.roadmap.map((step: any) => (
                                        <div key={step.id} className="space-y-2">
                                            <div className="flex items-center gap-2">
                                                {/* Tombol Milestone */}
                                                <button
                                                    onClick={() => startTransition(async () => await toggleMilestone(project.id, project.roadmap, step.id))}
                                                    className={`flex-1 flex items-center gap-4 p-4 rounded-2xl border transition-all ${step.completed
                                                        ? 'bg-green-50 border-green-200 dark:bg-green-900/10 dark:border-green-900/30'
                                                        : 'bg-white border-zinc-100 dark:bg-zinc-900 dark:border-zinc-800 hover:border-blue-300'
                                                        }`}
                                                >
                                                    <div className={`shrink-0 ${step.completed ? 'text-green-500' : 'text-zinc-300'}`}>
                                                        <CheckCircle size={20} fill={step.completed ? "currentColor" : "none"} />
                                                    </div>
                                                    <span className={`text-sm font-bold text-left ${step.completed ? 'text-green-700 dark:text-green-400 line-through' : 'text-zinc-700 dark:text-zinc-200'}`}>
                                                        {step.task}
                                                    </span>
                                                </button>

                                                {/* Tombol AI Search Resource */}
                                                <button
                                                    onClick={async () => {
                                                        setSearchingId(step.id);
                                                        const res = await findMilestoneResources(step.task, project.title);
                                                        setResources(prev => ({ ...prev, [step.id]: res }));
                                                        setSearchingId(null);
                                                    }}
                                                    disabled={searchingId === step.id}
                                                    className="p-3 bg-zinc-100 dark:bg-zinc-800 rounded-2xl hover:bg-blue-600 hover:text-white transition-all text-zinc-400"
                                                    title="Cari materi belajar"
                                                >
                                                    {searchingId === step.id ? (
                                                        <Loader2 size={18} className="animate-spin" />
                                                    ) : (
                                                        <BookOpen size={18} />
                                                    )}
                                                </button>
                                            </div>

                                            {/* Hasil Pencarian Resource (Expandable) */}
                                            {resources[step.id] && (
                                                <motion.div
                                                    initial={{ height: 0, opacity: 0 }}
                                                    animate={{ height: 'auto', opacity: 1 }}
                                                    className="ml-10 space-y-2 overflow-hidden"
                                                >
                                                    {resources[step.id].map((link: any, i: number) => (
                                                        <a
                                                            key={i}
                                                            href={link.url}
                                                            target="_blank"
                                                            rel="noreferrer"
                                                            className="flex items-center justify-between p-3 bg-blue-50/50 dark:bg-blue-900/10 border border-blue-100 dark:border-blue-900/20 rounded-xl hover:bg-blue-100 transition-colors"
                                                        >
                                                            <div className="flex items-center gap-2">
                                                                {link.type === 'video' ? <Zap size={14} className="text-orange-500" /> : <ExternalLink size={14} className="text-blue-500" />}
                                                                <span className="text-xs font-bold text-zinc-700 dark:text-zinc-300">{link.title}</span>
                                                            </div>
                                                            <ExternalLink size={12} className="text-zinc-400" />
                                                        </a>
                                                    ))}
                                                </motion.div>
                                            )}
                                        </div>
                                    ))}

                                    <p className="text-[10px] text-zinc-400 text-center mt-4 italic">
                                        *Menyelesaikan milestone otomatis meng-update progress bar utama kamu.
                                    </p>
                                </div>
                            )}
                        </div>
                    )}

                </div>
            </div>
            {/* --- RENDER MODAL DETAIL INSIGHT --- */}
            <InsightDetailModal
                insight={selectedInsight}
                isOpen={!!selectedInsight}
                onClose={() => setSelectedInsight(null)}
            />
        </div>

    );
}