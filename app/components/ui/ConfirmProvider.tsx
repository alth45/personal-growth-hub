"use client"
import React, { createContext, useContext, useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { AlertTriangle, HelpCircle, X, Check, Trash2 } from 'lucide-react';

// Tipe Opsi Konfirmasi
type ConfirmVariant = 'danger' | 'info' | 'success';

interface ConfirmOptions {
    title: string;
    description: string;
    variant?: ConfirmVariant;
    confirmLabel?: string;
    cancelLabel?: string;
}

interface ConfirmContextType {
    confirm: (options: ConfirmOptions) => Promise<boolean>;
}

const ConfirmContext = createContext<ConfirmContextType | undefined>(undefined);

export function ConfirmProvider({ children }: { children: React.ReactNode }) {
    const [isOpen, setIsOpen] = useState(false);
    const [options, setOptions] = useState<ConfirmOptions>({ title: '', description: '' });

    // Kita simpan referensi fungsi 'resolve' dari Promise di sini
    const resolveRef = useRef<(value: boolean) => void>(() => { });

    const confirm = (opts: ConfirmOptions) => {
        return new Promise<boolean>((resolve) => {
            setOptions({
                variant: 'danger', // default
                confirmLabel: 'Ya, Lanjutkan',
                cancelLabel: 'Batal',
                ...opts
            });
            setIsOpen(true);
            resolveRef.current = resolve;
        });
    };

    const handleConfirm = () => {
        resolveRef.current(true);
        setIsOpen(false);
    };

    const handleCancel = () => {
        resolveRef.current(false);
        setIsOpen(false);
    };

    // --- UI COMPONENTS ---
    // Menentukan warna & ikon berdasarkan variant
    const getVariantStyles = () => {
        switch (options.variant) {
            case 'danger':
                return {
                    icon: <AlertTriangle size={24} className="text-red-500" />,
                    btn: 'bg-red-600 hover:bg-red-700 focus:ring-red-500',
                    bgIcon: 'bg-red-500/10'
                };
            case 'success':
                return {
                    icon: <Check size={24} className="text-green-500" />,
                    btn: 'bg-green-600 hover:bg-green-700 focus:ring-green-500',
                    bgIcon: 'bg-green-500/10'
                };
            default: // info
                return {
                    icon: <HelpCircle size={24} className="text-blue-500" />,
                    btn: 'bg-blue-600 hover:bg-blue-700 focus:ring-blue-500',
                    bgIcon: 'bg-blue-500/10'
                };
        }
    };

    const style = getVariantStyles();

    return (
        <ConfirmContext.Provider value={{ confirm }}>
            {children}

            <AnimatePresence>
                {isOpen && (
                    <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4">

                        {/* BACKDROP BLUR */}
                        <motion.div
                            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                            onClick={handleCancel} // Klik luar = Batal
                            className="absolute inset-0 bg-black/60 backdrop-blur-sm"
                        />

                        {/* MODAL CARD */}
                        <motion.div
                            initial={{ scale: 0.95, opacity: 0, y: 10 }}
                            animate={{ scale: 1, opacity: 1, y: 0 }}
                            exit={{ scale: 0.95, opacity: 0, y: 10 }}
                            className="relative w-full max-w-md bg-zinc-900 border border-zinc-800 rounded-2xl shadow-2xl p-6 overflow-hidden"
                        >
                            {/* Header */}
                            <div className="flex gap-4">
                                <div className={`w-12 h-12 rounded-full flex items-center justify-center shrink-0 ${style.bgIcon}`}>
                                    {style.icon}
                                </div>
                                <div className="flex-1">
                                    <h3 className="text-lg font-bold text-white mb-1">{options.title}</h3>
                                    <p className="text-sm text-zinc-400 leading-relaxed">{options.description}</p>
                                </div>
                            </div>

                            {/* Actions */}
                            <div className="mt-8 flex justify-end gap-3">
                                <button
                                    onClick={handleCancel}
                                    className="px-4 py-2 rounded-lg text-sm font-bold text-zinc-400 hover:text-white hover:bg-zinc-800 transition-colors"
                                >
                                    {options.cancelLabel}
                                </button>
                                <button
                                    onClick={handleConfirm}
                                    className={`px-6 py-2 rounded-lg text-sm font-bold text-white shadow-lg transition-all transform hover:scale-105 ${style.btn}`}
                                >
                                    {options.confirmLabel}
                                </button>
                            </div>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>
        </ConfirmContext.Provider>
    );
}

// HOOK BIAR GAMPANG DIPANGGIL
export function useConfirm() {
    const context = useContext(ConfirmContext);
    if (!context) {
        throw new Error('useConfirm must be used within a ConfirmProvider');
    }
    return context;
}