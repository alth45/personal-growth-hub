"use server"
import { GoogleGenerativeAI } from "@google/generative-ai";
import { supabase } from '../lib/supabase';
import { revalidatePath } from 'next/cache';
import { payGems } from "./economy";

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY!);

export async function generateProjectRoadmap(projectId: string, title: string, description: string) {
    const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });

    const prompt = `
    Anda adalah ahli kurikulum pembelajaran. 
    User ingin belajar tentang: "${title}"
    Deskripsi: "${description}"
    
    Tugas: Buatkan 7 langkah (milestones) paling penting dan berurutan untuk menguasai hal tersebut.
    Berikan respon dalam format JSON murni (tanpa markdown):
    [
      {"id": 1, "task": "Judul langkah 1", "completed": false},
      {"id": 2, "task": "Judul langkah 2", "completed": false}
    ]
  `;

    try {
        const result = await model.generateContent(prompt);
        const text = result.response.text().replace(/```json/g, '').replace(/```/g, '').trim();
        const roadmap = JSON.parse(text);

        await supabase
            .from('projects')
            .update({ roadmap: roadmap })
            .eq('id', projectId);

        revalidatePath('/');
        return { success: true, roadmap };
    } catch (e) {
        return { error: "Gagal membuat roadmap." };
    }
}

export async function toggleMilestone(projectId: string, currentRoadmap: any[], milestoneId: number) {
    const updatedRoadmap = currentRoadmap.map(item =>
        item.id === milestoneId ? { ...item, completed: !item.completed } : item
    );

    // Hitung progress baru berdasarkan roadmap
    const completedCount = updatedRoadmap.filter(i => i.completed).length;
    const newProgress = Math.round((completedCount / updatedRoadmap.length) * 100);

    await supabase
        .from('projects')
        .update({
            roadmap: updatedRoadmap,
            current_value: newProgress // Otomatis update progress bar!
        })
        .eq('id', projectId);

    revalidatePath('/');
}


// Tambahkan di src/app/actions/roadmap.ts

export async function findMilestoneResources(taskTitle: string, projectTitle: string) {
    const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });

    const isPaid = await payGems(5);
    if (!isPaid) return { success: false, message: "Gem kurang! resource tidak bisa dibuat" };

    // Prompt untuk mencari resource spesifik
    const prompt = `
    Saya sedang belajar "${projectTitle}" dan sekarang berada di tahap: "${taskTitle}".
    Carikan 3 sumber belajar TERBAIK (bisa link YouTube, dokumentasi resmi, atau artikel blog populer).
    Berikan respon dalam format JSON murni (tanpa markdown):
    [
      {"title": "Judul Resource", "url": "https://...", "type": "video/article/docs"}
    ]
  `;

    try {
        const result = await model.generateContent(prompt);
        const text = result.response.text().replace(/```json/g, '').replace(/```/g, '').trim();
        return JSON.parse(text);
    } catch (e) {
        return { error: "Gagal menemukan materi." };
    }
}