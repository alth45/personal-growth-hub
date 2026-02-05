"use server"
import { supabase } from '../lib/supabase';
import { auth, currentUser } from '@clerk/nextjs/server';
import { revalidatePath } from 'next/cache';

// PUBLISH INSIGHT KE HIVE
export async function publishInsight(id: string) {
    const user = await currentUser();
    if (!user) return { success: false };

    // Update insight jadi public & tempel info author saat ini
    const { error } = await supabase
        .from('insights')
        .update({
            is_public: true,
            author_name: user.firstName || 'Anonymous',
            author_avatar: user.imageUrl
        })
        .eq('id', id)
        .eq('user_id', user.id);

    if (error) return { success: false, message: error.message };

    revalidatePath('/hive');
    return { success: true };
}

// FORK (STEAL) INSIGHT
export async function forkInsight(originalInsight: any) {
    const { userId } = await auth();
    if (!userId) return { success: false, message: "Login dulu bro" };

    // 1. Cek jangan fork punya sendiri
    if (originalInsight.user_id === userId) {
        return { success: false, message: "Ini insight lu sendiri, bro." };
    }

    // 1. Duplikat ke tabel insights punya user sendiri
    const { error } = await supabase.from('insights').insert({
        user_id: userId, // Punya kita sekarang
        title: `(Fork) ${originalInsight.title}`,
        content: originalInsight.content,
        tags: originalInsight.tags || [],
        project_id: null // Masuk ke general dulu (Uncategorized)
    });

    if (error) return { success: false, message: error.message };

    // 2. Tambah counter forks di insight asli (Apresiasi ke penulis asli)
    await supabase.rpc('increment_forks', { row_id: originalInsight.id });
    // *Note: Kalau RPC ribet, bisa pakai update biasa:
    await supabase.from('insights').update({ forks_count: (originalInsight.forks_count || 0) + 1 }).eq('id', originalInsight.id);

    return { success: true };
}

// GET INITIAL DATA (Buat load pertama sebelum realtime jalan)
export async function getPublicStream() {
    const { data } = await supabase
        .from('insights')
        .select('*')
        .eq('is_public', true)
        .order('created_at', { ascending: false })
        .limit(20);

    return data || [];
}

// --- RESONATE (LIKE) ---
export async function toggleResonate(insightId: string) {
    const { userId } = await auth();
    if (!userId) return { success: false };

    // Cek udah like belum?
    const { data } = await supabase
        .from('insight_resonates')
        .select('*')
        .eq('user_id', userId)
        .eq('insight_id', insightId)
        .single();

    if (data) {
        // Kalau udah, berarti UNLIKE
        await supabase.from('insight_resonates').delete().eq('id', data.id);
        await supabase.rpc('decrement_resonates', { row_id: insightId }); // Perlu buat fungsi RPC di SQL atau update manual
        // Manual update fallback:
        // await supabase.from('insights').update({ resonates_count: current - 1 }).eq('id', insightId);
    } else {
        // Kalau belum, berarti LIKE
        await supabase.from('insight_resonates').insert({ user_id: userId, insight_id: insightId });
        await supabase.rpc('increment_resonates', { row_id: insightId });
    }

    return { success: true };
}

// --- COMMENT ---
export async function addComment(insightId: string, content: string) {
    const user = await currentUser();
    if (!user) return { success: false };

    const { error } = await supabase.from('insight_comments').insert({
        user_id: user.id,
        insight_id: insightId,
        content: content,
        author_name: user.firstName,
        author_avatar: user.imageUrl
    });

    if (error) return { success: false, message: error.message };

    // Increment comment count
    await supabase.rpc('increment_comments', { row_id: insightId });

    return { success: true };
}

export async function getComments(insightId: string) {
    const { data } = await supabase
        .from('insight_comments')
        .select('*')
        .eq('insight_id', insightId)
        .order('created_at', { ascending: true });

    return data || [];
}