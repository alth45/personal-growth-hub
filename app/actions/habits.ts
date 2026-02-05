"use server"
import { supabase } from '../lib/supabase';
import { auth } from '@clerk/nextjs/server';
import { GoogleGenerativeAI } from "@google/generative-ai";
import { revalidatePath } from 'next/cache';
import { addXp } from './projects';
// --- IMPORT PROTEKSI ---
import { ratelimit } from '../lib/ratelimit';
import { payGems } from './economy';

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY!);

// 1. Get Habits + Status Hari Ini
export async function getHabits() {
    const { userId } = await auth();
    if (!userId) return [];

    // Ambil habits
    const { data: habits } = await supabase
        .from('habits')
        .select('*, habit_logs(completed_at)')
        .eq('user_id', userId)
        .order('created_at', { ascending: false });

    if (!habits) return [];

    // Map data biar gampang dicek di UI (apakah hari ini sudah kelar?)
    const today = new Date().toISOString().split('T')[0];

    return habits.map(h => ({
        ...h,
        isCompletedToday: h.habit_logs.some((log: any) => log.completed_at === today),
        logs: h.habit_logs // Kirim logs buat heatmap nanti
    }));
}

// 2. Toggle Check-in
export async function toggleHabit(habitId: string) {
    const { userId } = await auth();
    if (!userId) return { success: false, message: "Unauthorized" };

    // --- PROTEKSI SPAM XP ---
    // Mencegah user klik checklist cepat-cepat buat farming XP (Glitch)
    const { success } = await ratelimit.limit(`toggle_habit_${userId}`);
    if (!success) {
        return { success: false, message: "Wow santai! Jangan spam klik." };
    }
    // ------------------------

    const today = new Date().toISOString().split('T')[0];

    // Cek apakah sudah completed hari ini
    const { data: existing } = await supabase
        .from('habit_logs')
        .select('*')
        .eq('habit_id', habitId)
        .eq('completed_at', today)
        .single();

    if (existing) {
        // Kalau sudah, berarti UNCHECK (Hapus log)
        await supabase.from('habit_logs').delete().eq('id', existing.id);
        // Kurangi XP dikit kalau batalin (opsional)
    } else {
        // Kalau belum, CHECK (Tambah log)
        await supabase.from('habit_logs').insert({ habit_id: habitId, completed_at: today });
        await addXp(userId, 10); // Reward konsistensi
    }

    revalidatePath('/rituals');
    return { success: true };
}

// 3. AI Habit Architect (Generate saran habit dari Project)
export async function generateAiHabits() {
    const { userId } = await auth();
    if (!userId) return { success: false, message: "Unauthorized" };

    // --- PROTEKSI RATE LIMIT ---
    const { success } = await ratelimit.limit(`gen_habit_${userId}`);
    if (!success) {
        return { success: false, message: "Tunggu sebentar sebelum generate ulang." };
    }

    // --- PROTEKSI GEM (Biaya AI) ---
    // Charge 3 Gems karena ini fitur 'Architect' yang membantu strategi
    const isPaid = await payGems(3);
    if (!isPaid) {
        return { success: false, message: "Gems kurang (Butuh 3 Gems)." };
    }
    // -------------------------------

    // Ambil project yang sedang aktif (IN_PROGRESS)
    const { data: projects } = await supabase
        .from('projects')
        .select('title, description')
        .eq('user_id', userId)
        .eq('status', 'IN_PROGRESS')
        .limit(3);

    if (!projects || projects.length === 0) {
        return { success: false, message: "Buat project dulu biar AI bisa kasih saran!" };
    }

    const projectContext = projects.map(p => `${p.title}: ${p.description}`).join('\n');
    // Note: Pastikan model tersedia, pakai 'gemini-2.0-flash' untuk performa terbaik saat ini
    const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });

    const prompt = `
    User punya project aktif berikut:
    ${projectContext}

    Tugas: Sarankan 3 kebiasaan harian KECIL (Micro-habits) yang bisa dilakukan < 15 menit untuk mendukung project tersebut.
    Format JSON Array string murni: ["Membaca dokumentasi 10 menit", "Review kode 15 menit", "Meditasi 5 menit"]
  `;

    try {
        const result = await model.generateContent(prompt);
        const text = result.response.text().replace(/```json/g, '').replace(/```/g, '').trim();
        const suggestions = JSON.parse(text);

        // Masukkan ke DB
        for (const title of suggestions) {
            await supabase.from('habits').insert({ user_id: userId, title: title, description: 'AI Suggested' });
        }

        revalidatePath('/rituals');
        return { success: true };
    } catch (e) {
        return { success: false, message: "AI gagal berpikir." };
    }
}