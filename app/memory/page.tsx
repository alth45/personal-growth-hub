"use client"
import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Trash2, Layers, Play, ArrowLeft, CheckCircle, RotateCcw, X, BrainCircuit, GraduationCap } from 'lucide-react';
import Navbar from '../components/Navbar';
import { getDecks, createDeck, deleteDeck, getCards, addCard, toggleMastery, updateDeck } from '@/app/actions/memory';

export default function MemoryPage() {
    const [decks, setDecks] = useState<any[]>([]);
    const [activeDeck, setActiveDeck] = useState<any>(null); // Kalau null = Dashboard, ada isi = Play Mode

    // State Dashboard
    const [newDeckTitle, setNewDeckTitle] = useState('');

    // --- STATE UNTUK EDIT TITLE ---
    const [editingDeckId, setEditingDeckId] = useState<string | null>(null);
    const [tempDeckTitle, setTempDeckTitle] = useState('');

    // State Play Mode
    const [cards, setCards] = useState<any[]>([]);
    const [currentCardIndex, setCurrentCardIndex] = useState(0);
    const [isFlipped, setIsFlipped] = useState(false);
    const [newFront, setNewFront] = useState('');
    const [newBack, setNewBack] = useState('');
    const [mode, setMode] = useState<'PLAY' | 'EDIT'>('PLAY'); // Mode dalam Deck

    useEffect(() => {
        loadDecks();
    }, []);

    const loadDecks = async () => {
        const data = await getDecks();
        setDecks(data);
    };

    // src/app/memory/page.tsx

    const handleCreateDeck = async () => {
        if (!newDeckTitle) return;

        // Panggil dan cek result
        const result = await createDeck(newDeckTitle, 'Koleksi Istilah');

        // @ts-ignore (kalau lu belum update tipe return di action, ignore aja dulu merahnya)
        if (result?.success === false) {
            alert("Gagal: " + result.message);
        } else {
            setNewDeckTitle('');
            loadDecks();
        }
    };

    // --- LOGIC DELETE DECK ---
    const handleDeleteDeck = async (e: any, id: string) => {
        e.stopPropagation(); // Biar gak kebuka deck-nya pas klik delete
        if (confirm("Yakin mau hapus Deck ini beserta semua kartunya?")) {
            await deleteDeck(id);
            loadDecks();
        }
    };

    // --- LOGIC EDIT DECK TITLE ---
    const handleStartEdit = (e: any, deck: any) => {
        e.stopPropagation(); // Cegah masuk ke deck
        setEditingDeckId(deck.id);
        setTempDeckTitle(deck.title);
    };

    const handleSaveEdit = async () => {
        if (editingDeckId && tempDeckTitle.trim()) {
            await updateDeck(editingDeckId, tempDeckTitle);
            loadDecks();
        }
        setEditingDeckId(null);
    };

    const handleKeyDown = (e: any) => {
        if (e.key === 'Enter') handleSaveEdit();
        if (e.key === 'Escape') setEditingDeckId(null);
    };

    const openDeck = async (deck: any) => {
        setActiveDeck(deck);
        const c = await getCards(deck.id);
        setCards(c);
        setCurrentCardIndex(0);
        setIsFlipped(false);
        setMode(c.length > 0 ? 'PLAY' : 'EDIT'); // Kalau kosong langsung mode edit
    };

    const handleAddCard = async () => {
        if (!newFront || !newBack) return;
        await addCard(activeDeck.id, newFront, newBack);
        setNewFront('');
        setNewBack('');
        // Refresh cards
        const c = await getCards(activeDeck.id);
        setCards(c);
    };

    const handleMastery = async () => {
        const card = cards[currentCardIndex];
        await toggleMastery(card.id, card.is_mastered);

        // Update local state biar responsif
        const updatedCards = [...cards];
        updatedCards[currentCardIndex].is_mastered = !card.is_mastered;
        setCards(updatedCards);
    };

    const nextCard = () => {
        setIsFlipped(false);
        setTimeout(() => {
            setCurrentCardIndex((prev) => (prev + 1) % cards.length);
        }, 200);
    };

    const prevCard = () => {
        setIsFlipped(false);
        setTimeout(() => {
            setCurrentCardIndex((prev) => (prev - 1 < 0 ? cards.length - 1 : prev - 1));
        }, 200);
    };

    // --- RENDER UTAMA ---
    return (
        <div className="min-h-screen bg-zinc-50 dark:bg-black text-zinc-900 dark:text-zinc-100 p-8 font-sans perspective-1000">
            <div className="max-w-4xl mx-auto">

                {/* VIEW 1: DASHBOARD DECKS */}
                {!activeDeck ? (
                    <>
                        <div className="mt-4 mb-8">
                            <h1 className="text-4xl font-black mb-2 flex items-center gap-3">
                                <BrainCircuit className="text-pink-500 fill-pink-500" size={32} /> Memory Bank
                            </h1>
                            <p className="text-zinc-500">Simpan istilah penting. Latih ingatan dengan Active Recall.</p>
                        </div>
                        <div className="mb-12"><Navbar /></div>

                        {/* Create Deck */}
                        <div className="flex gap-2 mb-8">
                            <input
                                value={newDeckTitle}
                                onChange={e => setNewDeckTitle(e.target.value)}
                                placeholder="Nama Deck Baru (misal: React Terms)"
                                className="flex-1 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl px-4 py-3 outline-none focus:ring-2 ring-pink-500"
                            />
                            <button onClick={handleCreateDeck} className="bg-pink-600 text-white px-6 rounded-xl font-bold hover:bg-pink-700">
                                <Plus size={20} />
                            </button>
                        </div>

                        {/* Deck List */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            {decks.map(deck => (
                                <div
                                    key={deck.id}
                                    onClick={() => openDeck(deck)}
                                    className="bg-white dark:bg-zinc-900 p-6 rounded-3xl border border-zinc-200 dark:border-zinc-800 hover:border-pink-500 cursor-pointer group transition-all hover:shadow-xl hover:-translate-y-1 relative overflow-hidden"
                                >
                                    <div className="absolute top-0 right-0 p-10 bg-pink-500/10 rounded-full blur-3xl -mr-10 -mt-10 pointer-events-none" />

                                    {/* Tombol Delete (Pojok Kanan Atas) */}
                                    <button
                                        onClick={(e) => handleDeleteDeck(e, deck.id)}
                                        className="absolute top-4 left-6 text-zinc-300 hover:text-red-500 transition-colors opacity-0 group-hover:opacity-100 z-10 p-2"
                                        title="Delete Deck"
                                    >
                                        <Trash2 size={18} />
                                    </button>

                                    <div className="flex justify-between items-start mt-2">
                                        <div className="flex-1 pr-8">
                                            {/* LOGIC EDIT TITLE: Input vs Text */}
                                            {editingDeckId === deck.id ? (
                                                <input
                                                    autoFocus
                                                    value={tempDeckTitle}
                                                    onChange={(e) => setTempDeckTitle(e.target.value)}
                                                    onBlur={handleSaveEdit} // Klik luar = save
                                                    onKeyDown={handleKeyDown}
                                                    onClick={(e) => e.stopPropagation()} // Biar gak kebuka deck pas klik input
                                                    className="w-full text-xl font-bold bg-zinc-100 dark:bg-zinc-800 border-b-2 border-pink-500 outline-none text-zinc-900 dark:text-zinc-100 rounded px-1"
                                                />
                                            ) : (
                                                <h3
                                                    onDoubleClick={(e) => handleStartEdit(e, deck)}
                                                    className="text-xl font-bold mb-1 group-hover:text-pink-600 transition-colors select-none"
                                                    title="Double click to rename"
                                                >
                                                    {deck.title}
                                                </h3>
                                            )}

                                            <div className="flex items-center gap-2 text-zinc-400 text-sm font-bold uppercase tracking-widest mt-2">
                                                <Layers size={14} /> {deck.flashcards[0]?.count || 0} Cards
                                            </div>
                                        </div>

                                        <div className="w-10 h-10 rounded-full bg-zinc-100 dark:bg-zinc-800 flex items-center justify-center group-hover:bg-pink-600 group-hover:text-white transition-all shrink-0">
                                            <Play size={16} className="ml-0.5" />
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </>
                ) : (
                    // VIEW 2: ACTIVE DECK (PLAY/EDIT) - (Bagian ini sama seperti sebelumnya)
                    <div className="flex flex-col h-[85vh]">
                        {/* Header Deck */}
                        <div className="flex items-center justify-between mb-6">
                            <button onClick={() => setActiveDeck(null)} className="flex items-center gap-2 text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-100 font-bold transition-colors">
                                <ArrowLeft size={20} /> Back to Bank
                            </button>
                            <div className="flex gap-2 bg-zinc-200 dark:bg-zinc-800 p-1 rounded-xl">
                                <button onClick={() => setMode('PLAY')} className={`px-4 py-1.5 rounded-lg text-xs font-bold transition-all ${mode === 'PLAY' ? 'bg-white dark:bg-black shadow text-pink-600' : 'text-zinc-500'}`}>PLAY</button>
                                <button onClick={() => setMode('EDIT')} className={`px-4 py-1.5 rounded-lg text-xs font-bold transition-all ${mode === 'EDIT' ? 'bg-white dark:bg-black shadow text-pink-600' : 'text-zinc-500'}`}>ADD CARDS</button>
                            </div>
                        </div>

                        <div className="flex-1 flex flex-col justify-center items-center relative">
                            {mode === 'PLAY' && cards.length > 0 ? (
                                <>
                                    {/* --- THE FLIP CARD --- */}
                                    <div className="relative w-full max-w-lg aspect-[3/2] cursor-pointer group perspective-1000" onClick={() => setIsFlipped(!isFlipped)}>
                                        <motion.div
                                            className="w-full h-full relative preserve-3d transition-all duration-500"
                                            animate={{ rotateY: isFlipped ? 180 : 0 }}
                                            transition={{ type: "spring", stiffness: 260, damping: 20 }}
                                            style={{ transformStyle: 'preserve-3d' }}
                                        >
                                            {/* FRONT SIDE */}
                                            <div className="absolute inset-0 backface-hidden bg-white dark:bg-zinc-900 border-2 border-zinc-200 dark:border-zinc-800 rounded-3xl shadow-2xl flex flex-col items-center justify-center p-8 text-center">
                                                <span className="absolute top-6 left-6 text-xs font-bold text-zinc-400 uppercase tracking-widest">Question / Term</span>
                                                <h2 className="text-3xl font-black">{cards[currentCardIndex].front}</h2>
                                                <p className="absolute bottom-6 text-xs text-zinc-400 animate-pulse">Tap to flip</p>
                                            </div>

                                            {/* BACK SIDE */}
                                            <div
                                                className="absolute inset-0 backface-hidden bg-gradient-to-br from-pink-600 to-purple-700 text-white rounded-3xl shadow-2xl flex flex-col items-center justify-center p-8 text-center"
                                                style={{ transform: "rotateY(180deg)" }}
                                            >
                                                <span className="absolute top-6 left-6 text-xs font-bold text-pink-200 uppercase tracking-widest">Answer / Definition</span>
                                                <h2 className="text-2xl font-bold leading-relaxed">{cards[currentCardIndex].back}</h2>
                                            </div>
                                        </motion.div>
                                    </div>

                                    {/* CONTROLS */}
                                    <div className="mt-10 flex items-center gap-6">
                                        <button onClick={(e) => { e.stopPropagation(); prevCard(); }} className="p-4 bg-zinc-200 dark:bg-zinc-800 rounded-full hover:scale-110 transition-transform"><RotateCcw size={20} /></button>

                                        <div className="text-center">
                                            <p className="text-sm font-bold text-zinc-500 mb-2">Card {currentCardIndex + 1} / {cards.length}</p>
                                            <button
                                                onClick={(e) => { e.stopPropagation(); handleMastery(); }}
                                                className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all border ${cards[currentCardIndex].is_mastered
                                                    ? 'bg-green-100 text-green-700 border-green-200'
                                                    : 'bg-transparent text-zinc-400 border-zinc-300 hover:border-green-500 hover:text-green-500'
                                                    }`}
                                            >
                                                <GraduationCap size={16} />
                                                {cards[currentCardIndex].is_mastered ? 'Mastered!' : 'Mark as Mastered'}
                                            </button>
                                        </div>

                                        <button onClick={(e) => { e.stopPropagation(); nextCard(); }} className="p-4 bg-zinc-200 dark:bg-zinc-800 rounded-full hover:scale-110 transition-transform rotate-180"><RotateCcw size={20} /></button>
                                    </div>
                                </>
                            ) : mode === 'PLAY' ? (
                                <div className="text-center text-zinc-500">
                                    <p className="mb-4">Deck ini masih kosong.</p>
                                    <button onClick={() => setMode('EDIT')} className="text-pink-600 font-bold underline">Tambah kartu dulu yuk!</button>
                                </div>
                            ) : (
                                // --- EDIT MODE (ADD CARDS) ---
                                <div className="w-full max-w-lg bg-white dark:bg-zinc-900 p-8 rounded-3xl border border-zinc-200 dark:border-zinc-800 shadow-xl">
                                    <h3 className="font-bold text-xl mb-6">Tambah Kartu Baru</h3>
                                    <div className="space-y-4">
                                        <div>
                                            <label className="text-xs font-bold text-zinc-400 uppercase ml-1">Sisi Depan (Istilah)</label>
                                            <input
                                                value={newFront}
                                                onChange={e => setNewFront(e.target.value)}
                                                className="w-full bg-zinc-100 dark:bg-zinc-800 p-4 rounded-xl font-bold outline-none focus:ring-2 ring-pink-500 mt-1"
                                                placeholder="Contoh: useEffect"
                                            />
                                        </div>
                                        <div>
                                            <label className="text-xs font-bold text-zinc-400 uppercase ml-1">Sisi Belakang (Arti)</label>
                                            <textarea
                                                value={newBack}
                                                onChange={e => setNewBack(e.target.value)}
                                                className="w-full bg-zinc-100 dark:bg-zinc-800 p-4 rounded-xl outline-none focus:ring-2 ring-pink-500 mt-1 h-32 resize-none"
                                                placeholder="Contoh: Hook untuk menangani side-effects..."
                                            />
                                        </div>
                                        <button
                                            onClick={handleAddCard}
                                            disabled={!newFront || !newBack}
                                            className="w-full py-4 bg-pink-600 text-white rounded-xl font-bold hover:bg-pink-700 disabled:opacity-50 transition-all flex items-center justify-center gap-2"
                                        >
                                            <Plus size={20} /> Simpan Kartu
                                        </button>
                                    </div>

                                    {/* Mini List of Existing Cards */}
                                    <div className="mt-8 border-t border-zinc-100 dark:border-zinc-800 pt-6">
                                        <h4 className="text-sm font-bold text-zinc-400 mb-4">Kartu di Deck ini ({cards.length})</h4>
                                        <div className="space-y-2 max-h-40 overflow-y-auto pr-2">
                                            {cards.map(c => (
                                                <div key={c.id} className="flex justify-between items-center p-3 bg-zinc-50 dark:bg-zinc-800/50 rounded-lg text-sm border border-zinc-100 dark:border-zinc-800">
                                                    <span className="font-bold truncate w-1/2">{c.front}</span>
                                                    <span className="text-zinc-500 truncate w-1/3">{c.back}</span>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                )}

            </div>
        </div>
    );
}