import { SignUp } from "@clerk/nextjs";
import { Brain, CheckCircle, Sparkles } from "lucide-react";
import Link from "next/link";

export default function SignUpPage() {
    return (
        <div className="min-h-screen bg-black grid lg:grid-cols-2">

            {/* --- BAGIAN KIRI (VISUAL & TESTIMONI) --- */}
            <div className="hidden lg:flex flex-col justify-between p-12 bg-zinc-900 relative overflow-hidden">
                {/* Background Effects */}
                <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-20" />
                <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-indigo-600/30 rounded-full blur-[120px]" />
                <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-cyan-600/20 rounded-full blur-[120px]" />

                {/* Logo */}
                <div className="relative z-10 flex items-center gap-2 font-black text-2xl tracking-tighter text-white">
                    <div className="w-10 h-10 bg-gradient-to-tr from-cyan-400 to-indigo-500 rounded-xl flex items-center justify-center shadow-lg shadow-cyan-500/20">
                        <Brain size={20} className="text-white" />
                    </div>
                    <span>Evolve<span className="text-cyan-400">.OS</span></span>
                </div>

                {/* Quote / Value Props */}
                <div className="relative z-10 space-y-6 max-w-lg">
                    <h2 className="text-4xl font-black text-white leading-tight">
                        Bangun <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-indigo-500">Second Brain</span> Kamu Sekarang.
                    </h2>
                    <p className="text-zinc-400 text-lg">
                        Bergabung dengan para pembelajar yang menolak cara belajar biasa.
                    </p>
                    <div className="space-y-3">
                        <div className="flex items-center gap-3 text-zinc-300">
                            <CheckCircle className="text-green-500" size={20} />
                            <span>Akses ke <b>Digital Daruma</b></span>
                        </div>
                        <div className="flex items-center gap-3 text-zinc-300">
                            <CheckCircle className="text-green-500" size={20} />
                            <span><b>50 Neural Gems</b> Gratis/Hari</span>
                        </div>
                        <div className="flex items-center gap-3 text-zinc-300">
                            <CheckCircle className="text-green-500" size={20} />
                            <span>Komunitas <b>The Hive</b></span>
                        </div>
                    </div>
                </div>

                {/* Footer Kecil */}
                <div className="relative z-10 text-zinc-500 text-sm font-mono">
                    © Evolve.OS Inc. System Status: <span className="text-green-500">ONLINE</span>
                </div>
            </div>

            {/* --- BAGIAN KANAN (FORM CLERK) --- */}
            <div className="flex flex-col items-center justify-center p-8 bg-black relative">
                {/* Mobile Background Effect */}
                <div className="absolute inset-0 bg-indigo-900/10 lg:hidden pointer-events-none" />

                <div className="w-full max-w-md relative z-10">
                    <div className="text-center mb-8 lg:hidden">
                        <Brain size={48} className="text-cyan-500 mx-auto mb-4" />
                        <h1 className="text-2xl font-bold text-white">Create Account</h1>
                    </div>

                    <SignUp
                        appearance={{
                            elements: {
                                rootBox: "w-full",
                                card: "bg-zinc-900 border border-zinc-800 shadow-2xl rounded-2xl w-full",
                                headerTitle: "text-white font-bold text-2xl",
                                headerSubtitle: "text-zinc-400",
                                socialButtonsBlockButton: "bg-zinc-800 border-zinc-700 text-white hover:bg-zinc-700",
                                dividerLine: "bg-zinc-700",
                                dividerText: "text-zinc-500",
                                formFieldLabel: "text-zinc-300",
                                formFieldInput: "bg-black border-zinc-700 text-white focus:border-cyan-500 transition-colors",
                                footerActionText: "text-zinc-400",
                                footerActionLink: "text-cyan-400 hover:text-cyan-300 font-bold",
                                formButtonPrimary: "bg-gradient-to-r from-cyan-600 to-indigo-600 hover:from-cyan-500 hover:to-indigo-500 text-white font-bold py-3 shadow-lg shadow-cyan-900/20",
                            }
                        }}
                    />
                </div>
            </div>

        </div>
    );
}