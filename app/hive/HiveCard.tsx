"use client"
import { useState } from 'react';
import { motion, AnimatePresence, number } from 'framer-motion';
import { GitFork, Zap, MessageSquare, Send, User } from 'lucide-react';
import { forkInsight, toggleResonate, addComment, getComments } from '@/app/actions/hive';
import { useToast } from '../components/ui/ToastProvider';

export default function HiveCard({ insight, currentUserId }: { insight: any, currentUserId: string | undefined }) {
    const { toast } = useToast();
    const [isForking, setIsForking] = useState(false);
    const [likes, setLikes] = useState(insight.resonates_count || 0);
    const [isLiked, setIsLiked] = useState(false); // Idealnya cek DB dulu, tapi buat UI optimis false dulu gapapa


    // Comments State
    const [showComments, setShowComments] = useState(false);
    const [comments, setComments] = useState<any[]>([]);
    const [newComment, setNewComment] = useState("");
    const [commentCount, setCommentCount] = useState(insight.comments_count || 0);

    // --- HANDLERS ---

    const handleFork = async () => {
        setIsForking(true);
        const res = await forkInsight(insight);
        if (res.success) {
            // alert("Insight berhasil dicuri! Masuk ke library kamu.");
            toast("Insight berhasil dicuri! Masuk ke library kamu.", "success");
        } else {
            toast(res.message || "Gagal mencuri ilmu", "error");
        }
        setIsForking(false);
    };

    const handleLike = async () => {
        // Optimistic UI Update
        setIsLiked(!isLiked);
        setLikes((prev: number) => isLiked ? prev - 1 : prev + 1);

        await toggleResonate(insight.id);
    };

    const toggleComments = async () => {
        if (!showComments) {
            // Load comments pas dibuka aja biar hemat
            const data = await getComments(insight.id);
            setComments(data);
        }
        setShowComments(!showComments);
    };

    const handleSendComment = async () => {
        if (!newComment.trim()) return;

        // Optimistic Add
        const tempComment = {
            id: Math.random(), content: newComment, author_name: "Me", created_at: new Date().toISOString()
        };
        setComments([...comments, tempComment]);
        setNewComment("");
        setCommentCount((prev: number) => prev + 1);

        await addComment(insight.id, newComment);
        // Reload real data
        const data = await getComments(insight.id);
        setComments(data);
    };

    return (
        <motion.div
            layout
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-zinc-900/80 backdrop-blur-md border border-zinc-800 p-6 rounded-2xl hover:border-cyan-500/30 transition-all group"
        >
            {/* Header Author */}
            <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-3">
                    {insight.author_avatar ? (
                        <img src={insight.author_avatar} alt="avatar" className="w-8 h-8 rounded-full border border-zinc-700" />
                    ) : (
                        <div className="w-8 h-8 bg-zinc-800 rounded-full flex items-center justify-center"><User size={14} /></div>
                    )}
                    <div>
                        <p className="text-sm font-bold text-zinc-300">{insight.author_name}</p>
                        <p className="text-[10px] text-zinc-500 uppercase">Shared Publicly</p>
                    </div>
                </div>
                <div className="flex gap-2">
                    {insight.tags?.slice(0, 3).map((t: string) => (
                        <span key={t} className="text-[10px] px-2 py-1 bg-zinc-800 rounded text-cyan-400 font-mono">#{t}</span>
                    ))}
                </div>
            </div>

            {/* Content */}
            <h3 className="text-xl font-bold mb-2 text-white">{insight.title}</h3>
            <p className="text-zinc-400 text-sm leading-relaxed mb-4 whitespace-pre-wrap">
                {insight.content.length > 300 ? insight.content.substring(0, 300) + "..." : insight.content}
            </p>

            {/* ACTION BAR (Buttons) */}
            <div className="pt-4 border-t border-zinc-800/50 flex justify-between items-center">
                <div className="flex gap-4">
                    {/* RESONATE (Like) */}
                    <button
                        onClick={handleLike}
                        className={`flex items-center gap-1.5 text-xs font-bold transition-colors ${isLiked ? 'text-yellow-400' : 'text-zinc-500 hover:text-yellow-400'}`}
                    >
                        <Zap size={16} className={isLiked ? 'fill-yellow-400' : ''} /> {likes} <span className="hidden sm:inline">Resonates</span>
                    </button>

                    {/* COMMENTS */}
                    <button
                        onClick={toggleComments}
                        className="flex items-center gap-1.5 text-xs font-bold text-zinc-500 hover:text-cyan-400 transition-colors"
                    >
                        <MessageSquare size={16} /> {commentCount} <span className="hidden sm:inline">Discuss</span>
                    </button>

                    {/* FORKS STATS */}
                    <span className="flex items-center gap-1.5 text-xs font-bold text-zinc-500 cursor-default">
                        <GitFork size={16} /> {insight.forks_count || 0}
                    </span>
                </div>

                {/* FORK BUTTON */}
                {insight.user_id !== currentUserId && (
                    <button
                        onClick={handleFork}
                        disabled={isForking}
                        className="flex items-center gap-2 px-4 py-2 bg-cyan-900/20 text-cyan-400 hover:bg-cyan-500 hover:text-white rounded-lg text-xs font-bold transition-all disabled:opacity-50"
                    >
                        <GitFork size={14} /> {isForking ? 'Stealing...' : 'Fork'}
                    </button>
                )}
            </div>

            {/* COMMENT SECTION (Collapsible) */}
            <AnimatePresence>
                {showComments && (
                    <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        className="overflow-hidden"
                    >
                        <div className="mt-4 pt-4 border-t border-zinc-800/30 space-y-3">
                            {/* List Comments */}
                            <div className="max-h-40 overflow-y-auto space-y-3 pr-2 scrollbar-thin scrollbar-thumb-zinc-700">
                                {comments.length === 0 ? (
                                    <p className="text-xs text-zinc-600 italic">Belum ada diskusi. Mulai duluan!</p>
                                ) : (
                                    comments.map((c, i) => (
                                        <div key={i} className="bg-zinc-800/30 p-3 rounded-xl text-xs">
                                            <div className="flex justify-between mb-1">
                                                <span className="font-bold text-cyan-500">{c.author_name}</span>
                                                <span className="text-zinc-600 text-[10px]">{new Date(c.created_at).toLocaleTimeString()}</span>
                                            </div>
                                            <p className="text-zinc-300">{c.content}</p>
                                        </div>
                                    ))
                                )}
                            </div>

                            {/* Input Comment */}
                            <div className="flex gap-2">
                                <input
                                    value={newComment}
                                    onChange={e => setNewComment(e.target.value)}
                                    placeholder="Tulis pendapatmu..."
                                    className="flex-1 bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-2 text-xs text-white focus:border-cyan-500 outline-none"
                                    onKeyDown={e => e.key === 'Enter' && handleSendComment()}
                                />
                                <button
                                    onClick={handleSendComment}
                                    className="p-2 bg-cyan-600 text-white rounded-lg hover:bg-cyan-500"
                                >
                                    <Send size={14} />
                                </button>
                            </div>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>

        </motion.div>
    );
}