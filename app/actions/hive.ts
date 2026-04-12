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

// SESUDAH
export async function forkInsight(originalInsight: any) {
    const { userId } = await auth();
    if (!userId) return { success: false, message: "Login dulu bro" };

    if (originalInsight.user_id === userId) {
        return { success: false, message: "Ini insight lu sendiri, bro." };
    }

    const { error } = await supabase.from('insights').insert({
        user_id: userId,
        title: `(Fork) ${originalInsight.title}`,
        content: originalInsight.content,
        tags: originalInsight.tags || [],
        project_id: null
    });

    if (error) return { success: false, message: error.message };

    // HAPUS rpc, pakai manual update SAJA
    await supabase
        .from('insights')
        .update({ forks_count: (originalInsight.forks_count || 0) + 1 })
        .eq('id', originalInsight.id);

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
// SESUDAH
export async function toggleResonate(insightId: string) {
    const { userId } = await auth();
    if (!userId) return { success: false };

    const { data } = await supabase
        .from('insight_resonates')
        .select('*')
        .eq('user_id', userId)
        .eq('insight_id', insightId)
        .single();

    // Ambil current count dulu
    const { data: insight } = await supabase
        .from('insights')
        .select('resonates_count')
        .eq('id', insightId)
        .single();

    const currentCount = insight?.resonates_count || 0;

    if (data) {
        // UNLIKE
        await supabase.from('insight_resonates').delete().eq('id', data.id);
        await supabase
            .from('insights')
            .update({ resonates_count: Math.max(0, currentCount - 1) })
            .eq('id', insightId);
    } else {
        // LIKE
        await supabase.from('insight_resonates').insert({ user_id: userId, insight_id: insightId });
        await supabase
            .from('insights')
            .update({ resonates_count: currentCount + 1 })
            .eq('id', insightId);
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
