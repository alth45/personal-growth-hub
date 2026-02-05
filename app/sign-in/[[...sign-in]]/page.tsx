import { SignIn } from "@clerk/nextjs";
import { Brain, Zap } from "lucide-react";
import Link from "next/link";

export default function SignInPage() {
    return (
        <div className="min-h-screen bg-black grid lg:grid-cols-2">

            {/* --- BAGIAN KIRI (VISUAL) --- */}
            <div className="hidden lg:flex flex-col justify-between p-12 bg-zinc-950 relative overflow-hidden">
                {/* Background Effects */}
                <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-20" />
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-purple-900/20 rounded-full blur-[120px]" />

                {/* Logo */}
                <Link href="/" className="relative z-10 flex items-center gap-2 font-black text-2xl tracking-tighter text-white">
                    <div className="w-10 h-10 bg-zinc-800 rounded-xl flex items-center justify-center border border-zinc-700">
                        <Brain size={20} className="text-white" />
                    </div>
                    <span>Evolve<span className="text-purple-500">.OS</span></span>
                </Link>

                {/* Quote */}
                <div className="relative z-10 max-w-lg">
                    <div className="w-12 h-12 bg-purple-500/20 rounded-full flex items-center justify-center mb-6 text-purple-400">
                        <Zap size={24} />
                    </div>
                    <h2 className="text-4xl font-black text-white leading-tight mb-4">
                        Siap Melanjutkan <br /> Evolusi?
                    </h2>
                    <p className="text-zinc-400 text-lg italic border-l-4 border-purple-500 pl-4">
                        "Konsistensi adalah kunci. Jangan biarkan Daruma-mu menunggu terlalu lama."
                    </p>
                </div>

                {/* Footer */}
                <div className="relative z-10 text-zinc-600 text-xs">
                    Secure Connection. Evolve.OS v1.0
                </div>
            </div>

            {/* --- BAGIAN KANAN (FORM) --- */}
            <div className="flex flex-col items-center justify-center p-8 bg-black relative">
                <div className="w-full max-w-md relative z-10">
                    <div className="text-center mb-8 lg:hidden">
                        <h1 className="text-2xl font-bold text-white">Welcome Back</h1>
                    </div>

                    <SignIn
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
                                formFieldInput: "bg-black border-zinc-700 text-white focus:border-purple-500 transition-colors",
                                footerActionText: "text-zinc-400",
                                footerActionLink: "text-purple-400 hover:text-purple-300 font-bold",
                                formButtonPrimary: "bg-purple-600 hover:bg-purple-500 text-white font-bold py-3",
                            }
                        }}
                    />
                </div>
            </div>

        </div>
    );
}