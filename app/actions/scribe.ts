"use server"
import { GoogleGenerativeAI } from "@google/generative-ai";
import { payGems } from "./economy";
// --- IMPORT PROTEKSI ---
import { auth } from '@clerk/nextjs/server';
import { ratelimit } from '../lib/ratelimit';

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY!);

export async function restructureNote(rawText: string) {
    // 1. AUTH CHECK
    const { userId } = await auth();
    if (!userId) return { success: false, message: "Unauthorized" };

    // 2. PROTEKSI RATE LIMIT (Anti Spam)
    // Scribe biasanya dipanggil setelah recording selesai. Kita limit biar aman.
    const { success } = await ratelimit.limit(`scribe_${userId}`);
    if (!success) {
        return { success: false, message: "Sabar! Tunggu sebentar sebelum merapikan catatan lagi." };
    }

    // 3. VALIDASI INPUT (Sebelum Bayar)
    // Jangan potong saldo kalau user cuma kirim "tes" atau string kosong
    if (!rawText || rawText.trim().length < 5) {
        return { success: false, message: "Teks terlalu pendek. Bicara lebih banyak lagi!" };
    }

    // 4. PROTEKSI GEM (Bayar)
    const isPaid = await payGems(5);
    if (!isPaid) return { success: false, message: "Gem kurang! scribe tidak bisa dibuat (Butuh 5 Gems)" };

    // --- LOGIKA AI ASLI ---
    const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });

    const prompt = `
    Kamu adalah Editor Profesional. 
    Tugasmu adalah merapikan transkrip suara user yang berantakan menjadi catatan belajar yang rapi, padat, dan terstruktur.

    Input (Transkrip Kasar): "${rawText}"

    Instruksi:
    1. Perbaiki typo dan tata bahasa.
    2. Jika teks panjang, pecah jadi bullet points.
    3. Hapus kata-kata filler (kayak "anu", "hmm", "apa ya").
    4. Pertahankan inti informasinya.
    5. JANGAN tambah opini AI, hanya rapikan.

    Output: Teks yang sudah rapi saja.
  `;

    try {
        const result = await model.generateContent(prompt);
        return { success: true, text: result.response.text() };
    } catch (error) {
        console.error(error);
        return { success: false, message: "Gagal merapikan teks (AI Error)." };
    }
}