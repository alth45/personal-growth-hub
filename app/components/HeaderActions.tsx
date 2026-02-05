"use client"
import { useProgressStore } from '../store/useProgressStore';
import { Plus } from 'lucide-react';

export default function HeaderActions() {
    const toggleModal = useProgressStore((state) => state.toggleModal);

    return (
        <button
            onClick={toggleModal}
            className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-2xl text-sm font-bold shadow-xl shadow-blue-500/20 transition-all active:scale-95"
        >
            <Plus size={18} />
            New Progress
        </button>
    );
}