"use server"
import { GoogleGenerativeAI } from "@google/generative-ai";
import { supabase } from "../lib/supabase";
import { addXp } from './projects';
// --- IMPORT PROTEKSI ---
import { auth } from '@clerk/nextjs/server';
import { ratelimit } from '../lib/ratelimit'; // Pastikan path sesuai
import { payGems } from './economy'; // Sistem bayar

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY!);

export async function deepDiveChat(insightContext: string, history: any[], userMessage: string) {
    const { userId } = await auth();
    if (!userId) return { success: false, message: "Unauthorized" };

    // 1. PROTEKSI RATE LIMIT (Anti Spam Chat)
    // Chat biasanya cepat, kita limit agak longgar dikit tapi tetap aman
    const { success } = await ratelimit.limit(`debate_chat_${userId}`);
    if (!success) {
        return { success: false, message: "Otak butuh istirahat. Tunggu sebentar (Rate Limit)." };
    }

    // 2. PROTEKSI GEM (Micro-transaction)
    // Kita charge 1 Gem per balon chat biar user gak spamming "halo halo" doang
    const isPaid = await payGems(1);
    if (!isPaid) {
        return { success: false, message: "Energi (Gems) habis! Kembali besok atau istirahat dulu." };
    }

    // --- KODE ASLI DIMULAI ---
    const model = genAI.getGenerativeModel({ model: "gemini-2.0-flash" }); // Update ke flash terbaru biar cepet

    // Format history untuk Gemini
    // history isinya: [{ role: 'user' | 'model', parts: string }]

    const chat = model.startChat({
        history: [
            {
                role: "user",
                parts: [{
                    text: `
          Bertindaklah sebagai Profesor/Mentor yang kritis menggunakan Metode Socrates.
          Konteks Insight User: "${insightContext}"
          
          Tugasmu:
          1. Jangan pernah memberi jawaban langsung.
          2. Ajukan pertanyaan tajam yang menguji asumsi user.
          3. Berikan skenario "What If" yang mungkin mematahkan logika user.
          4. Tujuannya adalah memperdalam pemahaman user.
          5. Gunakan bahasa Indonesia yang santai tapi tajam.
        `}]
            },
            {
                role: "model",
                parts: [{ text: "Siap. Mari kita uji seberapa dalam pemahamanmu. Silakan mulai." }]
            },
            ...history.map(msg => ({
                role: msg.role === 'ai' ? 'model' : 'user',
                parts: [{ text: msg.content }]
            }))
        ],
    });

    try {
        const result = await chat.sendMessage(userMessage);
        const response = result.response.text();
        return { success: true, response };
    } catch (error) {
        return { success: false, message: "AI sedang lelah berdebat." };
    }
}

export async function analyzeDebate(insightId: string, originalContent: string, chatHistory: any[]) {
    const { userId } = await auth();
    if (!userId) return { success: false, message: "Unauthorized" };

    // 1. PROTEKSI RATE LIMIT
    const { success } = await ratelimit.limit(`debate_analyze_${userId}`);
    if (!success) {
        return { success: false, message: "Terlalu cepat meminta analisa!" };
    }

    // 2. PROTEKSI GEM (High Cost)
    // Analisa itu berat, kita charge 5 Gems
    const isPaid = await payGems(5);
    if (!isPaid) {
        return { success: false, message: "Gem tidak cukup untuk melakukan Analisa Akhir (Butuh 5 Gems)." };
    }

    // --- KODE ASLI DIMULAI ---
    const model = genAI.getGenerativeModel({ model: "gemini-2.0-flash" });

    // Format chat history jadi teks
    const transcript = chatHistory.map(m => `${m.role.toUpperCase()}: ${m.content}`).join('\n');

    const prompt = `
    Bertindaklah sebagai Penilai Akademik.
    Analisa transkrip debat Socratic ini antara User dan Mentor AI mengenai insight: "${originalContent}".

    Transkrip:
    ${transcript}

    Tugas:
    1. Beri Skor Pemahaman (0-100) berdasarkan seberapa baik User mempertahankan/memperbaiki logikanya.
    2. Buat "Evolved Insight": Tulis ulang insight original user, tapi gabungkan dengan poin-poin kritis yang ditemukan selama debat. Jadikan lebih detail dan mendalam.
    3. Berikan 1 kalimat feedback singkat.

    Output JSON murni:
    {
      "score": 85,
      "feedback": "Kamu paham konsep dasarnya, tapi masih lemah di edge-cases.",
      "evolvedContent": "Versi baru insight yang lebih panjang dan detail..."
    }
  `;

    try {
        const result = await model.generateContent(prompt);
        const text = result.response.text().replace(/```json/g, '').replace(/```/g, '').trim();
        const analysis = JSON.parse(text);

        // Update Score di Database
        await supabase
            .from('insights')
            .update({ depth_score: analysis.score })
            .eq('id', insightId);

        // Beri XP besar kalau skor bagus (Reward intelektual)
        // XP = setengah dari skor debat
        const xpReward = Math.floor(analysis.score / 2);

        // (Opsional) Tambahkan logic addXP ke user profile disini jika perlu
        // await addXp(userId, xpReward); 

        return { success: true, analysis, xpReward };
    } catch (error) {
        return { success: false, message: "Gagal menganalisa debat." };
    }
}