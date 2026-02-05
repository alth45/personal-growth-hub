"use server"
import { supabase } from '../lib/supabase';
import { auth } from '@clerk/nextjs/server';
import { GoogleGenerativeAI } from "@google/generative-ai";
import { revalidatePath } from 'next/cache';
import { payGems } from './economy';
// --- IMPORT PROTEKSI ---
import { ratelimit } from '../lib/ratelimit';

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY!);

// KITA HANYA UPDATE FUNGSI INI:
export async function generateWeeklyRetro() {
    const { userId } = await auth();
    if (!userId) return { success: false, message: "Unauthorized" };

    // 1. PROTEKSI RATE LIMIT (Anti Spam)
    // Weekly retro harusnya jarang, kita limit biar gak di-abuse bot
    const { success } = await ratelimit.limit(`gen_retro_${userId}`);
    if (!success) {
        return { success: false, message: "Sabar! Jangan spam tombol generate." };
    }

    // 2. BAYAR GEM
    const isPaid = await payGems(5);
    if (!isPaid) return { success: false, message: "Gem habis! (Butuh 5 Gems)" };
    // ----------------

    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
    const dateStr = sevenDaysAgo.toISOString().split('T')[0];

    // 3. Tarik Data AKTIVITAS MINGGU INI (Current)
    const [insights, habits, skills] = await Promise.all([
        supabase.from('insights').select('title, tags').eq('user_id', userId).gte('created_at', dateStr),
        supabase.from('habits').select('title, habit_logs(completed_at)').eq('user_id', userId),
        supabase.from('skills').select('name, level, xp').eq('user_id', userId)
    ]);

    // 4. Tarik Data RAPORT TERAKHIR (Previous)
    const { data: lastRetro } = await supabase
        .from('retrospectives')
        .select('score, summary, period_end, created_at')
        .eq('user_id', userId)
        .order('created_at', { ascending: false }) // Ambil yang paling baru
        .limit(1)
        .single();

    // 5. Susun Konteks "Comparison" buat AI
    const currentStats = {
        totalInsights: insights.data?.length || 0,
        topics: insights.data?.map(i => i.title).join(', '),
        habitConsistency: habits.data?.map(h => `${h.title}: ${h.habit_logs?.length || 0}x`).join(', '),
        currentSkills: skills.data?.map(s => `${s.name} (Lvl ${s.level})`).join(', ')
    };

    const previousStats = lastRetro ? {
        exists: true,
        lastScore: lastRetro.score,
        lastSummary: lastRetro.summary,
        date: lastRetro.period_end
    } : {
        exists: false,
        note: "Ini adalah laporan pertama user (Baseline)."
    };

    // 6. Prompt Engineering yang LEBIH KEJAM & KONTEKSTUAL
    // Gunakan 'gemini-2.5-flash' (atau 'gemini-2.0-flash' sesuai ketersediaan)
    const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });

    const prompt = `
    Bertindaklah sebagai Senior Performance Coach yang Objektif, Tegas, dan Berbasis Data.
    
    Tugasmu: Bandingkan performa User minggu ini dengan performa terakhirnya.
    
    DATA MINGGU INI (CURRENT):
    - Insights (Belajar hal baru): ${currentStats.totalInsights} notes. Topik: ${currentStats.topics}
    - Habits (Konsistensi): ${currentStats.habitConsistency}
    - Skills Status: ${currentStats.currentSkills}

    DATA RAPORT TERAKHIR (PREVIOUS - ${previousStats.date || 'N/A'}):
    - Skor Terakhir: ${previousStats.exists ? previousStats.lastScore : 'Belum ada (Nol)'}
    - Catatan Lalu: ${previousStats.exists ? previousStats.lastSummary : '-'}

    ATURAN PENILAIAN (ALGORITMA):
    1. JIKA ini raport pertama: Beri nilai murni berdasarkan aktivitas minggu ini (0-100).
    2. JIKA ada raport sebelumnya:
       - BANDINGKAN volume & kualitas aktivitas minggu ini vs minggu lalu.
       - JIKA PROGRES LEBIH BAGUS: Skor HARUS lebih tinggi dari ${previousStats.lastScore}.
       - JIKA PROGRES MENURUN/STAGNAN: Skor HARUS lebih rendah dari ${previousStats.lastScore}. JANGAN RAGU memberhentikan streak skor tinggi jika user malas.
       - JIKA SAMA SAJA: Skor relatif sama.
    
    3. Output JSON Murni:
    {
      "score": (integer),
      "summary": "Analisis perbandingan tajam. Contoh: 'Performa kamu turun drastis dibanding minggu lalu karena...', atau 'Peningkatan luar biasa dari sisi...'",
      "focus_next_week": ["3 strategi konkret untuk memperbaiki/meningkatkan"]
    }
  `;

    try {
        const result = await model.generateContent(prompt);
        const text = result.response.text().replace(/```json/g, '').replace(/```/g, '').trim();
        const analysis = JSON.parse(text);

        // Return Preview (Belum save ke DB, user save manual nanti)
        return {
            success: true,
            data: {
                period_start: dateStr,
                period_end: new Date().toISOString().split('T')[0],
                summary: analysis.summary,
                score: analysis.score,
                focus_next_week: analysis.focus_next_week
            }
        };
    } catch (e) {
        console.error("AI Error:", e);
        return { success: false, message: "AI sedang lelah." };
    }
}

// 2. SAVE (Baru masuk DB)
export async function saveRetro(retroData: any) {
    const { userId } = await auth();
    if (!userId) return { success: false };

    // --- PROTEKSI SPAM SAVE ---
    // Mencegah user klik tombol save berkali-kali (Data Ganda)
    const { success } = await ratelimit.limit(`save_retro_${userId}`);
    if (!success) return { success: false, message: "Tunggu sebentar..." };
    // --------------------------

    const { data, error } = await supabase.from('retrospectives').insert({
        user_id: userId,
        period_start: retroData.period_start,
        period_end: retroData.period_end,
        summary: retroData.summary,
        score: retroData.score,
        focus_next_week: retroData.focus_next_week
    }).select().single();

    if (error) return { success: false, message: error.message };

    revalidatePath('/analytics/history'); // Refresh halaman history
    return { success: true, id: data.id };
}

// 3. GET HISTORY (List Card)
export async function getRetroHistory() {
    const { userId } = await auth();
    if (!userId) return [];

    const { data } = await supabase
        .from('retrospectives')
        .select('id, period_start, period_end, score')
        .eq('user_id', userId)
        .order('created_at', { ascending: false });

    return data || [];
}

// 4. GET DETAIL (Buat Halaman Detail)
export async function getRetroDetail(id: string) {
    const { data } = await supabase
        .from('retrospectives')
        .select('*')
        .eq('id', id)
        .single();

    return data;
}

// Tambahkan di paling bawah
export async function deleteRetro(id: string) {
    const { userId } = await auth();
    if (!userId) return { success: false };

    // --- PROTEKSI SPAM DELETE ---
    const { success } = await ratelimit.limit(`delete_retro_${userId}`);
    if (!success) return { success: false, message: "Terlalu cepat menghapus data." };
    // ----------------------------

    const { error } = await supabase
        .from('retrospectives')
        .delete()
        .eq('id', id)
        .eq('user_id', userId); // Pastikan punya user sendiri

    if (error) return { success: false, message: error.message };

    revalidatePath('/retro/history');
    return { success: true };
}