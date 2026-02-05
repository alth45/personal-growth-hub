"use client"
import { useState, useEffect } from 'react';
import Navbar from '../components/Navbar';
import { Plus, Trash2, Save, Scale, TrendingUp, AlertCircle, ChevronRight } from 'lucide-react';
import { getDecisions, saveDecision, deleteDecision } from '@/app/actions/logic';

// Tipe Data
type Criterion = { id: number; name: string; weight: number }; // Weight 1-10
type Option = { id: number; name: string; scores: { [criterionId: number]: number } }; // Score 1-10

export default function LogicPage() {
    const [decisions, setDecisions] = useState<any[]>([]);

    // State Editor
    const [activeId, setActiveId] = useState<string | null>(null); // Kalau null berarti mode List, kalau ada ID berarti mode Edit
    const [title, setTitle] = useState('');
    const [criteria, setCriteria] = useState<Criterion[]>([{ id: 1, name: 'Impact', weight: 5 }]);
    const [options, setOptions] = useState<Option[]>([{ id: 1, name: 'Option A', scores: { 1: 5 } }]);

    // Load Data Awal
    useEffect(() => {
        loadDecisions();
    }, []);

    const loadDecisions = async () => {
        const data = await getDecisions();
        setDecisions(data);
    };

    // --- LOGIC PERHITUNGAN MATEMATIS (CORE FITUR) ---
    const calculateTotal = (option: Option) => {
        let total = 0;
        criteria.forEach(c => {
            const score = option.scores[c.id] || 0;
            total += score * c.weight;
        });
        return total;
    };

    const getWinner = () => {
        let max = -1;
        let winnerId = -1;
        options.forEach(opt => {
            const total = calculateTotal(opt);
            if (total > max) {
                max = total;
                winnerId = opt.id;
            }
        });
        return winnerId;
    };
    // ------------------------------------------------

    const handleSave = async () => {
        await saveDecision(activeId === 'new' ? null : activeId, title, { criteria, options });
        setActiveId(null); // Kembali ke list
        loadDecisions();
    };

    const handleDelete = async (id: string, e: any) => {
        e.stopPropagation();
        if (confirm('Hapus analisa ini?')) {
            await deleteDecision(id);
            loadDecisions();
        }
    };

    const openNew = () => {
        setActiveId('new');
        setTitle('Untitled Decision');
        setCriteria([{ id: 1, name: 'Cost (Biaya)', weight: 5 }, { id: 2, name: 'Effort (Usaha)', weight: 5 }]);
        setOptions([{ id: 1, name: 'Pilihan A', scores: {} }, { id: 2, name: 'Pilihan B', scores: {} }]);
    };

    const openExisting = (d: any) => {
        setActiveId(d.id);
        setTitle(d.title);
        setCriteria(d.data.criteria);
        setOptions(d.data.options);
    };

    // Render Halaman Utama (List) vs Editor
    return (
        <div className="min-h-screen bg-zinc-50 dark:bg-black text-zinc-900 dark:text-zinc-100 p-8 font-sans">
            <div className="max-w-5xl mx-auto">
                <div className="mb-8">
                    <h1 className="text-4xl font-black mb-2 flex items-center gap-3">
                        <Scale className="text-cyan-500 fill-cyan-500" size={32} /> Logic Lab
                    </h1>
                    <p className="text-zinc-500">Matematika pengambilan keputusan. Hilangkan bias, gunakan logika terukur.</p>
                </div>

                <div className="mb-8"><Navbar /></div>

                {!activeId ? (
                    // --- VIEW 1: LIST DECISIONS ---
                    <div className="grid gap-4">
                        <button
                            onClick={openNew}
                            className="p-6 rounded-2xl border-2 border-dashed border-zinc-300 dark:border-zinc-700 hover:border-cyan-500 hover:bg-cyan-50 dark:hover:bg-cyan-900/10 transition-all flex flex-col items-center justify-center text-zinc-400 hover:text-cyan-600 gap-2 min-h-[150px]"
                        >
                            <Plus size={32} />
                            <span className="font-bold">New Decision Matrix</span>
                        </button>

                        {decisions.map(d => (
                            <div key={d.id} onClick={() => openExisting(d)} className="p-6 bg-white dark:bg-zinc-900 rounded-2xl border border-zinc-200 dark:border-zinc-800 hover:shadow-lg cursor-pointer transition-all group flex justify-between items-center">
                                <div>
                                    <h3 className="font-bold text-xl">{d.title}</h3>
                                    <p className="text-sm text-zinc-500 mt-1">
                                        {d.data.options.length} Options vs {d.data.criteria.length} Criteria
                                    </p>
                                </div>
                                <div className="flex items-center gap-4">
                                    <span className="text-xs font-bold text-zinc-300 group-hover:text-cyan-500 transition-colors uppercase tracking-widest flex items-center gap-1">
                                        Open Lab <ChevronRight size={14} />
                                    </span>
                                    <button onClick={(e) => handleDelete(d.id, e)} className="p-2 text-zinc-300 hover:text-red-500 transition-colors">
                                        <Trash2 size={18} />
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                ) : (
                    // --- VIEW 2: EDITOR MATRIX ---
                    <div className="bg-white dark:bg-zinc-900 rounded-3xl shadow-xl border border-zinc-200 dark:border-zinc-800 overflow-hidden">
                        {/* Header Editor */}
                        <div className="p-6 border-b border-zinc-100 dark:border-zinc-800 flex justify-between items-center bg-zinc-50/50 dark:bg-zinc-900/50">
                            <input
                                value={title}
                                onChange={e => setTitle(e.target.value)}
                                className="text-2xl font-black bg-transparent outline-none placeholder:text-zinc-300 w-full"
                                placeholder="Apa yang sedang kamu pertimbangkan?"
                            />
                            <div className="flex gap-2">
                                <button onClick={() => setActiveId(null)} className="px-4 py-2 text-sm font-bold text-zinc-500 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-xl">Cancel</button>
                                <button onClick={handleSave} className="px-6 py-2 bg-cyan-600 text-white text-sm font-bold rounded-xl hover:bg-cyan-700 flex items-center gap-2">
                                    <Save size={16} /> Save Analysis
                                </button>
                            </div>
                        </div>

                        <div className="p-6 overflow-x-auto">
                            {/* MATRIX TABLE */}
                            <table className="w-full min-w-[600px]">
                                <thead>
                                    <tr>
                                        <th className="text-left p-2 w-[200px]">Criteria / Weight</th>
                                        {options.map(opt => (
                                            <th key={opt.id} className="p-2 min-w-[150px]">
                                                <div className="flex items-center justify-between bg-zinc-100 dark:bg-zinc-800 p-2 rounded-lg">
                                                    <input
                                                        value={opt.name}
                                                        onChange={(e) => setOptions(options.map(o => o.id === opt.id ? { ...o, name: e.target.value } : o))}
                                                        className="bg-transparent font-bold text-sm w-full outline-none text-center"
                                                    />
                                                    <button onClick={() => setOptions(options.filter(o => o.id !== opt.id))} className="text-zinc-400 hover:text-red-500 ml-2"><Trash2 size={12} /></button>
                                                </div>
                                            </th>
                                        ))}
                                        <th className="p-2 w-[50px]">
                                            <button onClick={() => setOptions([...options, { id: Date.now(), name: 'New Option', scores: {} }])} className="p-2 bg-cyan-100 text-cyan-700 rounded-lg hover:bg-cyan-200"><Plus size={16} /></button>
                                        </th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {/* Rows for Criteria */}
                                    {criteria.map(crit => (
                                        <tr key={crit.id} className="border-b border-zinc-100 dark:border-zinc-800">
                                            <td className="p-3">
                                                <div className="flex flex-col gap-1">
                                                    <div className="flex items-center gap-2">
                                                        <input
                                                            value={crit.name}
                                                            onChange={e => setCriteria(criteria.map(c => c.id === crit.id ? { ...c, name: e.target.value } : c))}
                                                            className="font-medium bg-transparent outline-none w-full"
                                                        />
                                                        <button onClick={() => setCriteria(criteria.filter(c => c.id !== crit.id))} className="text-zinc-300 hover:text-red-500"><Trash2 size={12} /></button>
                                                    </div>
                                                    {/* Weight Slider */}
                                                    <div className="flex items-center gap-2">
                                                        <span className="text-[10px] font-bold text-zinc-400 bg-zinc-100 dark:bg-zinc-800 px-1 rounded">W: {crit.weight}</span>
                                                        <input
                                                            type="range" min="1" max="10"
                                                            value={crit.weight}
                                                            onChange={e => setCriteria(criteria.map(c => c.id === crit.id ? { ...c, weight: parseInt(e.target.value) } : c))}
                                                            className="w-full h-1 bg-zinc-200 rounded-lg appearance-none cursor-pointer accent-cyan-500"
                                                        />
                                                    </div>
                                                </div>
                                            </td>
                                            {options.map(opt => (
                                                <td key={opt.id} className="p-3 text-center">
                                                    <input
                                                        type="number" min="0" max="10"
                                                        value={opt.scores[crit.id] || 0}
                                                        onChange={e => {
                                                            const val = parseInt(e.target.value) || 0;
                                                            setOptions(options.map(o => o.id === opt.id ? {
                                                                ...o, scores: { ...o.scores, [crit.id]: val }
                                                            } : o));
                                                        }}
                                                        className="w-16 text-center font-bold text-lg bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl p-2 focus:ring-2 ring-cyan-500 outline-none"
                                                    />
                                                </td>
                                            ))}
                                            <td></td>
                                        </tr>
                                    ))}

                                    {/* Add Criteria Button Row */}
                                    <tr>
                                        <td className="p-3">
                                            <button onClick={() => setCriteria([...criteria, { id: Date.now(), name: 'New Criteria', weight: 5 }])} className="flex items-center gap-2 text-xs font-bold text-cyan-600 hover:underline">
                                                <Plus size={14} /> Add Criteria
                                            </button>
                                        </td>
                                        <td colSpan={options.length + 1}></td>
                                    </tr>

                                    {/* TOTAL SCORE ROW */}
                                    <tr className="bg-zinc-50 dark:bg-zinc-900/50">
                                        <td className="p-4 text-right font-black text-sm uppercase text-zinc-400 tracking-widest">Weighted Score</td>
                                        {options.map(opt => {
                                            const total = calculateTotal(opt);
                                            const isWinner = getWinner() === opt.id;
                                            return (
                                                <td key={opt.id} className="p-4 text-center">
                                                    <div className={`text-3xl font-black transition-all ${isWinner ? 'text-cyan-600 scale-110' : 'text-zinc-400'}`}>
                                                        {total}
                                                    </div>
                                                    {isWinner && (
                                                        <div className="flex justify-center mt-2">
                                                            <span className="bg-cyan-100 text-cyan-700 text-[10px] font-bold px-2 py-0.5 rounded-full flex items-center gap-1">
                                                                <TrendingUp size={10} /> Best Choice
                                                            </span>
                                                        </div>
                                                    )}
                                                </td>
                                            )
                                        })}
                                        <td></td>
                                    </tr>
                                </tbody>
                            </table>
                        </div>

                        <div className="p-4 bg-orange-50 dark:bg-orange-900/10 text-orange-800 dark:text-orange-200 text-xs flex items-center gap-2 justify-center font-medium border-t border-orange-100 dark:border-orange-900/20">
                            <AlertCircle size={14} />
                            Skor = (Nilai x Bobot). Kriteria dengan bobot besar (Weight 10) akan sangat mempengaruhi hasil akhir.
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}