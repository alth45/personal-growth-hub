"use client"
import { useState, useTransition, useEffect, useRef } from 'react';
import {
    X, Copy, Share2, PenLine, Calendar, Clock, Save,
    RotateCcw, Loader2, Send, Sparkles, User, Bot,
    Mic, Wand, MicOff,
    Wand2
} from 'lucide-react';
import { motion } from 'framer-motion';
import { updateInsight } from '@/app/actions/projects';
import { deepDiveChat, analyzeDebate } from '@/app/actions/deepdive';
import { addXp } from '@/app/actions/projects';
import { restructureNote } from '@/app/actions/scribe';
import { publishInsight } from '@/app/actions/hive';
import { Globe, Lock } from 'lucide-react';

export default function InsightDetailModal({ insight, isOpen, onClose }: { insight: any, isOpen: boolean, onClose: () => void }) {
    // --- 1. SEMUA HOOKS WAJIB DI ATAS (FIXED) ---
    const [isEditing, setIsEditing] = useState(false);
    const [isPending, startTransition] = useTransition();

    // State Edit
    const [editedTitle, setEditedTitle] = useState('');
    const [editedContent, setEditedContent] = useState('');

    // State Deep Dive (Chat)
    const [isDeepDiveOpen, setIsDeepDiveOpen] = useState(false);
    const [chatHistory, setChatHistory] = useState<{ role: 'user' | 'ai', content: string }[]>([]);
    const [chatInput, setChatInput] = useState('');
    const [isChatLoading, setIsChatLoading] = useState(false);

    // STATE BARU: ANALISA
    const [isAnalyzing, setIsAnalyzing] = useState(false);
    const [analysisResult, setAnalysisResult] = useState<any>(null);

    // STATE BARU: VOICE
    const [isListening, setIsListening] = useState(false);
    const [isProcessingVoice, setIsProcessingVoice] = useState(false);

    // 1. Tambah State Tags
    const [editedTags, setEditedTags] = useState<string[]>([]);
    const [tagInput, setTagInput] = useState('');

    // Ref untuk scroll otomatis (Sekarang aman karena di atas return)
    const chatEndRef = useRef<HTMLDivElement>(null);

    // // Efek: Reset form saat modal dibuka/insight berubah
    // useEffect(() => {
    //     if (insight) {
    //         setEditedTitle(insight.title || '');
    //         setEditedContent(insight.content || '');
    //         setIsEditing(false);
    //         // Reset chat state juga pas ganti insight
    //         setIsDeepDiveOpen(false);
    //         setChatHistory([]);
    //         setChatInput('');
    //     }
    // }, [insight, isOpen]);

    // 2. Update useEffect reset
    useEffect(() => {
        if (insight) {
            // ... set title & content
            setEditedTags(insight.tags || []); // Reset tags
        }
    }, [insight, isOpen]);

    // 3. Logic Tambah/Hapus Tag
    const addTag = (e: any) => {
        if (e.key === 'Enter' && tagInput.trim()) {
            e.preventDefault();
            if (!editedTags.includes(tagInput.trim())) {
                setEditedTags([...editedTags, tagInput.trim()]);
            }
            setTagInput('');
        }
    };

    const removeTag = (tagToRemove: string) => {
        setEditedTags(editedTags.filter(t => t !== tagToRemove));
    };

    // Efek: Auto scroll chat
    useEffect(() => {
        if (isDeepDiveOpen) {
            chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
        }
    }, [chatHistory, isDeepDiveOpen]);

    // --- 2. BARU BOLEH RETURN NULL DI SINI ---
    if (!isOpen || !insight) return null;

    // --- 3. LOGIC HANDLERS ---
    const handleSave = () => {
        if (!editedContent.trim()) {
            alert("Konten tidak boleh kosong!");
            return;
        }

        startTransition(async () => {
            // const result = await updateInsight(insight.id, editedTitle, editedContent);
            const result = await updateInsight(insight.id, editedTitle, editedContent, editedTags);
            if (result.success) {
                setIsEditing(false);
            } else {
                alert("Gagal menyimpan: " + result.message);
            }
        });
    };

    const handleSendMessage = async () => {
        if (!chatInput.trim()) return;

        const userMsg = chatInput;
        setChatInput('');

        // Optimistic UI Update
        setChatHistory(prev => [...prev, { role: 'user', content: userMsg }]);
        setIsChatLoading(true);

        const result = await deepDiveChat(insight.content, chatHistory, userMsg);

        setIsChatLoading(false);
        if (result.success && result.response) {
            setChatHistory(prev => [...prev, { role: 'ai', content: result.response }]);
        }
    };

    const startDeepDive = async () => {
        setIsDeepDiveOpen(true);
        if (chatHistory.length === 0) {
            setIsChatLoading(true);
            const result = await deepDiveChat(insight.content, [], "Saya siap diuji. Apa pertanyaan pertamamu tentang insight ini?");
            setIsChatLoading(false);
            if (result.success && result.response) {
                setChatHistory([{ role: 'ai', content: result.response }]);
            }
        }
    };

    // HANDLER BARU: SELESAI DEBAT
    const handleFinishDebate = async () => {
        if (chatHistory.length < 2) {
            alert("Debat dulu dong baru dinilai! Minimal 1x jawab pertanyaan AI.");
            return;
        }

        setIsAnalyzing(true);
        // Panggil Server Action
        const result = await analyzeDebate(insight.id, insight.content, chatHistory);

        if (result.success) {
            setAnalysisResult(result.analysis);
            // Trigger XP Reward di background (opsional, bisa di handle di server action langsung sebenernya)
            // Disini kita asumsi user dapet notif aja
        } else {
            alert("Gagal menganalisa.");
        }
        setIsAnalyzing(false);
    };

    // HANDLER BARU: TERIMA EVOLUSI (Update Insight Otomatis)
    const handleAcceptEvolution = () => {
        if (!analysisResult) return;

        // Update state edit dengan konten baru
        setEditedContent(analysisResult.evolvedContent);
        setIsEditing(true); // Masuk mode edit biar user bisa review sebelum save beneran
        setAnalysisResult(null); // Tutup kartu hasil
        setIsDeepDiveOpen(false); // Tutup chat
    };

    const startListening = () => {
        if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
            const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
            const recognition = new SpeechRecognition();

            recognition.lang = 'id-ID';
            recognition.continuous = true; // Mode lanjut terus
            recognition.interimResults = true; // Deteksi kata per kata (opsional, kita ambil finalnya aja biar aman)

            recognition.onstart = () => setIsListening(true);

            recognition.onresult = (event: any) => {
                // Ambil hasil terbaru dari stream
                const current = event.resultIndex;
                const transcript = event.results[current][0].transcript;

                // HANYA jika kalimat sudah selesai (isFinal), baru kita masukkan ke state
                if (event.results[current].isFinal) {
                    setEditedContent((prevText) => {
                        // Logic: Kalau teks sebelumnya kosong, langsung isi.
                        // Kalau ada isinya, cek huruf terakhir. Kalau bukan spasi, kasih spasi.
                        const prefix = prevText.trim().length > 0 && !prevText.endsWith(' ') ? ' ' : '';
                        return prevText + prefix + transcript;
                    });
                }
            };

            recognition.onend = () => setIsListening(false);

            // Error handling biar gak crash kalau browser ngambek
            recognition.onerror = (event: any) => {
                console.error("Speech Error:", event.error);
                setIsListening(false);
            };

            recognition.start();
            (window as any).recognitionInstance = recognition;

        } else {
            alert("Browser kamu tidak support Speech Recognition. Coba pakai Chrome di Desktop/Android.");
        }
    };

    const stopListening = () => {
        if ((window as any).recognitionInstance) {
            (window as any).recognitionInstance.stop();
            setIsListening(false);
        }
    };

    // Logic AI Magic (Restructure)
    const handleMagicRestructure = async () => {
        if (!editedContent.trim()) return;
        setIsProcessingVoice(true);
        const result = await restructureNote(editedContent);
        if (result.success && result.text) {
            setEditedContent(result.text);
        } else {
            alert("Gagal merapikan teks.");
        }
        setIsProcessingVoice(false);
    };

    const handlePublish = async () => {
        if (confirm("Insight ini akan bisa dilihat semua user di The Hive. Lanjutkan?")) {
            await publishInsight(insight.id);
            alert("Terpublish! Insight kamu sekarang live.");
            onClose();
        }
    };

    return (
        <div className="fixed inset-0 z-[80] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
            <motion.div
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.9, opacity: 0 }}
                className="bg-white dark:bg-zinc-900 w-full max-w-lg rounded-3xl shadow-2xl border border-zinc-200 dark:border-zinc-800 overflow-hidden flex flex-col max-h-[90vh]"
            >
                {/* Toolbar Header */}
                <div className="flex justify-between items-center p-4 border-b border-zinc-100 dark:border-zinc-800 bg-zinc-50/50 dark:bg-zinc-900/50">
                    <div className="flex gap-2">
                        {isEditing ? (
                            <>
                                <button
                                    onClick={handleSave}
                                    disabled={isPending}
                                    className="flex items-center gap-2 px-3 py-1.5 bg-blue-600 text-white rounded-lg text-xs font-bold hover:bg-blue-700 transition-colors disabled:opacity-50"
                                >
                                    {isPending ? <Loader2 size={14} className="animate-spin" /> : <Save size={14} />}
                                    Save
                                </button>
                                <button
                                    onClick={() => setIsEditing(false)}
                                    disabled={isPending}
                                    className="p-2 hover:bg-zinc-200 dark:hover:bg-zinc-800 rounded-lg text-zinc-500 transition-colors"
                                    title="Cancel Edit"
                                >
                                    <RotateCcw size={16} />
                                </button>
                            </>
                        ) : (
                            <>
                                <button
                                    // onClick={() => setIsEditing(true)}
                                    onClick={() => {
                                        // FIX: Paksa isi state dengan data insight saat tombol diklik
                                        setEditedTitle(insight.title || '');
                                        setEditedContent(insight.content || '');

                                        // Kalau sudah pakai fitur Tags (Zettelkasten), tambahkan ini juga:
                                        setEditedTags(insight.tags || []);

                                        setIsEditing(true);
                                    }}
                                    className="p-2 hover:bg-blue-50 dark:hover:bg-blue-900/20 hover:text-blue-600 rounded-lg text-zinc-500 transition-colors"
                                    title="Edit Note"
                                >
                                    <PenLine size={16} />
                                </button>
                                <button
                                    className="p-2 hover:bg-zinc-200 dark:hover:bg-zinc-800 rounded-lg text-zinc-500 transition-colors"
                                    title="Copy Text"
                                    onClick={() => navigator.clipboard.writeText(insight.content)}
                                >
                                    <Copy size={16} />
                                </button>
                                {/* //new button for publish insight */}
                                {!insight.is_public && (
                                    <button
                                        onClick={handlePublish}
                                        className="p-2 hover:bg-cyan-50 dark:hover:bg-cyan-900/20 text-cyan-600 rounded-lg transition-colors flex items-center gap-2 text-xs font-bold mr-auto"
                                        title="Bagikan ke The Hive"
                                    >
                                        <Globe size={16} /> Share to Public
                                    </button>
                                )}

                                {insight.is_public && (
                                    <span className="flex items-center gap-1 text-xs font-bold text-green-500 mr-auto px-2">
                                        <Globe size={14} /> Live on Hive
                                    </span>
                                )}
                            </>
                        )}
                    </div>

                    <button onClick={onClose} className="p-2 hover:bg-red-50 text-zinc-400 hover:text-red-500 rounded-lg transition-colors">
                        <X size={20} />
                    </button>
                </div>

                {/* Content Area */}
                <div className="flex-1 overflow-y-auto overflow-x-hidden">
                    <div className="p-8 pb-4">
                        {!isEditing && (
                            <div className="flex items-center gap-4 text-xs font-bold text-zinc-400 mb-6 uppercase tracking-wider">
                                <span className="flex items-center gap-1">
                                    <Calendar size={12} />
                                    {new Date(insight.created_at).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })}
                                </span>
                                <span className="flex items-center gap-1">
                                    <Clock size={12} />
                                    {new Date(insight.created_at).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })}
                                </span>
                            </div>
                        )}

                        {isEditing ? (
                            <div className="space-y-4 animate-in fade-in duration-300">
                                <div>
                                    <label className="block text-xs font-bold text-zinc-400 mb-1">Judul</label>
                                    <input
                                        value={editedTitle}
                                        onChange={(e) => setEditedTitle(e.target.value)}
                                        className="w-full text-xl font-bold bg-zinc-100 dark:bg-zinc-800 border-none rounded-xl px-4 py-2 outline-none focus:ring-2 ring-blue-500 text-zinc-900 dark:text-zinc-100"
                                        placeholder="Judul Insight..."
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs font-bold text-zinc-400 mb-1">Isi Catatan</label>
                                    {/* --- TOOLBAR VOICE --- */}
                                    <div className="flex gap-2">
                                        {/* Tombol Mic */}
                                        <button
                                            onClick={isListening ? stopListening : startListening}
                                            className={`flex items-center gap-1 px-2 py-1 rounded-lg text-[10px] font-bold transition-all ${isListening
                                                ? 'bg-red-500 text-white animate-pulse'
                                                : 'bg-zinc-100 dark:bg-zinc-800 text-zinc-500 hover:text-zinc-800'
                                                }`}
                                            title={isListening ? "Stop Recording" : "Start Voice Input"}
                                        >
                                            {isListening ? <MicOff size={12} /> : <Mic size={12} />}
                                            {isListening ? "Listening..." : "Voice Input"}
                                        </button>

                                        {/* Tombol AI Magic */}
                                        <button
                                            onClick={handleMagicRestructure}
                                            disabled={isProcessingVoice || !editedContent}
                                            className="flex items-center gap-1 px-2 py-1 bg-indigo-100 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400 rounded-lg text-[10px] font-bold hover:bg-indigo-200 transition-all disabled:opacity-50"
                                            title="Rapikan tulisan dengan AI"
                                        >
                                            {isProcessingVoice ? <Loader2 size={12} className="animate-spin" /> : <Wand2 size={12} />}
                                            AI Refine
                                        </button>
                                    </div>
                                </div>
                                {/* <textarea
                                    value={editedContent}
                                    onChange={(e) => setEditedContent(e.target.value)}
                                    className="w-full h-[300px] text-base leading-relaxed bg-zinc-100 dark:bg-zinc-800 border-none rounded-xl px-4 py-3 outline-none focus:ring-2 ring-blue-500 text-zinc-700 dark:text-zinc-300 resize-none"
                                    placeholder="Tulis detail insight kamu..."
                                /> */}
                                <textarea
                                    value={editedContent}
                                    onChange={(e) => setEditedContent(e.target.value)}
                                    className={`w-full h-[300px] text-base leading-relaxed bg-zinc-100 dark:bg-zinc-800 border-2 rounded-xl px-4 py-3 outline-none focus:ring-2 ring-blue-500 text-zinc-700 dark:text-zinc-300 resize-none transition-all ${
                                        // Efek visual kalau lagi dengerin: Border merah kedip-kedip
                                        isListening ? 'border-red-500/50 shadow-[0_0_15px_rgba(239,68,68,0.2)]' : 'border-transparent'
                                        }`}
                                    placeholder={isListening ? "Silakan bicara, saya mendengarkan..." : "Tulis (atau gunakan mic) detail insight kamu..."}
                                />

                                {/* Di bawah Textarea Isi Catatan */}
                                <div className="mt-4">
                                    <label className="block text-xs font-bold text-zinc-400 mb-1">Tags (Penghubung Zettelkasten)</label>
                                    <div className="flex flex-wrap gap-2 mb-2">
                                        {editedTags.map(tag => (
                                            <span key={tag} className="px-2 py-1 bg-indigo-100 text-indigo-700 rounded-md text-xs font-bold flex items-center gap-1">
                                                #{tag}
                                                <button onClick={() => removeTag(tag)} className="hover:text-indigo-900"><X size={10} /></button>
                                            </span>
                                        ))}
                                    </div>
                                    <input
                                        value={tagInput}
                                        onChange={e => setTagInput(e.target.value)}
                                        onKeyDown={addTag}
                                        className="w-full bg-zinc-100 dark:bg-zinc-800 px-3 py-2 rounded-xl text-sm outline-none focus:ring-2 ring-indigo-500"
                                        placeholder="Ketik tag lalu Enter (contoh: #react, #frontend)..."
                                    />
                                </div>

                                {/* Indikator Floating kalau lagi Listening */}
                                {isListening && (
                                    <div className="absolute bottom-4 right-4 bg-red-500 text-white text-xs font-bold px-3 py-1 rounded-full animate-pulse flex items-center gap-2 shadow-lg">
                                        <div className="w-2 h-2 bg-white rounded-full" />
                                        Recording...
                                    </div>
                                )}
                            </div>
                            // </div>
                        ) : (
                            <div className="animate-in fade-in duration-300">
                                <h2 className="text-2xl font-bold text-zinc-900 dark:text-zinc-100 mb-6 leading-tight">
                                    {insight.title && insight.title !== "Quick Note" ? insight.title : "Quick Note"}
                                </h2>
                                <div className="prose dark:prose-invert prose-zinc max-w-none">
                                    <p className="text-base leading-loose text-zinc-700 dark:text-zinc-300 whitespace-pre-wrap">
                                        {insight.content}
                                    </p>
                                </div>
                            </div>
                        )}
                    </div>

                    {/* Deep Dive Section */}
                    {!isEditing && (
                        <div className="px-6 pb-6">
                            {!isDeepDiveOpen ? (
                                <button
                                    onClick={startDeepDive}
                                    className="w-full py-4 bg-gradient-to-r from-indigo-500 to-purple-600 text-white rounded-2xl flex items-center justify-center gap-2 font-bold shadow-lg hover:shadow-indigo-500/30 transition-all active:scale-[0.98]"
                                >
                                    <Sparkles size={18} />
                                    Challenge My Understanding
                                </button>
                            ) : (
                                <div className="bg-zinc-50 dark:bg-zinc-800/50 border border-zinc-200 dark:border-zinc-700 rounded-2xl overflow-hidden flex flex-col h-[350px]">
                                    <div className="bg-indigo-600 px-4 py-2 flex items-center gap-2 text-white text-xs font-bold uppercase tracking-wider">
                                        <Bot size={14} /> Socratic Mentor
                                    </div>

                                    <div className="flex-1 overflow-y-auto p-4 space-y-4">
                                        {chatHistory.map((msg, idx) => (
                                            <div key={idx} className={`flex gap-3 ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}>
                                                <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${msg.role === 'user' ? 'bg-zinc-200 dark:bg-zinc-700' : 'bg-indigo-100 dark:bg-indigo-900/50 text-indigo-600'}`}>
                                                    {msg.role === 'user' ? <User size={14} /> : <Bot size={14} />}
                                                </div>
                                                <div className={`p-3 rounded-2xl text-sm leading-relaxed max-w-[85%] ${msg.role === 'user'
                                                    ? 'bg-zinc-800 text-white dark:bg-zinc-100 dark:text-zinc-900 rounded-tr-none'
                                                    : 'bg-white dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-tl-none'
                                                    }`}>
                                                    {msg.content}
                                                </div>
                                            </div>
                                        ))}
                                        {isChatLoading && (
                                            <div className="flex gap-3">
                                                <div className="w-8 h-8 rounded-full bg-indigo-100 dark:bg-indigo-900/50 flex items-center justify-center shrink-0">
                                                    <Bot size={14} className="text-indigo-600" />
                                                </div>
                                                <div className="p-3 bg-white dark:bg-zinc-800 rounded-2xl rounded-tl-none border border-zinc-200 dark:border-zinc-700 flex items-center gap-1">
                                                    <span className="w-1.5 h-1.5 bg-zinc-400 rounded-full animate-bounce" />
                                                    <span className="w-1.5 h-1.5 bg-zinc-400 rounded-full animate-bounce delay-75" />
                                                    <span className="w-1.5 h-1.5 bg-zinc-400 rounded-full animate-bounce delay-150" />
                                                </div>
                                            </div>
                                        )}
                                        <div ref={chatEndRef} />
                                    </div>

                                    <div className="p-3 bg-white dark:bg-zinc-900 border-t border-zinc-200 dark:border-zinc-700 flex gap-2">
                                        <input
                                            value={chatInput}
                                            onChange={e => setChatInput(e.target.value)}
                                            onKeyDown={e => e.key === 'Enter' && handleSendMessage()}
                                            placeholder="Jawab tantangan AI..."
                                            className="flex-1 bg-zinc-100 dark:bg-zinc-800 border-none rounded-xl px-4 py-2 text-sm focus:ring-2 ring-indigo-500 outline-none"
                                            disabled={isChatLoading}
                                        />
                                        <button
                                            onClick={handleSendMessage}
                                            disabled={isChatLoading || !chatInput}
                                            className="p-2 bg-indigo-600 text-white rounded-xl hover:bg-indigo-700 disabled:opacity-50 transition-colors"
                                        >
                                            <Send size={18} />
                                        </button>
                                    </div>
                                    {/* TOMBOL ANALISA */}
                                    <button
                                        onClick={handleFinishDebate}
                                        disabled={isAnalyzing || isChatLoading}
                                        className="w-full py-2 bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-200 dark:hover:bg-zinc-700 text-xs font-bold text-zinc-500 uppercase tracking-widest rounded-xl transition-colors flex items-center justify-center gap-2"
                                    >
                                        {isAnalyzing ? <Loader2 size={14} className="animate-spin" /> : <Sparkles size={14} />}
                                        {isAnalyzing ? "AI is Grading..." : "Finish & Grade My Logic"}
                                    </button>
                                </div>
                            )}
                        </div>
                    )}
                </div>
                {/* TAMPILAN HASIL ANALISA (REPORT CARD) */}
                {
                    analysisResult && (
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="mt-4 bg-gradient-to-br from-indigo-900 to-purple-900 text-white p-6 rounded-2xl relative overflow-hidden"
                        >
                            {/* Background Decoration */}
                            <div className="absolute top-0 right-0 p-4 opacity-10"><Sparkles size={100} /></div>

                            <div className="relative z-10">
                                <div className="flex justify-between items-start mb-4">
                                    <div>
                                        <h3 className="text-sm font-bold text-indigo-200 uppercase tracking-widest">Logic Score</h3>
                                        <div className="text-5xl font-black mt-1">{analysisResult.score}<span className="text-2xl text-indigo-400">/100</span></div>
                                    </div>
                                    <div className="bg-white/10 backdrop-blur-md px-3 py-1 rounded-lg text-xs font-bold">
                                        XP Reward Unlocked!
                                    </div>
                                </div>

                                <p className="text-sm text-indigo-100 italic mb-6 border-l-2 border-indigo-400 pl-3">
                                    "{analysisResult.feedback}"
                                </p>

                                <div className="bg-black/20 p-4 rounded-xl mb-4">
                                    <h4 className="text-xs font-bold text-indigo-300 uppercase mb-2">Evolved Insight Preview:</h4>
                                    <p className="text-xs text-white/80 line-clamp-3">
                                        {analysisResult.evolvedContent}
                                    </p>
                                </div>

                                <div className="flex gap-2">
                                    <button
                                        onClick={() => setAnalysisResult(null)}
                                        className="flex-1 py-3 bg-white/10 hover:bg-white/20 rounded-xl text-xs font-bold transition-colors"
                                    >
                                        Keep Original
                                    </button>
                                    <button
                                        onClick={handleAcceptEvolution}
                                        className="flex-[2] py-3 bg-white text-indigo-900 hover:bg-indigo-50 rounded-xl text-xs font-bold transition-colors shadow-lg flex items-center justify-center gap-2"
                                    >
                                        <Sparkles size={14} /> Upgrade My Insight
                                    </button>
                                </div>
                            </div>
                        </motion.div>
                    )
                }

                {
                    !isEditing && (
                        <div className="p-4 border-t border-zinc-100 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900 flex justify-end">
                            <button className="flex items-center gap-2 text-xs font-bold text-blue-600 px-4 py-2 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded-lg transition-colors">
                                <Share2 size={14} /> Share Insight
                            </button>
                        </div>
                    )
                }
            </motion.div >
        </div >
    );
}