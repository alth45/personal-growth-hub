"use server"
import { supabase } from '../lib/supabase';
import { auth } from '@clerk/nextjs/server';
import { revalidatePath } from 'next/cache';

export async function getStudyPlans(month: number, year: number) {
    const { userId } = await auth();
    if (!userId) return [];

    const startDate = `${year}-${String(month + 1).padStart(2, '0')}-01`;

    // Hitung hari terakhir bulan dengan benar
    const lastDay = new Date(year, month + 1, 0).getDate();
    const endDate = `${year}-${String(month + 1).padStart(2, '0')}-${lastDay}`;

    const { data } = await supabase
        .from('study_plans')
        .select('*')
        .eq('user_id', userId)
        .gte('date', startDate)
        .lte('date', endDate)
        .order('date', { ascending: true });

    return data || [];
}

export async function addStudyPlan(title: string, date: string) {
    const { userId } = await auth();
    if (!userId) return;

    await supabase.from('study_plans').insert({
        user_id: userId,
        title,
        date
    });

    revalidatePath('/planner');
}

export async function togglePlanStatus(id: string, currentStatus: boolean) {
    await supabase.from('study_plans').update({ is_completed: !currentStatus }).eq('id', id);
    revalidatePath('/planner');
}

export async function deletePlan(id: string) {
    await supabase.from('study_plans').delete().eq('id', id);
    revalidatePath('/planner');
}
