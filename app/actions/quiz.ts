"use server"
import { supabase } from '../lib/supabase';
import { auth } from '@clerk/nextjs/server';
import { GoogleGenerativeAI } from "@google/generative-ai";
import { payGems } from './economy';
// --- IMPORT PROTEKSI ---
import { ratelimit } from '../lib/ratelimit';

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY!);

export async function generateDailyQuiz() {
  const { userId } = await auth();
  if (!userId) return { success: false, message: "Unauthorized" };

  // 1. PROTEKSI RATE LIMIT (Anti Spam)
  // Mencegah user klik tombol generate berkali-kali dalam waktu singkat
  const { success } = await ratelimit.limit(`gen_quiz_${userId}`);
  if (!success) {
    return { success: false, message: "Sabar! Jangan spam tombol generate." };
  }

  // 2. Ambil Data DULUAN (Sebelum Bayar)
  // Biar adil: Kalau insight kurang, jangan ditarik bayaran.
  console.log("🔍 [QUIZ] Mencari insight untuk User ID:", userId);

  // (Di real app production, pakai RPC 'random_row' lebih efisien, tapi ini cukup buat MVP)
  const { data: insights, error } = await supabase
    .from('insights')
    .select('id, title, content')
    .eq('user_id', userId)
    .limit(20); // Ambil pool 20 terakhir/random

  // --- DEBUG LOGGING ---
  if (error) {
    console.error("❌ [QUIZ] Error Supabase:", error.message);
  }
  console.log("✅ [QUIZ] Jumlah Insight ditemukan:", insights?.length || 0);

  // VALIDASI DATA
  if (!insights || insights.length < 3) {
    return { success: false, message: "Catatanmu terlalu sedikit. Tulis minimal 3 insight dulu!" };
  }

  // 3. PROTEKSI GEM (Bayar)
  // Data sudah valid > 3, sekarang baru kita charge
  const isPaid = await payGems(5);
  if (!isPaid) return { success: false, message: "Gem kurang! quiz tidak bisa dibuat (Butuh 5 Gems)" };

  // --- LOGIKA AI ASLI ---

  // Acak array manual (Shuffle)
  const shuffled = insights.sort(() => 0.5 - Math.random()).slice(0, 3);

  // 4. Minta Gemini bikin soal dari 3 insight terpilih
  const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });

  const context = shuffled.map((ins, idx) => `
    Topik ${idx + 1}: "${ins.title}"
    Isi: "${ins.content}"
  `).join('\n\n');

  const prompt = `
    Bertindaklah sebagai Dosen Penguji.
    Berdasarkan catatan user di bawah ini, buatlah 3 soal Pilihan Ganda (Satu soal per Topik).
    
    Catatan User:
    ${context}

    Format Output JSON Array MURNI (Tanpa markdown):
    [
      {
        "question": "Pertanyaan yang menguji pemahaman...",
        "options": ["Pilihan A", "Pilihan B", "Pilihan C", "Pilihan D"],
        "correctIndex": 0,
        "explanation": "Penjelasan kenapa jawaban itu benar berdasarkan catatan user."
      }
    ]
  `;

  try {
    const result = await model.generateContent(prompt);
    const text = result.response.text().replace(/```json/g, '').replace(/```/g, '').trim();
    const quiz = JSON.parse(text);

    return { success: true, quiz };
  } catch (error) {
    console.error(error);
    return { success: false, message: "AI gagal membuat soal." };
  }
}