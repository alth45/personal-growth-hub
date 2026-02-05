import { create } from 'zustand';
import { ProgressItem, Insight } from '../types';



interface ProgressState {
    items: ProgressItem[];
    isModalOpen: boolean;
    setItems: (items: ProgressItem[]) => void;
    addItem: (item: ProgressItem) => void;
    addInsight: (progressId: string, insight: Insight) => void;
    updateProgress: (id: string, value: number) => void;
    toggleModal: () => void;

}



export const useProgressStore = create<ProgressState>((set) => ({
    items: [
        {
            id: '1',
            title: 'Mastering Next.js 15',
            description: 'Belajar App Router, Server Actions, dan Middleware.',
            targetType: 'percentage',
            currentValue: 75,
            targetValue: 100,
            status: 'ongoing',
            insights: [
                { id: 'i1', date: '2026-01-25', content: 'Server Components hemat bundle size di client!' }
            ]
        },
        {
            id: '2',
            title: 'Workout 30 Hari',
            description: 'Fokus ke lari pagi dan push up.',
            targetType: 'points',
            currentValue: 12,
            targetValue: 30,
            status: 'ongoing',
            insights: []
        }
    ],// Nanti kita isi dummy data buat testing
    isModalOpen: false,
    setItems: (items) => set({ items }),
    toggleModal: () => set((state) => ({ isModalOpen: !state.isModalOpen })),
    addItem: (item) => set((state) => ({ items: [...state.items, item] })),
    addInsight: (id, insight) => set((state) => ({
        items: state.items.map(p => p.id === id ? { ...p, insights: [...p.insights, insight] } : p)
    })),
    updateProgress: (id, value) => set((state) => ({
        items: state.items.map(p => p.id === id ? { ...p, currentValue: value } : p)
    })),
}));