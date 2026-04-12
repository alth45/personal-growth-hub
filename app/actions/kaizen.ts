"use server"
import { supabase } from '../lib/supabase';
import { auth } from '@clerk/nextjs/server';
import { GoogleGenerativeAI } from "@google/generative-ai";
import { revalidatePath } from 'next/cache';
import { getUserGems, payGems } from './economy'; // Import Bank kita
// --- IMPORT PROTEKSI ---
import { ratelimit } from '../lib/ratelimit';

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY!);

// 1. GENERATE / GET MISSIONS
export async function getDailyQuests() {
    const { userId } = await auth();
    if (!userId) return [];

    const today = new Date().toISOString().split('T')[0];

    // Cek database dulu, udah ada misi hari ini belum?
    const { data: existing } = await supabase
        .from('daily_quests')
        .select('*')
        .eq('user_id', userId)
        .eq('date', today)
        .order('created_at', { ascending: true });

    if (existing && existing.length > 0) {
        return existing;
    }

    // KALAU BELUM ADA -> MINTA AI BIKIN (Generate)

    // --- PROTEKSI RATE LIMIT (AI GENERATION) ---
    // Kita pasang limit di sini supaya AI tidak dipanggil berlebihan
    const { success } = await ratelimit.limit(`gen_quest_${userId}`);
    if (!success) {
        console.log("Rate limit hit for quest generation");
        return []; // Fail silent biar UI gak crash, cuma gak muncul misi baru
    }
    // -------------------------------------------

    // 1. Ambil konteks user (Neuro Type & Active Daruma)
    const [neuro, daruma] = await Promise.all([
        supabase.from('neuro_profiles').select('dominance').eq('user_id', userId).single(),
        supabase.from('daruma_goals').select('title').eq('user_id', userId).eq('status', 'ACTIVE').single()
    ]);

    const userContext = `
    Neuro-Type: ${neuro.data?.dominance || 'Unknown'}
    Current Goal: ${daruma.data?.title || 'General Learning'}
  `;

    const model = genAI.getGenerativeModel({ model: "gemini-pro" });
    const prompt = `
    Buatkan 3 Misi Harian (Daily Quests) untuk user RPG Coding App ini.
    Konteks User: ${userContext}

    Format Misi:
    1. Easy: Tugas simpel (Review/Quiz).
    2. Medium: Tugas menulis (Insight).
    3. Hard: Tugas fokus (Deep Work/Zen Mode).

    Output JSON Array murni (tanpa markdown):
    [
      { "title": "Review 3 Kartu Memori", "type": "REVIEW", "target": 3, "xp": 50, "gems": 2 },
      { "title": "Tulis Insight tentang React", "type": "INSIGHT", "target": 1, "xp": 150, "gems": 5 },
      { "title": "Fokus Zen Mode 25 Menit", "type": "FOCUS", "target": 1, "xp": 300, "gems": 10 }
    ]
  `;

    try {
        const result = await model.generateContent(prompt);
        const text = result.response.text().replace(/```json/g, '').replace(/```/g, '').trim();
        const missions = JSON.parse(text);

        // Masukkan ke DB
        const questsToInsert = missions.map((m: any) => ({
            user_id: userId,
            date: today,
            title: m.title,
            type: m.type,
            target_count: m.target,
            reward_gems: m.gems,
            reward_xp: m.xp
        }));

        const { data } = await supabase.from('daily_quests').insert(questsToInsert).select();
        return data || [];

    } catch (e) {
        console.error("AI Error generating quests", e);
        // Fallback manual kalau AI error
        return [];
    }
}

// 2. CHECK PROGRESS (Dipanggil saat user melakukan aksi di fitur lain)
// Contoh: Saat user save insight, panggil function ini.
export async function updateQuestProgress(type: string, amount: number = 1) {
    const { userId } = await auth();
    if (!userId) return; // Tambahan safety check

    const today = new Date().toISOString().split('T')[0];

    // Ambil quest yang cocok tipe-nya dan belum kelar
    const { data: quests } = await supabase
        .from('daily_quests')
        .select('*')
        .eq('user_id', userId)
        .eq('date', today)
        .eq('type', type)
        .eq('is_completed', false);

    if (!quests) return;

    for (const quest of quests) {
        // const newCount = quest.current_count + amount;
        // const isFinished = newCount >= quest.target_count;
        //
        // await supabase.from('daily_quests').update({
        //     current_count: newCount,
        //     is_completed: isFinished
        // }).eq('id', quest.id);
          const newCount = Math.min(
          quest.current_count + amount,
          quest.target_count  // <-- gak akan lebih dari target
      );
      const isFinished = newCount >= quest.target_count;

      await supabase.from('daily_quests').update({
          current_count: newCount,
          is_completed: isFinished
      }).eq('id', quest.id);
    }

    revalidatePath('/kaizen');
}

// 3. CLAIM REWARD
// SESUDAH
export async function claimQuestReward(questId: string) {
    const { userId } = await auth();
    if (!userId) return { success: false };

    const { success } = await ratelimit.limit(`claim_quest_${userId}`);
    if (!success) return { success: false };

    const { data: quest } = await supabase
        .from('daily_quests')
        .select('*')
        .eq('id', questId)
        .single();

    if (!quest || !quest.is_completed || quest.is_claimed) return { success: false };

    const currentGems = await getUserGems();

    await supabase
        .from('profiles')
        .update({ gems: currentGems + quest.reward_gems })
        .eq('user_id', userId);

    await supabase
        .from('daily_quests')
        .update({ is_claimed: true })
        .eq('id', questId);

    revalidatePath('/kaizen');
    revalidatePath('/');        // <-- tambah ini biar GemCounter refresh
    revalidatePath('/homeDashboard'); // <-- dan ini
    return { success: true, gems: quest.reward_gems };
}

// 4. REROLL MISSION (Bayar Gem)
// SESUDAH
export async function rerollQuest(questId: string) {
    const { userId } = await auth();
    if (!userId) return { success: false, message: "Unauthorized" };

    const { success } = await ratelimit.limit(`reroll_quest_${userId}`);
    if (!success) return { success: false, message: "Tunggu sebentar sebelum reroll lagi." };

    const paid = await payGems(2);
    if (!paid) return { success: false, message: "Gem kurang buat Reroll!" };

    await supabase.from('daily_quests').delete().eq('id', questId);

    const newTypes = ['INSIGHT', 'FOCUS', 'REVIEW'];
    const randomType = newTypes[Math.floor(Math.random() * newTypes.length)];

    const { error } = await supabase.from('daily_quests').insert({
        user_id: userId,
        date: new Date().toISOString().split('T')[0],
        title: `Misi Reroll: Lakukan 1 ${randomType}`,
        type: randomType,
        target_count: 1,
        current_count: 0,      // <-- tambah ini
        reward_gems: 3,
        reward_xp: 50,
        is_completed: false,   // <-- tambah ini
        is_claimed: false      // <-- tambah ini
    });

    if (error) return { success: false, message: error.message };

    revalidatePath('/kaizen');
    return { success: true };
}
