"use server"
import { supabase } from '../lib/supabase';
import { auth } from '@clerk/nextjs/server';
import { revalidatePath } from 'next/cache';
import { GoogleGenerativeAI } from "@google/generative-ai";
import { payGems } from './economy';
// 1. IMPORT PROTEKSI
import { ratelimit } from '../lib/ratelimit';

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY!);

// 1. BUAT DARUMA BARU
export async function createDaruma(title: string, targetXp: number, color: string) {
    const { userId } = await auth();
    if (!userId) return { success: false };

    // --- PROTEKSI SPAM ---
    // Mencegah user bikin banyak Daruma dalam waktu singkat
    const { success } = await ratelimit.limit(`create_daruma_${userId}`);
    if (!success) {
        return { success: false, message: "Terlalu cepat! Tunggu sebentar sebelum membuat Sumpah baru." };
    }
    // ---------------------

    // Cek apakah user sudah punya Daruma aktif? (Jepang mengajarkan fokus satu hal)
    const { data: active } = await supabase
        .from('daruma_goals')
        .select('id')
        .eq('user_id', userId)
        .eq('status', 'ACTIVE')
        .single();

    if (active) {
        return { success: false, message: "Selesaikan satu Daruma dulu sebelum sumpah baru! (Fokus)" };
    }

    const { error } = await supabase.from('daruma_goals').insert({
        user_id: userId,
        title,
        target_xp: targetXp,
        theme_color: color,
        is_left_eye_painted: true
    });

    if (error) return { success: false, message: error.message };
    revalidatePath('/daruma');
    return { success: true };
}

// 2. AMBIL DARUMA AKTIF
export async function getActiveDaruma() {
    const { userId } = await auth();
    if (!userId) return null;

    const { data } = await supabase
        .from('daruma_goals')
        .select('*')
        .eq('user_id', userId)
        .eq('status', 'ACTIVE')
        .single();

    return data;
}

// FUNGSI BARU: OFFERING INSIGHT (KERJA KERAS)
export async function offerInsightToDaruma(darumaId: string, insightId: string) {
    const { userId } = await auth();
    if (!userId) return { success: false, message: "Unauthorized" };

    // --- PROTEKSI SPAM & AI ---
    // Penting: Mencegah spam call ke Gemini AI yang mahal
    const { success } = await ratelimit.limit(`offer_daruma_${userId}`);
    if (!success) {
        return { success: false, message: "Sabar Sensei! Tunggu 1 menit sebelum melakukan offering lagi." };
    }
    // --------------------------

    // --- CEK DUIT DULU ---
    // Karena Daruma fitur premium, misal kita charge tetap 5 Gem buat penilaian Sensei
    const isPaid = await payGems(5);
    if (!isPaid) return { success: false, message: "Gem kurang! Sensei tidak mau menilai gratisan." };
    // --------------------

    // 1. Ambil Data Insight yang mau dikorbankan
    const { data: newInsight } = await supabase
        .from('insights')
        .select('title, content, used_for_daruma_id')
        .eq('id', insightId)
        .single();

    if (!newInsight) return { success: false, message: "Insight tidak ditemukan." };
    if (newInsight.used_for_daruma_id) return { success: false, message: "Insight ini sudah pernah dikorbankan!" };

    // 2. Ambil Data Insight yang SUDAH PERNAH dikorbankan ke Daruma ini (History)
    const { data: oldInsights } = await supabase
        .from('insights')
        .select('title, content')
        .eq('used_for_daruma_id', darumaId)
        .limit(10); // Ambil 10 terakhir sebagai pembanding

    // KASUS 1: Belum ada history (Ini insight pertama) -> Lolos Otomatis
    if (!oldInsights || oldInsights.length === 0) {
        return await processXpUpdate(darumaId, insightId, 200); // 200 XP buat first blood
    }

    // KASUS 2: Ada history -> BANDINGKAN DENGAN AI
    const historyText = oldInsights.map(i => `- ${i.title}: ${i.content.substring(0, 100)}...`).join('\n');
    const newText = `Title: ${newInsight.title}\nContent: ${newInsight.content}`;

    const model = genAI.getGenerativeModel({ model: "gemini-pro" });
    const prompt = `
        Bertindaklah sebagai "Strict Zen Master" yang menilai orisinalitas ide.
        
        User ingin menaikkan level dengan Insight Baru ini:
        ${newText}

        Tapi, User sebelumnya sudah mengajukan topik-topik ini:
        ${historyText}

        TUGASMU:
        Apakah "Insight Baru" ini membahas topik/domain yang SIGNIFIKAN BERBEDA dari daftar sebelumnya?
        
        ATURAN KERAS:
        - Jika ini hanya "Part 2", "Lanjutan", atau "Penjelasan lebih dalam" dari topik sebelumnya -> TOLAK (Novelty: Low).
        - Jika ini membahas konsep, teknologi, atau sudut pandang yang benar-benar baru -> TERIMA (Novelty: High).
        
        OUTPUT JSON:
        {
            "approved": boolean,
            "reason": "Alasan singkat galak kenapa diterima/ditolak dalam bahasa Indonesia."
        }
    `;

    try {
        const result = await model.generateContent(prompt);
        const text = result.response.text().replace(/```json/g, '').replace(/```/g, '').trim();
        const verdict = JSON.parse(text);

        if (!verdict.approved) {
            return { success: false, message: `Sensei Menolak: ${verdict.reason}` };
        }

        // Kalau Lolos -> Update XP
        return await processXpUpdate(darumaId, insightId, 250); // XP Gede karena susah

    } catch (e) {
        console.error(e);
        return { success: false, message: "Sensei sedang meditasi (AI Error)." };
    }
}

// Helper Internal untuk Update DB
async function processXpUpdate(darumaId: string, insightId: string, amount: number) {
    // 1. Tambah XP Daruma
    const { data: daruma } = await supabase.from('daruma_goals').select('current_xp, target_xp').eq('id', darumaId).single();
    if (!daruma) return { success: false };

    const newXp = Math.min(daruma.current_xp + amount, daruma.target_xp);
    await supabase.from('daruma_goals').update({ current_xp: newXp }).eq('id', darumaId);

    // 2. Tandai Insight sebagai "USED" (Hangus)
    await supabase.from('insights').update({ used_for_daruma_id: darumaId }).eq('id', insightId);

    revalidatePath('/daruma');
    return { success: true, message: "Insight Diterima! Daruma semakin kuat." };
}

// Helper untuk ambil list insight yang belum dipakai (buat Dropdown UI)
export async function getAvailableInsights() {
    const { userId } = await auth();
    if (!userId) return [];

    const { data } = await supabase
        .from('insights')
        .select('id, title')
        .eq('user_id', userId)
        .is('used_for_daruma_id', null) // Ambil yang belum pernah dipakai
        .order('created_at', { ascending: false });

    return data || [];
}

// 4. PAINT RIGHT EYE (FINISH)
export async function completeDaruma(id: string) {
    const { userId } = await auth();

    await supabase.from('daruma_goals').update({
        is_right_eye_painted: true,
        status: 'COMPLETED',
        completed_at: new Date().toISOString()
    }).eq('id', id).eq('user_id', userId);

    revalidatePath('/daruma');
    return { success: true };
}

// 5. LIST HALL OF FAME
export async function getDarumaCollection() {
    const { userId } = await auth();
    if (!userId) return [];

    const { data } = await supabase
        .from('daruma_goals')
        .select('*')
        .eq('user_id', userId)
        .eq('status', 'COMPLETED')
        .order('completed_at', { ascending: false });

    return data || [];
}