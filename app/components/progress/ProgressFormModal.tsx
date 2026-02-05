"use client"
import { useState, useTransition } from 'react';
import { useProgressStore } from '../../store/useProgressStore';
import { createProject } from '@/app/actions/projects'; // Import Server Action
import { X, Loader2 } from 'lucide-react';

export default function ProgressFormModal() {
    const { isModalOpen, toggleModal } = useProgressStore();
    const [isPending, startTransition] = useTransition(); // Untuk handle loading state

    const [formData, setFormData] = useState({
        title: '',
        description: '',
        targetType: 'percentage',
        targetValue: 100,
    });

    if (!isModalOpen) return null;

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();

        // Bungkus server action dengan startTransition agar UI tidak freeze
        startTransition(async () => {
            try {
                // Panggil Server Action (Kirim ke Supabase)
                await createProject({
                    title: formData.title,
                    description: formData.description,
                    // Mapping nama field sesuai kolom database (snake_case)
                    target_type: formData.targetType,
                    target_value: formData.targetValue
                });

                // Reset Form & Tutup Modal jika sukses
                setFormData({ title: '', description: '', targetType: 'percentage', targetValue: 100 });
                toggleModal();
            } catch (error) {
                console.error("Gagal membuat project:", error);
                // Di sini bisa tambah toast notification error jika mau
            }
        });
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
            <div className="bg-white dark:bg-zinc-900 w-full max-w-md rounded-2xl shadow-2xl border border-zinc-200 dark:border-zinc-800 overflow-hidden animate-in fade-in zoom-in-95 duration-200">
                <div className="flex justify-between items-center p-6 border-b border-zinc-100 dark:border-zinc-800">
                    <h2 className="text-xl font-bold">New Progress Hub</h2>
                    <button
                        onClick={toggleModal}
                        disabled={isPending}
                        className="text-zinc-400 hover:text-zinc-600 transition-colors disabled:opacity-50"
                    >
                        <X size={20} />
                    </button>
                </div>

                <form onSubmit={handleSubmit} className="p-6 space-y-4">
                    <div>
                        <label className="block text-sm font-semibold mb-1.5">Judul Progres</label>
                        <input
                            required
                            disabled={isPending}
                            className="w-full px-4 py-2 bg-zinc-50 dark:bg-zinc-800 border-none rounded-xl focus:ring-2 ring-blue-500 outline-none transition-all disabled:opacity-50"
                            placeholder="Misal: Belajar Kanji N5"
                            value={formData.title}
                            onChange={e => setFormData({ ...formData, title: e.target.value })}
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-semibold mb-1.5">Deskripsi Singkat</label>
                        <textarea
                            disabled={isPending}
                            className="w-full px-4 py-2 bg-zinc-50 dark:bg-zinc-800 border-none rounded-xl focus:ring-2 ring-blue-500 outline-none min-h-[80px] disabled:opacity-50"
                            placeholder="Apa goal utamamu?"
                            value={formData.description}
                            onChange={e => setFormData({ ...formData, description: e.target.value })}
                        />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-semibold mb-1.5">Tipe Target</label>
                            <select
                                disabled={isPending}
                                className="w-full px-4 py-2 bg-zinc-50 dark:bg-zinc-800 border-none rounded-xl focus:ring-2 ring-blue-500 outline-none disabled:opacity-50"
                                value={formData.targetType}
                                onChange={e => setFormData({ ...formData, targetType: e.target.value })}
                            >
                                <option value="percentage">Persentase (%)</option>
                                <option value="points">Poin / Task</option>
                                <option value="level">Leveling</option>
                            </select>
                        </div>
                        <div>
                            <label className="block text-sm font-semibold mb-1.5">Target Value</label>
                            <input
                                type="number"
                                disabled={isPending}
                                className="w-full px-4 py-2 bg-zinc-50 dark:bg-zinc-800 border-none rounded-xl focus:ring-2 ring-blue-500 outline-none disabled:opacity-50"
                                value={formData.targetValue}
                                onChange={e => setFormData({ ...formData, targetValue: Number(e.target.value) })}
                            />
                        </div>
                    </div>

                    <button
                        type="submit"
                        disabled={isPending}
                        className="flex items-center justify-center gap-2 w-full py-3 mt-4 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl shadow-lg shadow-blue-500/20 transition-all active:scale-95 disabled:bg-zinc-400 disabled:cursor-not-allowed"
                    >
                        {isPending ? (
                            <>
                                <Loader2 className="animate-spin" size={20} />
                                Creating...
                            </>
                        ) : (
                            "Create Progress"
                        )}
                    </button>
                </form>
            </div>
        </div>
    );
}