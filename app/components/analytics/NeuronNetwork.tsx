"use client"
import { motion } from 'framer-motion';
import { useState, useMemo } from 'react';
import { Info, X, Zap } from 'lucide-react';

export default function NeuronNetwork({ data }: { data: any }) {
    const [selectedNode, setSelectedNode] = useState<any>(null);

    // Fungsi acak posisi biar keliatan kayak jaringan saraf organik
    // const nodes = data.nodes.map((node: any, i: number) => ({
    //     ...node,
    //     x: Math.random() * 80 + 10, // 10% - 90% lebar
    //     y: Math.random() * 70 + 15, // 15% - 85% tinggi
    // }));

    const nodes = useMemo(()=>
      data.nodes.map((node:any)=>({
        ...node,
        x: Math.random() * 80 + 10,
        y: Math.random() * 80 + 15
      })),
    [data.nodes]);

    
    return (
        <div className="relative w-full h-[500px] bg-zinc-950 rounded-3xl overflow-hidden border border-zinc-800 shadow-2xl">
            {/* Background Grid Efek Digital */}
            <div className="absolute inset-0 opacity-20"
                style={{ backgroundImage: 'radial-gradient(#3b82f6 1px, transparent 1px)', backgroundSize: '30px 30px' }} />

            <svg className="w-full h-full relative z-10">
                {/* Draw Links (Garis antar neuron) */}
                {data.links.map((link: any, i: number) => {
                    const source = nodes.find((n: any) => n.id === link.source);
                    const target = nodes.find((n: any) => n.id === link.target);
                    if (!source || !target) return null;
                    return (
                        <motion.line
                            key={`link-${i}`}
                            x1={`${source.x}%`} y1={`${source.y}%`}
                            x2={`${target.x}%`} y2={`${target.y}%`}
                            stroke="#3b82f6"
                            strokeWidth="1"
                            initial={{ pathLength: 0, opacity: 0 }}
                            animate={{ pathLength: 1, opacity: 0.3 }}
                            transition={{ duration: 2, delay: i * 0.2 }}
                        />
                    );
                })}

                {/* Draw Nodes (Neuron) */}
                {nodes.map((node: any, i: number) => (
                    <motion.g
                        key={node.id}
                        initial={{ scale: 0 }}
                        animate={{ scale: 1, x: 0, y: 0 }}
                        whileHover={{ scale: 1.2 }}
                        onClick={() => setSelectedNode(node)}
                        className="cursor-pointer"
                    >
                        {/* Glow Effect */}
                        <circle cx={`${node.x}%`} cy={`${node.y}%`} r={node.val + 4} fill="#3b82f6" className="opacity-20 animate-pulse" />
                        {/* Core Neuron */}
                        <circle cx={`${node.x}%`} cy={`${node.y}%`} r={node.val} fill="#60a5fa" stroke="#fff" strokeWidth="2" />
                    </motion.g>
                ))}
            </svg>

            {/* Pop-up Insight (Floating Card) */}
            {selectedNode && (
                <motion.div
                    initial={{ opacity: 0, y: 20, scale: 0.9 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    className="absolute bottom-6 left-6 right-6 md:left-auto md:w-80 bg-white dark:bg-zinc-900 p-6 rounded-2xl border-t-4 border-blue-500 shadow-2xl z-20"
                >
                    <button onClick={() => setSelectedNode(null)} className="absolute top-4 right-4 text-zinc-400">
                        <X size={18} />
                    </button>
                    <div className="flex items-center gap-2 mb-2">
                        <Zap size={16} className="text-yellow-500 fill-yellow-500" />
                        <span className="text-[10px] font-black uppercase tracking-widest text-blue-600">{selectedNode.project}</span>
                    </div>
                    <h4 className="font-bold text-lg mb-2">{selectedNode.label}</h4>
                    <p className="text-sm text-zinc-500 leading-relaxed italic">"{selectedNode.fullContent}"</p>
                </motion.div>
            )}

            {/* Label Instruksi */}
            <div className="absolute top-6 left-6 text-white/50 text-xs font-medium flex items-center gap-2 pointer-events-none">
                <Info size={14} /> Tap a neuron to explore your neural connection
            </div>
        </div>
    );
}
