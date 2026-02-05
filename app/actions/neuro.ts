"use server"
import { supabase } from '../lib/supabase';
import { auth } from '@clerk/nextjs/server';
import { GoogleGenerativeAI } from "@google/generative-ai";
import { revalidatePath } from 'next/cache';
import { payGems } from './economy'; // Import Bank
// --- IMPORT PROTEKSI ---
import { ratelimit } from '../lib/ratelimit';

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY!);

export async function analyzeNeuroProfile() {
    const { userId } = await auth();
    if (!userId) return { success: false, message: "Unauthorized" };

    // 1. PROTEKSI RATE LIMIT (Anti Spam)
    // Neuro Scan ini berat, kita batasi biar gak di-abuse
    const { success } = await ratelimit.limit(`neuro_analyze_${userId}`);
    if (!success) {
        return { success: false, message: "Sabar! Otak butuh pendinginan (Rate Limit hit)." };
    }

    // 2. Tarik Data Mentah User (Jejak Digital)
    // Kita tarik DULUAN sebelum bayar, biar user gak rugi kalau datanya kosong
    const [insights, cards] = await Promise.all([
        supabase.from('insights').select('title, content').eq('user_id', userId).limit(15).order('created_at', { ascending: false }),
        supabase.from('flashcards').select('front, back').eq('deck_id', userId).limit(15)
    ]);

    const rawText = insights.data?.map(i => `Title: ${i.title}\nContent: ${i.content}`).join('\n\n') || "";

    // Validasi Data Minim
    if (rawText.length < 200) {
        return { success: false, message: "Data belum cukup. Tulis minimal 3-5 Insight yang detail agar AI bisa membaca pola otakmu." };
    }

    // 3. PROTEKSI GEM (Bayar)
    // Data sudah oke, sekarang baru kita charge
    const isPaid = await payGems(5); // Bayar 5 Gem
    if (!isPaid) {
        return {
            success: false,
            message: "Gem habis! Tunggu besok untuk refill otomatis (50 Gem/hari)."
        };
    }

    // 4. Prompt Psikologi Kognitif (LOGIKA ASLI)
    const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });

    const prompt = `
    Bertindaklah sebagai Ahli Psikolinguistik dan Psikologi Kognitif.
    Tugasmu adalah menganalisa "Dominasi Hemisfer Otak" (Kiri vs Kanan) dari penulis berdasarkan gaya tulisan mereka di bawah ini.

    DATA TULISAN USER:
    ${rawText.substring(0, 3000)}

    PEDOMAN ANALISIS (BERDASARKAN JURNAL):
    - OTAK KIRI (Logis/Analitis): 
      Ciri: Banyak struktur (bullet points), istilah teknis presisi, logika sekuensial (step-by-step), fokus pada 'Part' (bagian kecil), sintaks koding, kalimat objektif.
    - OTAK KANAN (Kreatif/Holistik): 
      Ciri: Banyak metafora/analogi, narasi mengalir (storytelling), fokus pada 'Whole' (gambaran besar), visi visual, kalimat deskriptif/subjektif, ide abstrak.

    OUTPUT JSON:
    {
      "left_score": (integer 0-100),
      "right_score": (integer 0-100), // Total harus 100
      "dominance": "Left-Brained" | "Right-Brained" | "Balanced",
      "analysis": "Penjelasan ilmiah singkat (max 2 kalimat) kenapa kamu menilai demikian berdasarkan teks user.",
      "recommendation": "Saran strategi belajar spesifik berdasarkan dominasi ini."
    }
  `;

    try {
        const result = await model.generateContent(prompt);
        const text = result.response.text().replace(/```json/g, '').replace(/```/g, '').trim();
        const data = JSON.parse(text);

        // 5. Simpan Hasil ke Database
        const { error } = await supabase
            .from('neuro_profiles')
            .upsert({
                user_id: userId,
                dominance: data.dominance,
                left_score: data.left_score,
                right_score: data.right_score,
                created_at: new Date().toISOString()
            }, { onConflict: 'user_id' });

        if (error) throw error;

        revalidatePath('/neuro');
        return { success: true, data }; // Return data buat UI update langsung
    } catch (e: any) {
        console.error(e);
        return { success: false, message: "Gagal menganalisa. Coba lagi." };
    }
}

// Get Profile Biasa
export async function getNeuroProfile() {
    const { userId } = await auth();
    if (!userId) return null;

    // Gak perlu rate limit disini karena cuma fetch DB (ringan)
    const { data } = await supabase.from('neuro_profiles').select('*').eq('user_id', userId).single();
    return data;
}