"use server"
import { GoogleGenerativeAI } from "@google/generative-ai";

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY!);

export async function analyzeProgress(insights: string[], title: string) {
    const model = genAI.getGenerativeModel({ model: "gemini-pro" });

    const prompt = `
    Saya sedang mengerjakan proyek: ${title}.
    Berikut adalah kumpulan ide dan pembelajaran yang saya catat:
    ${insights.join("\n- ")}
    
    Tolong berikan:
    1. Ringkasan singkat perkembangan saya.
    2. Satu saran langkah selanjutnya yang konkret.
    3. Kalimat motivasi singkat ala bro-to-bro.
    Gunakan bahasa Indonesia yang santai tapi profesional.
  `;

    const result = await model.generateContent(prompt);
    const response = await result.response;
    return response.text();
}