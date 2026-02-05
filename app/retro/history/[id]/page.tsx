// src/app/analytics/history/[id]/page.tsx
import { getRetroDetail } from '@/app/actions/retro';
import RetroReportView from '../../RetroReportView';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';

// Ini Server Component biar kenceng (langsung fetch)
export default async function RetroDetailPage({ params }: { params: { id: string } }) {
    // Await params di Next.js terbaru
    const { id } = await params;
    const retro = await getRetroDetail(id);

    if (!retro) return <div className="p-10 text-center">Laporan tidak ditemukan.</div>;

    return (
        <div className="min-h-screen bg-zinc-50 dark:bg-black text-zinc-900 dark:text-zinc-100 p-8">
            <div className="max-w-4xl mx-auto">
                <div className="mb-6">
                    <Link href="/retro/history" className="inline-flex items-center gap-2 text-sm font-bold text-zinc-500 hover:text-zinc-900 mb-4">
                        <ArrowLeft size={16} /> Kembali ke Riwayat
                    </Link>
                    <h1 className="text-3xl font-black">Detail Laporan</h1>
                </div>

                {/* REUSE LAYOUT YANG SAMA PERSIS */}
                <RetroReportView report={retro} />
            </div>
        </div>
    );
}