"use client"
import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, CheckCircle, XCircle, ArrowRight, BrainCircuit, RefreshCw } from 'lucide-react';

export default function QuizModal({ isOpen, onClose, questions }: { isOpen: boolean, onClose: () => void, questions: any[] }) {
    const [currentIndex, setCurrentIndex] = useState(0);
    const [selectedOption, setSelectedOption] = useState<number | null>(null);
    const [isAnswered, setIsAnswered] = useState(false);
    const [score, setScore] = useState(0);
    const [showResult, setShowResult] = useState(false);

    if (!isOpen) return null;

    const currentQ = questions[currentIndex];

    const handleAnswer = (index: number) => {
        if (isAnswered) return;
        setSelectedOption(index);
        setIsAnswered(true);

        if (index === currentQ.correctIndex) {
            setScore(score + 1);
        }
    };

    const nextQuestion = () => {
        if (currentIndex < questions.length - 1) {
            setCurrentIndex(currentIndex + 1);
            setSelectedOption(null);
            setIsAnswered(false);
        } else {
            setShowResult(true);
        }
    };

    const resetQuiz = () => {
        onClose();
        // Reset state delay dikit biar pas dibuka lagi udah bersih
        setTimeout(() => {
            setCurrentIndex(0);
            setScore(0);
            setShowResult(false);
            setIsAnswered(false);
            setSelectedOption(null);
        }, 300);
    };

    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
            <motion.div
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                className="bg-white dark:bg-zinc-900 w-full max-w-xl rounded-3xl overflow-hidden shadow-2xl border border-zinc-200 dark:border-zinc-800"
            >

                {/* HEADER */}
                <div className="p-6 border-b border-zinc-100 dark:border-zinc-800 flex justify-between items-center bg-zinc-50 dark:bg-zinc-900/50">
                    <div className="flex items-center gap-2">
                        <BrainCircuit className="text-purple-600" />
                        <h2 className="font-black text-xl">Daily Workout</h2>
                    </div>
                    {!showResult && (
                        <span className="text-sm font-bold text-zinc-400">
                            Soal {currentIndex + 1} / {questions.length}
                        </span>
                    )}
                </div>

                {/* CONTENT */}
                <div className="p-8">
                    {!showResult ? (
                        <AnimatePresence mode='wait'>
                            <motion.div
                                key={currentIndex}
                                initial={{ x: 20, opacity: 0 }}
                                animate={{ x: 0, opacity: 1 }}
                                exit={{ x: -20, opacity: 0 }}
                                transition={{ duration: 0.2 }}
                            >
                                <h3 className="text-xl font-bold mb-6 leading-relaxed">
                                    {currentQ.question}
                                </h3>

                                <div className="space-y-3">
                                    {currentQ.options.map((opt: string, idx: number) => {
                                        let btnClass = "border-zinc-200 dark:border-zinc-700 hover:bg-zinc-100 dark:hover:bg-zinc-800";

                                        // Logic Warna Jawaban
                                        if (isAnswered) {
                                            if (idx === currentQ.correctIndex) {
                                                btnClass = "bg-green-100 border-green-500 text-green-800 dark:bg-green-900/30 dark:text-green-400"; // Jawaban Benar
                                            } else if (idx === selectedOption) {
                                                btnClass = "bg-red-100 border-red-500 text-red-800 dark:bg-red-900/30 dark:text-red-400"; // Jawaban Salah User
                                            } else {
                                                btnClass = "opacity-50 border-transparent"; // Sisanya
                                            }
                                        }

                                        return (
                                            <button
                                                key={idx}
                                                onClick={() => handleAnswer(idx)}
                                                disabled={isAnswered}
                                                className={`w-full text-left p-4 rounded-xl border-2 font-medium transition-all flex justify-between items-center ${btnClass}`}
                                            >
                                                <span>{opt}</span>
                                                {isAnswered && idx === currentQ.correctIndex && <CheckCircle size={18} />}
                                                {isAnswered && idx === selectedOption && idx !== currentQ.correctIndex && <XCircle size={18} />}
                                            </button>
                                        );
                                    })}
                                </div>

                                {/* EXPLANATION PANEL */}
                                {isAnswered && (
                                    <motion.div
                                        initial={{ opacity: 0, y: 10 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        className="mt-6 p-4 bg-blue-50 dark:bg-blue-900/20 text-blue-800 dark:text-blue-300 rounded-xl text-sm"
                                    >
                                        <p className="font-bold mb-1">Penjelasan:</p>
                                        {currentQ.explanation}
                                    </motion.div>
                                )}
                            </motion.div>
                        </AnimatePresence>
                    ) : (
                        // RESULT SCREEN
                        <div className="text-center py-8">
                            <div className="w-24 h-24 bg-zinc-100 dark:bg-zinc-800 rounded-full flex items-center justify-center mx-auto mb-6 text-4xl">
                                {score === questions.length ? '🏆' : score > 0 ? '👍' : '📚'}
                            </div>
                            <h3 className="text-2xl font-black mb-2">Sesi Selesai!</h3>
                            <p className="text-zinc-500 mb-8">
                                Kamu menjawab benar <strong className="text-zinc-900 dark:text-white">{score}</strong> dari {questions.length} soal.
                            </p>
                            <button
                                onClick={resetQuiz}
                                className="w-full py-4 bg-purple-600 hover:bg-purple-700 text-white font-bold rounded-xl transition-colors flex items-center justify-center gap-2"
                            >
                                <RefreshCw size={18} /> Selesai & Tutup
                            </button>
                        </div>
                    )}
                </div>

                {/* FOOTER ACTIONS */}
                {!showResult && (
                    <div className="p-4 border-t border-zinc-100 dark:border-zinc-800 flex justify-end">
                        {isAnswered && (
                            <button
                                onClick={nextQuestion}
                                className="bg-zinc-900 dark:bg-white text-white dark:text-black px-6 py-2 rounded-xl font-bold flex items-center gap-2 hover:opacity-90 transition-opacity"
                            >
                                {currentIndex === questions.length - 1 ? 'Lihat Hasil' : 'Lanjut'} <ArrowRight size={16} />
                            </button>
                        )}
                    </div>
                )}

            </motion.div>
        </div>
    );
}