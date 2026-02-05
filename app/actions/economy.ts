"use server"
import { supabase } from '../lib/supabase';
import { auth } from '@clerk/nextjs/server';
import { revalidatePath } from 'next/cache';

const DAILY_LIMIT = 50;
const AI_COST = 5;

// 1. CEK SALDO & RESET HARIAN
export async function getUserGems() {
    const { userId } = await auth();
    if (!userId) return 0;

    // Ambil data profile
    const { data: profile, error } = await supabase
        .from('profiles')
        .select('gems, last_gem_reset')
        .eq('user_id', userId)
        .single();

    if (error || !profile) {
        // Kalau profile belum ada (user baru), buatkan
        await supabase.from('profiles').insert({
            user_id: userId,
            gems: DAILY_LIMIT,
            last_gem_reset: new Date().toISOString()
        });
        return DAILY_LIMIT;
    }

    // LOGIC RESET HARIAN
    const today = new Date().toISOString().split('T')[0]; // YYYY-MM-DD
    const lastReset = profile.last_gem_reset;

    if (lastReset !== today) {
        // Hari baru! Reset jadi 50
        await supabase.from('profiles').update({
            gems: DAILY_LIMIT,
            last_gem_reset: today
        }).eq('user_id', userId);

        return DAILY_LIMIT;
    }

    return profile.gems;
}

// 2. BAYAR (DEDUCT)
// Return true kalau berhasil bayar, false kalau miskin
export async function payGems(cost: number = AI_COST) {
    const { userId } = await auth();
    if (!userId) return false;

    // Pastikan reset harian jalan dulu sebelum transaksi
    const currentGems = await getUserGems();

    if (currentGems < cost) {
        return false; // Gagal, duit kurang
    }

    // Kurangi saldo
    const { error } = await supabase
        .from('profiles')
        .update({ gems: currentGems - cost })
        .eq('user_id', userId);

    if (error) return false;

    revalidatePath('/'); // Refresh UI di mana-mana
    return true;
}