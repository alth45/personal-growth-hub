"use server"
import { supabase } from '../lib/supabase';
import { auth } from '@clerk/nextjs/server';
import { revalidatePath } from 'next/cache';

export async function getDecisions() {
    const { userId } = await auth();
    if (!userId) return [];

    const { data } = await supabase
        .from('decisions')
        .select('*')
        .eq('user_id', userId)
        .order('updated_at', { ascending: false });

    return data || [];
}

export async function saveDecision(id: string | null, title: string, data: any) {
    const { userId } = await auth();
    if (!userId) return { success: false };

    if (id) {
        // Update
        await supabase.from('decisions').update({ title, data, updated_at: new Date() }).eq('id', id);
    } else {
        // Create New
        await supabase.from('decisions').insert({ user_id: userId, title, data });
    }

    revalidatePath('/logic');
    return { success: true };
}

export async function deleteDecision(id: string) {
    await supabase.from('decisions').delete().eq('id', id);
    revalidatePath('/logic');
    return { success: true };
}