"use client"
import { useState, useEffect, useRef } from 'react';
import Navbar from '../components/Navbar';
import { getAllInsights } from '@/app/actions/projects'; // Pastikan path import benar
import { motion } from 'framer-motion';
import { Share2 } from 'lucide-react';

type Node = { id: string; title: string; group: string; x: number; y: number };
type Link = { source: string; target: string };

export default function GraphPage() {
    const [nodes, setNodes] = useState<Node[]>([]);
    const [links, setLinks] = useState<Link[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        initGraph();
    }, []);

    const initGraph = async () => {
        const data = await getAllInsights();

        // 1. Buat Nodes (Titik)
        // Kita sebar posisi random dulu biar jadi "Cloud"
        const newNodes = data.map((d: any) => ({
            id: d.id,
            title: d.title || 'Untitled Note',
            group: d.projects?.title || 'Unknown',
            x: Math.random() * 800 + 100, // Area Canvas
            y: Math.random() * 600 + 50
        }));

        // 2. Buat Links (Garis)
        // Logika: Jika 2 insight punya Tag yang sama = Terhubung
        const newLinks: Link[] = [];

        for (let i = 0; i < data.length; i++) {
            for (let j = i + 1; j < data.length; j++) {
                const tagsA = data[i].tags || [];
                const tagsB = data[j].tags || [];

                // Cek irisan array (Intersection)
                const hasCommonTag = tagsA.some((t: string) => tagsB.includes(t));

                if (hasCommonTag) {
                    newLinks.push({ source: data[i].id, target: data[j].id });
                }
            }
        }

        setNodes(newNodes);
        setLinks(newLinks);
        setLoading(false);
    };

    return (
        <div className="min-h-screen bg-zinc-50 dark:bg-black text-zinc-900 dark:text-zinc-100 p-8 font-sans overflow-hidden">
            <div className="max-w-6xl mx-auto h-full flex flex-col">
                <div className="mb-4">
                    <h1 className="text-4xl font-black mb-2 flex items-center gap-3">
                        <Share2 className="text-indigo-500 fill-indigo-500" size={32} /> Neural Graph
                    </h1>
                    <p className="text-zinc-500">Visualisasi Zettelkasten. Lihat bagaimana ide-idemu saling terhubung.</p>
                </div>

                <div className="mb-8"><Navbar /></div>

                <div className="flex-1 bg-white dark:bg-zinc-900 rounded-3xl border border-zinc-200 dark:border-zinc-800 relative overflow-hidden shadow-inner h-[600px]">
                    {loading ? (
                        <div className="absolute inset-0 flex items-center justify-center text-zinc-400 animate-pulse">
                            Membangun koneksi saraf...
                        </div>
                    ) : (
                        <svg className="w-full h-full">
                            {/* Render Garis (Koneksi) */}
                            {links.map((link, i) => {
                                const source = nodes.find(n => n.id === link.source);
                                const target = nodes.find(n => n.id === link.target);
                                if (!source || !target) return null;

                                return (
                                    <motion.line
                                        key={i}
                                        initial={{ pathLength: 0, opacity: 0 }}
                                        animate={{ pathLength: 1, opacity: 0.2 }}
                                        x1={source.x} y1={source.y}
                                        x2={target.x} y2={target.y}
                                        stroke="currentColor"
                                        strokeWidth="1"
                                        className="text-indigo-500"
                                    />
                                )
                            })}

                            {/* Render Titik (Insight) */}
                            {nodes.map((node) => (
                                <g key={node.id}>
                                    <motion.circle
                                        initial={{ scale: 0 }}
                                        animate={{ scale: 1 }}
                                        cx={node.x} cy={node.y} r="6"
                                        className="fill-indigo-500 cursor-pointer hover:fill-pink-500 transition-colors"
                                    />
                                    <text
                                        x={node.x + 10} y={node.y + 4}
                                        className="text-[10px] fill-zinc-400 pointer-events-none opacity-60"
                                    >
                                        {node.title.substring(0, 15)}...
                                    </text>
                                </g>
                            ))}
                        </svg>
                    )}

                    <div className="absolute bottom-4 right-4 bg-zinc-100 dark:bg-zinc-800 p-3 rounded-xl text-xs text-zinc-500">
                        <p>Total Nodes: {nodes.length}</p>
                        <p>Total Connections: {links.length}</p>
                    </div>
                </div>

                <p className="text-center text-xs text-zinc-400 mt-4 italic">
                    *Tips: Tambahkan #Tags yang sama di insight yang berbeda untuk menghubungkan mereka.
                </p>
            </div>
        </div>
    );
}