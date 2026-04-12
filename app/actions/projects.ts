// src/app/actions/projects.ts
"use server"
import { supabase } from '../lib/supabase';
import { revalidatePath } from 'next/cache';
import { auth } from '@clerk/nextjs/server';
import { addSkillXp } from './skills';
import { updateQuestProgress } from './kaizen';
import { XP_REWARDS } from '../lib/constants';

// Kita definisikan tipe return biar autocomplete di client enak
type ActionResponse = {
    success: boolean;
    message?: string;
    data?: any;
};

// export async function createProject(formData: {
//     title: string;
//     description: string;
//     target_type: string;
//     target_value: number;
// }): Promise<ActionResponse> {
//     try {
//         // 1. Ambil User ID Asli
//         const { userId } = await auth();
//
//         if (!userId) {
//             return { success: false, message: "Unauthorized: Harap login dulu" };
//         }
//
//         if (!formData.title || formData.title.trim() === "") {
//             return { success: false, message: "Judul project tidak boleh kosong" };
//         }
//
//         // Validate title length
//         if (formData.title.length > 100) {
//             return { success: false, message: "Judul project terlalu panjang (max 100 karakter)" };
//         }
//
//         // 2. Insert pakai userId asli
//         const { data, error } = await supabase
//             .from('projects')
//             .insert([
//                 {
//                     title: formData.title.trim(),
//                     description: formData.description.trim(),
//                     target_type: formData.target_type,
//                     target_value: Number(formData.target_value),
//                     user_id: userId,
//                     current_value: 0,
//                     status: 'ongoing'
//                 }
//             ])
//             .select()
//             .single();
//
//         if (error) {
//             console.error("Supabase Error (createProject):", error.message);
//             return { success: false, message: error.message };
//         }
//
//         // 3. Add XP reward
//         await addXp(userId, XP_REWARDS.CREATE_PROJECT);
//
//         // 4. Revalidate
//         revalidatePath('/');
//
//         return { success: true, data, message: "Project berhasil dibuat!" };
//
//     } catch (err) {
//         console.error("Server Error:", err);
//         return { success: false, message: "Terjadi kesalahan pada server" };
//     }
// }

// SESUDAH
export async function createProject(formData: {
    title: string;
    description: string;
    target_type: string;
    target_value: number;
}) {
    const { userId } = await auth();
    if (!userId) return { success: false, message: "Unauthorized: Harap login dulu" };

    try {
        if (!formData.title) {
            return { success: false, message: "Judul project tidak boleh kosong" };
        }

        const { data, error } = await supabase
            .from('projects')
            .insert([{
                title: formData.title,
                description: formData.description,
                target_type: formData.target_type,
                target_value: Number(formData.target_value),
                user_id: userId,
                current_value: 0,
                status: 'ongoing'
            }])
            .select()
            .single();

        if (error) {
            console.error("Supabase Error (createProject):", error.message);
            return { success: false, message: error.message };
        }

        await addXp(userId, 50);

        revalidatePath('/');
        return { success: true, data };

    } catch (err) {
        console.error("Server Error:", err);
        return { success: false, message: "Terjadi kesalahan pada server" };
    }
}

export async function addInsight(projectId: string, title: string, content: string): Promise<ActionResponse> {
    try {
        const { userId } = await auth();
        if (!userId) {
            return { success: false, message: "Unauthorized" };
        }

        if (!title.trim() || !content.trim()) {
            return { success: false, message: "Judul dan konten tidak boleh kosong" };
        }

        const { error } = await supabase
            .from('insights')
            .insert([
                {
                    project_id: projectId,
                    user_id:userId,
                    title: title.trim() !== "" ? title.trim() : "Quick Note",
                    content: content.trim()
                }
            ]);

        if (error) {
            console.error("Supabase Error (addInsight):", error.message);
            return { success: false, message: error.message };
        }

        await addXp(userId, XP_REWARDS.ADD_INSIGHT);
        await updateQuestProgress('INSIGHT', 1);

        revalidatePath('/');
        return { success: true, message: "Insight berhasil ditambahkan!" };

    } catch (err) {
        console.error("Server Error:", err);
        return { success: false, message: "Gagal menyimpan insight" };
    }
}

export async function updateProgress(projectId: string, newValue: number): Promise<ActionResponse> {
    try {
        const { userId } = await auth();
        if (!userId) {
            return { success: false, message: "Unauthorized" };
        }

        const { error } = await supabase
            .from('projects')
            .update({ current_value: newValue })
            .eq('id', projectId)
            .eq('user_id', userId); // Security: pastikan project milik user ini

        if (error) {
            console.error("Error updating progress:", error);
            return { success: false, message: error.message };
        }

        await addXp(userId, XP_REWARDS.UPDATE_PROGRESS);

        revalidatePath('/');
        return { success: true, message: "Progress berhasil diupdate!" };

    } catch (err) {
        console.error("Server Error:", err);
        return { success: false, message: "Gagal update progress" };
    }
}

export async function deleteProject(projectId: string): Promise<ActionResponse> {
    try {
        const { userId } = await auth();
        if (!userId) {
            return { success: false, message: "Unauthorized" };
        }

        const { error } = await supabase
            .from('projects')
            .delete()
            .eq("id", projectId)
            .eq("user_id", userId);

        if (error) {
            return { success: false, message: error.message };
        }

        await addXp(userId, XP_REWARDS.DELETE_PROJECT);
        revalidatePath('/');
        return { success: true, message: "Project berhasil dihapus!" };

    } catch (err) {
        console.error("Server Error:", err);
        return { success: false, message: "Gagal menghapus project" };
    }
}

// Fungsi Helper: Nambah XP & Cek Level Up
export async function addXp(userId: string, amount: number) {
    try {
        // 1. Ambil data profile saat ini
        const { data: profile, error: fetchError } = await supabase
            .from('profiles')
            .select('*')
            .eq('user_id', userId)
            .single();

        // Default nilai jika user baru pertama kali beraksi
        let currentXp = 0;
        let currentLevel = 1;

        if (profile) {
            currentXp = profile.xp || 0;
            currentLevel = profile.level || 1;
        } else if (!fetchError || fetchError.code === 'PGRST116') {
            // Profile belum ada, buat record awal
            await supabase.from('profiles').insert([{
                user_id: userId,
                xp: 0,
                level: 1
            }]);
        }

        // 2. Kalkulasi XP Baru
        const newXp = Math.max(0, currentXp + amount);

        // 3. Kalkulasi Level Baru secara dinamis
        const newLevel = Math.floor(newXp / 100) + 1;

        // 4. Update Database
        const { error } = await supabase
            .from('profiles')
            .upsert({
                user_id: userId,
                xp: newXp,
                level: newLevel,
                last_active: new Date().toISOString()
            });

        if (error) {
            console.error("Gagal update XP:", error.message);
        }

        return { newXp, newLevel };

    } catch (err) {
        console.error("Error in addXp:", err);
        return null;
    }
}

export async function updateDeadline(projectId: string, date: string | null): Promise<ActionResponse> {
    try {
        const { userId } = await auth();
        if (!userId) {
            return { success: false, message: "Unauthorized" };
        }

        const { error } = await supabase
            .from('projects')
            .update({ deadline: date })
            .eq('id', projectId)
            .eq('user_id', userId);

        if (error) {
            return { success: false, message: error.message };
        }

        revalidatePath('/');
        return { success: true, message: "Deadline berhasil diupdate!" };

    } catch (err) {
        console.error("Server Error:", err);
        return { success: false, message: "Gagal update deadline" };
    }
}

export async function addResource(
    projectId: string,
    currentResources: any[],
    newResource: { title: string, url: string }
): Promise<ActionResponse> {
    try {
        const { userId } = await auth();
        if (!userId) {
            return { success: false, message: "Unauthorized" };
        }

        const updatedResources = [...currentResources, newResource];

        const { error } = await supabase
            .from('projects')
            .update({ resources: updatedResources })
            .eq('id', projectId)
            .eq('user_id', userId);

        if (error) {
            return { success: false, message: error.message };
        }

        revalidatePath('/');
        return { success: true, message: "Resource berhasil ditambahkan!" };

    } catch (err) {
        console.error("Server Error:", err);
        return { success: false, message: "Gagal menambah resource" };
    }
}

export async function removeResource(
    projectId: string,
    currentResources: any[],
    indexToRemove: number
): Promise<ActionResponse> {
    try {
        const { userId } = await auth();
        if (!userId) {
            return { success: false, message: "Unauthorized" };
        }

        const updatedResources = currentResources.filter((_, i) => i !== indexToRemove);

        const { error } = await supabase
            .from('projects')
            .update({ resources: updatedResources })
            .eq('id', projectId)
            .eq('user_id', userId);

        if (error) {
            return { success: false, message: error.message };
        }

        revalidatePath('/');
        return { success: true, message: "Resource berhasil dihapus!" };

    } catch (err) {
        console.error("Server Error:", err);
        return { success: false, message: "Gagal menghapus resource" };
    }
}

// --- Quick Insight (dari Card Depan) ---
export async function addQuickInsight(projectId: string, content: string): Promise<ActionResponse> {
    try {
        if (!content.trim()) {
            return { success: false, message: "Konten gak boleh kosong" };
        }

        const { userId } = await auth();
        if (!userId) {
            return { success: false, message: "Unauthorized" };
        }

        const { error } = await supabase
            .from('insights')
            .insert([{
                project_id: projectId,
                user_id:userId,
                title: null,
                content: content.trim()
            }]);

        if (error) {
            return { success: false, message: error.message };
        }

        await addXp(userId, XP_REWARDS.QUICK_INSIGHT);

        revalidatePath('/');
        return { success: true, message: "Quick insight berhasil ditambahkan!" };

    } catch (err) {
        console.error("Server Error:", err);
        return { success: false, message: "Gagal menambah quick insight" };
    }
}

// --- Journal Insight (dari Modal) ---
export async function addJournalInsight(projectId: string, title: string, content: string): Promise<ActionResponse> {
    try {
        if (!title.trim() || !content.trim()) {
            return { success: false, message: "Judul dan Konten wajib diisi di Jurnal!" };
        }

        const { userId } = await auth();
        if (!userId) {
            return { success: false, message: "Unauthorized" };
        }

        const { error } = await supabase
            .from('insights')
            .insert([{
                project_id: projectId,
                user_id:userId,
                title: title.trim(),
                content: content.trim()
            }]);

        if (error) {
            return { success: false, message: error.message };
        }

        await addXp(userId, XP_REWARDS.JOURNAL_INSIGHT);

        revalidatePath('/');
        return { success: true, message: "Journal insight berhasil ditambahkan!" };

    } catch (err) {
        console.error("Server Error:", err);
        return { success: false, message: "Gagal menambah journal insight" };
    }
}

export async function updateInsight(
    insightId: string,
    title: string,
    content: string,
    tags: string[] = []
): Promise<ActionResponse> {
    try {
        const { userId } = await auth();
        if (!userId) {
            return { success: false, message: "Unauthorized" };
        }

        const { error } = await supabase
            .from('insights')
            .update({
                title: title.trim(),
                content: content.trim(),
                tags,
                updated_at: new Date().toISOString()
            })
            .eq('id', insightId);

        if (error) {
            console.error("Error updating insight:", error);
            return { success: false, message: error.message };
        }

        // Bagi-bagi XP ke skills berdasarkan tags
        for (const tag of tags) {
            await addSkillXp(tag, XP_REWARDS.TAG_SKILL);
        }

        revalidatePath('/');
        revalidatePath('/graph');
        return { success: true, message: "Insight berhasil diupdate!" };

    } catch (err) {
        console.error("Server Error:", err);
        return { success: false, message: "Gagal update insight" };
    }
}

// Ambil SEMUA insight untuk Graph
export async function getAllInsights() {
    try {
        const { userId } = await auth();
        if (!userId) return [];

        const { data, error } = await supabase
            .from('insights')
            .select(`
                id,
                title,
                tags,
                project_id,
                projects!inner(title, user_id)
            `)
            .eq('projects.user_id', userId);

        if (error) {
            console.error("Error fetching insights:", error);
            return [];
        }

        return data || [];

    } catch (err) {
        console.error("Error in getAllInsights:", err);
        return [];
    }
}
