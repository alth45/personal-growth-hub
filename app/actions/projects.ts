// src/app/actions/projects.ts
"use server"
import { supabase } from '../lib/supabase'; // Pastikan path ini benar (pakai @)
import { revalidatePath } from 'next/cache';
import { auth } from '@clerk/nextjs/server'; // Import Auth
import { ReceiptIndianRupee } from 'lucide-react';
import { addSkillXp } from './skills';
import { updateQuestProgress } from './kaizen';

// Kita definisikan tipe return biar autocomplete di client enak
type ActionResponse = {
    success: boolean;
    message?: string;
    data?: any;
};

export async function createProject(formData: {

    title: string;
    description: string;
    target_type: string;
    target_value: number;
}) { // Tipe data tetap sama
    const { userId } = await auth();
    if (!userId) return { success: false }
    try {
        // 1. Ambil User ID Asli
        const { userId } = await auth();

        if (!userId) {
            return { success: false, message: "Unauthorized: Harap login dulu" };
        }

        if (!formData.title) {
            return { success: false, message: "Judul project tidak boleh kosong" };
        }

        // 2. Insert pakai userId asli
        const { data, error } = await supabase
            .from('projects')
            .insert([
                {
                    title: formData.title,
                    description: formData.description,
                    target_type: formData.target_type,
                    target_value: Number(formData.target_value),
                    user_id: userId, // <-- BUKAN DUMMY LAGI!
                    current_value: 0,
                    status: 'ongoing'
                }
            ])
            .select()
            .single();

        if (error) {
            console.error("Supabase Error (createProject):", error.message);
            return { success: false, message: error.message };
        }

        if (!error) {
            await addXp(userId, 50);
        }

        // 3. Revalidate
        revalidatePath('/');

        return { success: true, data };

    } catch (err) {
        console.error("Server Error:", err);
        return { success: false, message: "Terjadi kesalahan pada server" };
    }
}

export async function addInsight(projectId: string, title: string, content: string): Promise<ActionResponse> {
    const { userId } = await auth();
    if (!userId) return { success: false }
    try {
        if (!title.trim() || !content.trim()) {
            return { success: false, message: "Judul dan konten tidak boleh kosong" };
        }

        const { error } = await supabase
            .from('insights')
            .insert([
                {
                    project_id: projectId,
                    title: title && title.trim() !== "" ? title : "Quick Note",
                    content: content
                }
            ]);

        if (error) {
            console.error("Supabase Error (addInsight):", error.message);
            return { success: false, message: error.message };
        }
        if (!error) {
            await addXp(userId, 30);
            await updateQuestProgress('INSIGHT', 1);

        }

        revalidatePath('/');
        return { success: true };

    } catch (err) {
        console.error("Server Error:", err);
        return { success: false, message: "Gagal menyimpan insight" };
    }
}

// Tambahkan di src/app/actions/projects.ts

export async function updateProgress(projectId: string, newValue: number) {
    const { userId } = await auth();
    if (!userId) return { success: false }
    const { error } = await supabase
        .from('projects')
        .update({ current_value: newValue })
        .eq('id', projectId);

    if (error) {
        console.error("Error updating progress:", error);
        return { success: false, message: error.message };
    }
    if (!error) {
        await addXp(userId, 10);
    }
    revalidatePath('/');
    return { success: true };
}

// Sekalian fungsi Delete biar bisa hapus data testing
export async function deleteProject(projectId: string) {
    // const { error } = await supabase
    //     .from('projects')
    //     .delete()
    //     .eq('id', projectId);

    // if (error) {
    //     return { success: false, message: error.message };
    // }

    // revalidatePath('/');
    // return { success: true };
    try {
        const { userId } = await auth();
        if (!userId) return { success: false, message: "Unauthorized" }
        const { error } = await supabase.from('projects').delete().eq("id", projectId).eq("user_id", userId);
        if (error) {
            return { success: false, message: error.message }
        }

        await addXp(userId, -50);
        revalidatePath('/');
        return { success: true };
    } catch {
        return { success: false, message: "Gagal menghapus project" };
    }
}

// Tambahkan fungsi helper baru di src/app/actions/projects.ts

// Fungsi Helper: Nambah XP & Cek Level Up
export async function addXp(userId: string, amount: number) {
    // 1. Ambil data profile saat ini
    const { data: profile } = await supabase
        .from('profiles')
        .select('*')
        .eq('user_id', userId)
        .single();

    // Default nilai jika user baru pertama kali beraksi
    let currentXp = 0;

    if (profile) {
        currentXp = profile.xp;
    } else {
        // Jika belum ada profile, buat record awal dulu
        await supabase.from('profiles').insert([{ user_id: userId, xp: 0, level: 1 }]);
    }

    // 2. Kalkulasi XP Baru
    // Math.max(0, ...) memastikan XP tidak pernah minus (mentok di 0)
    const newXp = Math.max(0, currentXp + amount);

    // 3. Kalkulasi Level Baru secara dinamis
    // Kita gunakan rumus: Level = (XP / 100) + 1
    // Contoh: 0-99 XP = Lvl 1, 100-199 XP = Lvl 2, dst.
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
}

// Tambahkan di src/app/actions/projects.ts

// Update Deadline
export async function updateDeadline(projectId: string, date: string | null) {
    const { error } = await supabase
        .from('projects')
        .update({ deadline: date })
        .eq('id', projectId);

    if (error) return { success: false, message: error.message };
    revalidatePath('/');
    return { success: true };
}

// Add Resource Link
export async function addResource(projectId: string, currentResources: any[], newResource: { title: string, url: string }) {
    const updatedResources = [...currentResources, newResource];

    const { error } = await supabase
        .from('projects')
        .update({ resources: updatedResources })
        .eq('id', projectId);

    if (error) return { success: false, message: error.message };
    revalidatePath('/');
    return { success: true };
}

// Delete Resource Link
export async function removeResource(projectId: string, currentResources: any[], indexToRemove: number) {
    const updatedResources = currentResources.filter((_, i) => i !== indexToRemove);

    const { error } = await supabase
        .from('projects')
        .update({ resources: updatedResources })
        .eq('id', projectId);

    if (error) return { success: false, message: error.message };
    revalidatePath('/');
    return { success: true };
}


// --- METHOD 1: Buat dari Card Depan (Quick Insight) ---
export async function addQuickInsight(projectId: string, content: string) {
    if (!content.trim()) return { success: false, message: "Konten gak boleh kosong" };

    const { userId } = await auth();
    const { error } = await supabase
        .from('insights')
        .insert([{
            project_id: projectId,
            title: null, // Gak butuh judul
            content: content.trim()
        }]);

    if (error) return { success: false, message: error.message };
    if (userId) await addXp(userId, 20); // XP lebih kecil dikit karena cuma quick note

    revalidatePath('/');
    return { success: true };
}

// --- METHOD 2: Buat dari Modal (Journal Insight) ---
export async function addJournalInsight(projectId: string, title: string, content: string) {
    if (!title.trim() || !content.trim()) {
        return { success: false, message: "Judul dan Konten wajib diisi di Jurnal!" };
    }

    const { userId } = await auth();
    const { error } = await supabase
        .from('insights')
        .insert([{
            project_id: projectId,
            title: title.trim(),
            content: content.trim()
        }]);

    if (error) return { success: false, message: error.message };
    if (userId) await addXp(userId, 50); // XP lebih gede karena nulisnya niat!

    revalidatePath('/');
    return { success: true };
}

export async function updateInsight(insightId: string, title: string, content: string, tags: string[] = []) { // Tambah param tags
    try {
        const { error } = await supabase
            .from('insights')
            .update({
                title,
                content,
                tags, // Simpan tags
                created_at: new Date().toISOString()
            })
            .eq('id', insightId);

        if (!error) {
            // --- LOGIC BARU: BAGI-BAGI XP ---
            // Kalau user nambah tag, kita kasih 50 XP per tag ke skill tersebut
            // (Di real world app, lu harus cek diff tags biar gak spamming XP dengan edit berulang, 
            // tapi untuk MVP ini kita kasih reward setiap save biar OP)

            for (const tag of tags) {
                await addSkillXp(tag, 20); // 20 XP per interaksi
            }

            revalidatePath('/');
            revalidatePath('/graph'); // Nanti kita buat page ini
            return { success: true };
        }
        return { success: true };
    } catch (err) {
        return { success: false, message: "Gagal update insight." };
    }
}

// Buat fungsi baru buat ambil SEMUA insight buat Graph
export async function getAllInsights() {
    const { userId } = await auth();
    if (!userId) return [];

    const { data } = await supabase
        .from('insights')
        .select('id, title, tags, project_id, projects(title)') // Join ke project biar tau asalnya
        .eq('user_id', userId);

    return data || [];
}