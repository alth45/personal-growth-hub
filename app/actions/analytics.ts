// app/actions/analytics.ts
"use server"
import { GoogleGenerativeAI } from "@google/generative-ai";
import { supabase } from '../lib/supabase';
import { auth } from '@clerk/nextjs/server';
import { ratelimit } from '../lib/ratelimit';
import { payGems } from '../actions/economy';
import { GEM_PRICES, RATE_LIMITS } from '../lib/constants';

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY!);

type AnalyticsResponse = {
    success?: boolean;
    error?: string;
    data?: any;
};

export async function generateGrowthReport(): Promise<AnalyticsResponse> {
    try {
        // --- LAYER 1: AUTHENTICATION ---
        const { userId } = await auth();
        if (!userId) {
            return { error: "Unauthorized: Harap login dulu" };
        }

        // --- LAYER 2: RATE LIMITING ---
        const { success: rateLimitOk } = await ratelimit.limit(`growth_report_${userId}`);

        if (!rateLimitOk) {
            return {
                error: "Sabar bro! Terlalu banyak request. Tunggu 1 menit lagi."
            };
        }

        // --- LAYER 3: DATA VALIDATION ---
        const { data: projects, error: fetchError } = await supabase
            .from('projects')
            .select(`
                id,
                title,
                status,
                created_at,
                insights (
                    id,
                    content,
                    created_at
                )
            `)
            .eq('user_id', userId)
            .order('created_at', { ascending: true });

        if (fetchError) {
            console.error("Error fetching projects:", fetchError);
            return { error: "Gagal mengambil data projects" };
        }

        if (!projects || projects.length === 0) {
            return {
                error: "Data kosong. Buat minimal 1 Project & Insight dulu sebelum analisa."
            };
        }

        // Cek apakah insight-nya beneran ada isinya
        const hasInsights = projects.some(p => p.insights && p.insights.length > 0);
        if (!hasInsights) {
            return {
                error: "Project ada, tapi Insight kosong. Tulis insight dulu!"
            };
        }

        // --- LAYER 4: PAYMENT ---
        const COST = GEM_PRICES.GROWTH_REPORT;
        const isPaid = await payGems(COST);

        if (!isPaid) {
            return {
                error: `Gem tidak cukup! Analisa Growth butuh ${COST} Gems.`
            };
        }

        // --- LAYER 5: AI EXECUTION ---
        const historyText = projects.map(p => `
Project: ${p.title} (${p.status}) - Dimulai: ${new Date(p.created_at).toLocaleDateString('id-ID')}
Insights:
${p.insights.map((i: any) => `- [${new Date(i.created_at).toLocaleDateString('id-ID')}] ${i.content}`).join('\n')}
        `).join('\n\n');

        const model = genAI.getGenerativeModel({ model: "gemini-2.0-flash-exp" });

        const prompt = `
Bertindaklah sebagai Mentor Karir dan Spesialis Pembelajaran yang objektif dan analitis.
Analisa data history belajar user di bawah ini dengan mendalam.

Data User:
${historyText}

Tugasmu adalah memberikan report JSON dengan struktur berikut (HANYA JSON, tanpa markdown code block):
{
  "consistencyScore": (0-100),
  "consistencyAnalysis": "Penjelasan singkat apakah user belajar lurus/fokus atau melompat-lompat random. Maksimal 2 kalimat.",
  "depthLevel": "Surface" | "Intermediate" | "Deep",
  "depthAnalysis": "Apakah insight user makin mendalam kompleksitasnya seiring waktu? Maksimal 2 kalimat.",
  "connections": [
    "Koneksi unik antara insight di Project A dengan Project B (jika ada hubungan topik)"
  ],
  "recommendation": "Satu saran konkret untuk step belajar selanjutnya. Maksimal 2 kalimat.",
  "graphData": {
    "nodes": [
      {
        "id": "1",
        "label": "Judul Singkat max 5 kata",
        "fullContent": "Isi lengkap dari insight",
        "project": "Nama Project",
        "val": 10,
        "category": "nama_project"
      }
    ],
    "links": [
      {
        "source": "1",
        "target": "2",
        "label": "Hubungan singkat antar materi",
        "value": 1
      }
    ]
  }
}

PENTING:
- nodes HARUS diambil dari insight NYATA user, bukan dibuat-buat
- Minimal 5 nodes, maksimal 15 nodes
- links harus menunjukkan hubungan konseptual yang benar-benar ada
- category pada nodes harus sama dengan nama project (lowercase, no spaces)
- Return HANYA JSON, tidak boleh ada teks lain
`;

        const result = await model.generateContent(prompt);
        const textResponse = result.response.text();

        // Clean JSON response
        const cleanJson = textResponse
            .replace(/```json/g, '')
            .replace(/```/g, '')
            .trim();

        let parsedData;
        try {
            parsedData = JSON.parse(cleanJson);
        } catch (parseError) {
            console.error("JSON Parse Error:", parseError);
            console.error("Raw Response:", textResponse);
            return {
                error: "AI response tidak valid. Silakan coba lagi."
            };
        }

        // Validate required fields
        if (!parsedData.consistencyScore ||
            !parsedData.depthLevel ||
            !parsedData.recommendation ||
            !parsedData.graphData) {
            return {
                error: "AI response tidak lengkap. Silakan coba lagi."
            };
        }

        return {
            success: true,
            data: parsedData
        };

    } catch (error) {
        console.error("AI Error:", error);

        // Log error details for debugging
        if (error instanceof Error) {
            console.error("Error Message:", error.message);
            console.error("Error Stack:", error.stack);
        }

        return {
            error: "AI sedang sibuk atau terjadi kesalahan. Coba lagi nanti."
        };
    }
}

// Helper function untuk get user analytics stats
export async function getUserAnalyticsStats() {
    try {
        const { userId } = await auth();
        if (!userId) return null;

        const { data: profile } = await supabase
            .from('profiles')
            .select('*')
            .eq('user_id', userId)
            .single();

        const { data: projects, error: projectsError } = await supabase
            .from('projects')
            .select('id, status, created_at')
            .eq('user_id', userId);

        if (projectsError) {
            console.error("Error fetching projects stats:", projectsError);
            return null;
        }

        const { data: insights, error: insightsError } = await supabase
            .from('insights')
            .select('id, created_at, projects!inner(user_id)')
            .eq('projects.user_id', userId);

        if (insightsError) {
            console.error("Error fetching insights stats:", insightsError);
            return null;
        }

        const stats = {
            level: profile?.level || 1,
            xp: profile?.xp || 0,
            gems: profile?.gems || 0,
            totalProjects: projects?.length || 0,
            activeProjects: projects?.filter(p => p.status === 'ongoing').length || 0,
            completedProjects: projects?.filter(p => p.status === 'completed').length || 0,
            totalInsights: insights?.length || 0,
            insightsThisWeek: insights?.filter(i => {
                const weekAgo = new Date();
                weekAgo.setDate(weekAgo.getDate() - 7);
                return new Date(i.created_at) > weekAgo;
            }).length || 0,
        };

        return stats;

    } catch (error) {
        console.error("Error in getUserAnalyticsStats:", error);
        return null;
    }
}
