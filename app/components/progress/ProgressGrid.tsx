// src/components/progress/ProgressGrid.tsx
"use client"
import { useEffect } from 'react';
import { useProgressStore } from '../../store/useProgressStore';
import ProgressCard from './ProgressCard';

export default function ProgressGrid({ initialData }: { initialData: any[] }) {
    // Kita bisa sync data dari server ke Zustand Store jika perlu
    const { items, setItems } = useProgressStore();

    useEffect(() => {
        if (initialData) {
            setItems(initialData); // Tambahkan fungsi setItems di store kamu
        }
    }, [initialData]);

    const displayItems = items.length > 0 ? items : initialData;

    if (displayItems.length === 0) {
        return (
            <div className="text-center py-20 border-2 border-dashed border-zinc-200 dark:border-zinc-800 rounded-[2rem]">
                <p className="text-zinc-500">Belum ada progres. Gas mulai sekarang!</p>
            </div>
        );
    }

    return (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {displayItems.map((item) => (
                <ProgressCard key={item.id} data={item} />
            ))}
        </div>
    );
}