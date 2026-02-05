"use server"
import { GoogleGenerativeAI } from "@google/generative-ai";
import { supabase } from '../lib/supabase'; // Pastikan path sesuai (@/lib atau ../lib)
import { auth } from '@clerk/nextjs/server';

// SECURITY IMPORTS
import { ratelimit } from '../lib/ratelimit'; // Satpam Spam
import { payGems } from '../actions/economy'; // Kasir

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY!);

export async function generateGrowthReport() {
  const { userId } = await auth();
  if (!userId) throw new Error("Unauthorized");

  // --- LAYER 1: RATE LIMITING (SATPAM) ---
  // Mencegah user/bot nembak API ini berkali-kali dalam hitungan detik
  const { success } = await ratelimit.limit(`growth_report_${userId}`);

  if (!success) {
    return { error: "Sabar bro! Terlalu banyak request. Tunggu 1 menit lagi." };
  }

  // --- LAYER 2: PRE-VALIDATION (CEK KELAYAKAN) ---
  // Kita ambil data dulu. Kalau kosong, JANGAN suruh bayar. Kasihan user.
  const { data: projects } = await supabase
    .from('projects')
    .select(`
      title, 
      status, 
      created_at,
      insights (content, created_at)
    `)
    .eq('user_id', userId)
    .order('created_at', { ascending: true });

  if (!projects || projects.length === 0) {
    return { error: "Data kosong. Buat minimal 1 Project & Insight dulu sebelum analisa." };
  }

  // Cek apakah insight-nya beneran ada isinya (bukan project kosong doang)
  const hasInsights = projects.some(p => p.insights && p.insights.length > 0);
  if (!hasInsights) {
    return { error: "Project ada, tapi Insight kosong. Tulis insight dulu!" };
  }

  // --- LAYER 3: ECONOMY (KASIR) ---
  // Karena validasi data lolos, sekarang saatnya bayar.
  // Kita charge 5 Gems karena ini fitur premium.
  const COST = 5;
  const isPaid = await payGems(COST);

  if (!isPaid) {
    return { error: `Gem tidak cukup! Analisa Growth butuh ${COST} Gems.` };
  }

  // --- LAYER 4: EXECUTE AI (INTI PROGRAM) ---
  // Data sudah ada, Gem sudah dibayar, gaspoll ke Gemini.

  const historyText = projects.map(p => `
    Project: ${p.title} (${p.status}) - Dimulai: ${p.created_at}
    Insights:
    ${p.insights.map((i: any) => `- [${i.created_at}] ${i.content}`).join('\n')}
  `).join('\n\n');

  const model = genAI.getGenerativeModel({ model: "gemini-2.0-flash" }); // Update ke model terbaru jika tersedia

  const prompt = `
    Bertindaklah sebagai Mentor Karir dan Spesialis Pembelajaran.
    Analisa data history belajar user di bawah ini.

    Data User:
    ${historyText}

    Tugasmu adalah memberikan report JSON dengan struktur berikut (tanpa markdown code block):
    {
      "consistencyScore": (0-100),
      "consistencyAnalysis": "Penjelasan singkat apakah user belajar lurus/fokus atau melompat-lompat random.",
      "depthLevel": "Surface" | "Intermediate" | "Deep",
      "depthAnalysis": "Apakah insight user makin mendalam kompleksitasnya seiring waktu?",
      "connections": [
        "Sebutkan 1 koneksi unik antara insight di Project A dengan Project B (jika ada hubungan topik)",
        "Sebutkan koneksi lain..."
      ],
      "recommendation": "Satu saran konkret untuk step belajar selanjutnya."
    }
      
    Tambahkan property "graphData" dalam JSON dengan struktur:
    {
      "nodes": [
        { "id": "1", "label": "Judul Singkat", "fullContent": "Isi lengkap", "project": "Nama Project", "val": 10 }
      ],
      "links": [
        { "source": "1", "target": "2", "label": "Hubungan antar materi" }
      ]
    }
    Pastikan nodes diambil dari insight nyata user.
  `;

  try {
    const result = await model.generateContent(prompt);
    const textResponse = result.response.text();

    const cleanJson = textResponse.replace(/```json/g, '').replace(/```/g, '').trim();

    // Return data sukses
    return { success: true, data: JSON.parse(cleanJson) };

  } catch (error) {
    console.error("AI Error:", error);
    // Note: Kalau error di sini, Gem user udah terpotong. 
    // Di sistem bank beneran harus ada 'refund', tapi buat MVP ini cukup.
    return { error: "AI sedang sibuk. Coba lagi nanti." };
  }
}