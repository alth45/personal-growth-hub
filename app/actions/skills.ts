// Tambahkan di paling bawah src/app/actions/projects.ts atau buat file baru actions/skills.ts (lebih rapi file baru)

// FILE: src/app/actions/skills.ts
"use server"
import { supabase } from '../lib/supabase';
import { auth } from '@clerk/nextjs/server';
import { revalidatePath } from 'next/cache';

// Rumus Level RPG: Level * 100 XP (Level 1 butuh 100, Level 2 butuh 200, dst)
const getXpForNextLevel = (level: number) => level * 100;

export async function addSkillXp(tagName: string, xpAmount: number) {
    const { userId } = await auth();
    if (!userId) return;

    // Normalisasi tag (huruf kecil semua biar "React" dan "react" dianggap sama)
    const name = tagName.toLowerCase().trim();

    // 1. Ambil data skill saat ini
    const { data: currentSkill } = await supabase
        .from('skills')
        .select('*')
        .eq('user_id', userId)
        .eq('name', name)
        .single();

    let newXp = (currentSkill?.xp || 0) + xpAmount;
    let newLevel = currentSkill?.level || 1;

    // 2. Logic Naik Level
    // Cek apakah XP cukup buat naik level?
    let xpNeeded = getXpForNextLevel(newLevel);
    while (newXp >= xpNeeded) {
        newXp -= xpNeeded;
        newLevel++;
        xpNeeded = getXpForNextLevel(newLevel);
    }

    // 3. Upsert (Update kalau ada, Insert kalau belum ada)
    const { error } = await supabase
        .from('skills')
        .upsert({
            user_id: userId,
            name: name,
            xp: newXp,
            level: newLevel,
            updated_at: new Date()
        }, { onConflict: 'user_id, name' });

    if (!error) {
        revalidatePath('/skills');
    }
}

export async function getSkills() {
    const { userId } = await auth();
    if (!userId) return [];

    const { data } = await supabase
        .from('skills')
        .select('*')
        .eq('user_id', userId)
        .order('level', { ascending: false }) // Yang level tinggi di atas
        .order('xp', { ascending: false });

    return data || [];
}