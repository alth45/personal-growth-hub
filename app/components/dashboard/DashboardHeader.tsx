"use client"
import { useEffect } from 'react';
import { useProgressStore } from '../../store/useProgressStore';
import { LayoutDashboard, CheckCircle2, Lightbulb, TrendingUp } from 'lucide-react';

export default function DashboardHeader({ initialData }: { initialData: any[] }) {
    const { items, setItems } = useProgressStore();

    useEffect(() => {
        if (initialData) {
            setItems(initialData);
        }
    }, [initialData, setItems]);

    const totalActive = items.filter(i => i.status === 'ongoing').length;
    const totalDone = items.filter(i => i.status === 'completed').length;
    const totalInsights = items.reduce((acc, curr) => acc + curr.insights.length, 0);

    const stats = [
        { label: 'Active Tasks', value: totalActive, icon: LayoutDashboard, color: 'text-blue-500' },
        { label: 'Completed', value: totalDone, icon: CheckCircle2, color: 'text-green-500' },
        { label: 'Total Insights', value: totalInsights, icon: Lightbulb, color: 'text-yellow-500' },
    ];

    return (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {stats.map((stat) => (
                <div key={stat.label} className="p-6 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl">
                    <div className="flex items-center gap-4">
                        <div className={`p-3 rounded-xl bg-zinc-50 dark:bg-zinc-800 ${stat.color}`}>
                            <stat.icon size={24} />
                        </div>
                        <div>
                            <p className="text-sm text-zinc-500 dark:text-zinc-400 font-medium">{stat.label}</p>
                            <p className="text-2xl font-bold">{stat.value}</p>
                        </div>
                    </div>
                </div>
            ))}
        </div>
    );
}