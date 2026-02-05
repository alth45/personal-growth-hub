"use client"
import { useState, useEffect } from 'react';
import Navbar from '../components/Navbar';
import { getStudyPlans, addStudyPlan, togglePlanStatus, deletePlan } from '../actions/planner';
import { format, startOfMonth, endOfMonth, startOfWeek, endOfWeek, eachDayOfInterval, isSameMonth, isSameDay, addMonths, subMonths } from 'date-fns';
import { id } from 'date-fns/locale'; // Bahasa Indonesia
import { Calendar as CalIcon, ChevronLeft, ChevronRight, Plus, CheckCircle, Circle, Trash2, X } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { ConfirmProvider, useConfirm } from '../components/ui/ConfirmProvider';

export default function PlannerPage() {
    const [currentDate, setCurrentDate] = useState(new Date());
    const [plans, setPlans] = useState<any[]>([]);

    // State Modal
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [selectedDate, setSelectedDate] = useState<Date | null>(null);
    const [newPlanTitle, setNewPlanTitle] = useState('');

    const { confirm } = useConfirm();

    useEffect(() => {
        loadPlans();
    }, [currentDate]);

    const loadPlans = async () => {
        const data = await getStudyPlans(currentDate.getMonth(), currentDate.getFullYear());
        setPlans(data);
    };

    // --- CALENDAR LOGIC ---
    const monthStart = startOfMonth(currentDate);
    const monthEnd = endOfMonth(monthStart);
    const startDate = startOfWeek(monthStart);
    const endDate = endOfWeek(monthEnd);

    const calendarDays = eachDayOfInterval({ start: startDate, end: endDate });
    const weekDays = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'];

    // --- HANDLERS ---
    const handleDayClick = (day: Date) => {
        setSelectedDate(day);
        setIsModalOpen(true);
    };

    const handleSavePlan = async () => {
        if (!selectedDate || !newPlanTitle) return;
        // Format date ke YYYY-MM-DD (tanpa jam biar aman zona waktu)
        const dateStr = format(selectedDate, 'yyyy-MM-dd');
        await addStudyPlan(newPlanTitle, dateStr);
        setNewPlanTitle('');
        setIsModalOpen(false);
        loadPlans();
    };

    const handleToggle = async (e: any, p: any) => {
        e.stopPropagation();
        await togglePlanStatus(p.id, p.is_completed);
        loadPlans(); // Optimistic update lebih baik sebenernya, tapi ini cukup
    };

    const handleDelete = async (e: any, id: string) => {
        e.stopPropagation();
        const ok = await confirm({
            title: 'Hapus Jadwal',
            description: 'Yakin ingin menghapus jadwal ini?',
            confirmLabel: 'Hapus',
            cancelLabel: 'Batal',
        });

        if (ok) {
            await deletePlan(id);
            loadPlans();
        }
    };

    return (
        <div className="min-h-screen bg-zinc-50 dark:bg-black text-zinc-900 dark:text-zinc-100 p-8 font-sans">
            <div className="max-w-6xl mx-auto">

                <div className="mb-8">
                    <h1 className="text-4xl font-black mb-2 flex items-center gap-3">
                        <CalIcon className="text-orange-500 fill-orange-500" size={32} /> Learning Timeline
                    </h1>
                    <p className="text-zinc-500">Susun kurikulum belajarmu sendiri. Pastikan terurut dan tereksekusi.</p>
                </div>

                <div className="mb-8"><Navbar /></div>

                {/* --- CALENDAR HEADER --- */}
                <div className="flex justify-between items-center mb-6 bg-white dark:bg-zinc-900 p-4 rounded-2xl border border-zinc-200 dark:border-zinc-800 shadow-sm">
                    <button onClick={() => setCurrentDate(subMonths(currentDate, 1))} className="p-2 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-full"><ChevronLeft /></button>
                    <h2 className="text-2xl font-bold capitalize">
                        {format(currentDate, 'MMMM yyyy', { locale: id })}
                    </h2>
                    <button onClick={() => setCurrentDate(addMonths(currentDate, 1))} className="p-2 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-full"><ChevronRight /></button>
                </div>

                {/* --- CALENDAR GRID --- */}
                <div className="bg-white dark:bg-zinc-900 rounded-3xl border border-zinc-200 dark:border-zinc-800 overflow-hidden shadow-xl">
                    {/* Weekday Header */}
                    <div className="grid grid-cols-7 border-b border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900/50">
                        {weekDays.map(d => (
                            <div key={d} className="py-4 text-center text-sm font-bold text-zinc-400 uppercase tracking-widest">{d}</div>
                        ))}
                    </div>

                    {/* Days Grid */}
                    <div className="grid grid-cols-7 auto-rows-fr">
                        {calendarDays.map((day, idx) => {
                            const isCurrentMonth = isSameMonth(day, monthStart);
                            const isToday = isSameDay(day, new Date());
                            const dayPlans = plans.filter(p => isSameDay(new Date(p.date), day));

                            return (
                                <div
                                    key={day.toString()}
                                    onClick={() => handleDayClick(day)}
                                    className={`
                                min-h-[120px] p-2 border-r border-b border-zinc-100 dark:border-zinc-800/50 cursor-pointer transition-colors relative group
                                ${!isCurrentMonth ? 'bg-zinc-50/50 dark:bg-zinc-900/30 text-zinc-300' : 'hover:bg-blue-50/50 dark:hover:bg-blue-900/10'}
                            `}
                                >
                                    {/* Date Number */}
                                    <div className={`
                                w-8 h-8 flex items-center justify-center rounded-full text-sm font-bold mb-2
                                ${isToday ? 'bg-orange-500 text-white shadow-lg shadow-orange-500/30' : ''}
                            `}>
                                        {format(day, 'd')}
                                    </div>

                                    {/* Plan Items */}
                                    <div className="space-y-1">
                                        {dayPlans.map(plan => (
                                            <div
                                                key={plan.id}
                                                className={`
                                            px-2 py-1.5 rounded-lg text-xs font-bold border truncate flex items-center gap-1.5 group/item
                                            ${plan.is_completed
                                                        ? 'bg-green-100 text-green-700 border-green-200 line-through opacity-70'
                                                        : 'bg-blue-100 text-blue-700 border-blue-200 shadow-sm'}
                                        `}
                                            >
                                                <button onClick={(e) => handleToggle(e, plan)} className="hover:scale-110 transition-transform">
                                                    {plan.is_completed ? <CheckCircle size={10} /> : <Circle size={10} />}
                                                </button>
                                                <span className="flex-1 truncate">{plan.title}</span>
                                                <button onClick={(e) => handleDelete(e, plan.id)} className="opacity-0 group-hover/item:opacity-100 text-red-500 hover:scale-110">
                                                    <Trash2 size={10} />
                                                </button>
                                            </div>
                                        ))}
                                    </div>

                                    {/* Hover Add Icon */}
                                    <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 text-zinc-300 hover:text-blue-500 transition-all">
                                        <Plus size={18} />
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </div>

                {/* --- MODAL ADD PLAN --- */}
                <AnimatePresence>
                    {isModalOpen && (
                        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
                            <motion.div
                                initial={{ scale: 0.9, opacity: 0 }}
                                animate={{ scale: 1, opacity: 1 }}
                                exit={{ scale: 0.9, opacity: 0 }}
                                className="bg-white dark:bg-zinc-900 w-full max-w-md rounded-3xl p-6 shadow-2xl border border-zinc-200 dark:border-zinc-800"
                            >
                                <div className="flex justify-between items-center mb-6">
                                    <div>
                                        <h3 className="text-xl font-bold">Rencana Belajar</h3>
                                        <p className="text-zinc-500 text-sm">{selectedDate ? format(selectedDate, 'EEEE, d MMMM yyyy', { locale: id }) : ''}</p>
                                    </div>
                                    <button onClick={() => setIsModalOpen(false)} className="p-2 bg-zinc-100 dark:bg-zinc-800 rounded-full hover:rotate-90 transition-transform"><X size={18} /></button>
                                </div>

                                <div className="space-y-4">
                                    <div>
                                        <label className="text-xs font-bold text-zinc-400 uppercase">Topik / Materi</label>
                                        <input
                                            autoFocus
                                            value={newPlanTitle}
                                            onChange={e => setNewPlanTitle(e.target.value)}
                                            placeholder="Contoh: Belajar State Management (Zustand)"
                                            className="w-full mt-2 p-4 rounded-xl bg-zinc-50 dark:bg-zinc-800 border-2 border-zinc-100 dark:border-zinc-700 focus:border-orange-500 outline-none font-bold"
                                            onKeyDown={e => e.key === 'Enter' && handleSavePlan()}
                                        />
                                    </div>

                                    <button
                                        onClick={handleSavePlan}
                                        disabled={!newPlanTitle}
                                        className="w-full py-4 bg-orange-500 hover:bg-orange-600 text-white font-bold rounded-xl transition-all shadow-lg shadow-orange-500/20 flex items-center justify-center gap-2"
                                    >
                                        <Plus size={20} /> Tambah Jadwal
                                    </button>
                                </div>
                            </motion.div>
                        </div>
                    )}
                </AnimatePresence>

            </div>
        </div>
    );
}