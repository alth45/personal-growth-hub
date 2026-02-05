"use server"
import { supabase } from '../lib/supabase';
import { auth } from '@clerk/nextjs/server';
import { revalidatePath } from 'next/cache';
import { addXp } from './projects';

// --- DECKS ---
export async function getDecks() {
    const { userId } = await auth();
    if (!userId) return [];

    // Kita join untuk hitung jumlah kartu
    const { data } = await supabase
        .from('decks')
        .select('*, flashcards(count)')
        .eq('user_id', userId)
        .order('created_at', { ascending: false });

    return data || [];
}

// src/app/actions/memory.ts

export async function createDeck(title: string, description: string) {
    const { userId } = await auth();
    if (!userId) return { success: false, message: "User not authenticated" };

    // Tambahkan return error biar ketahuan di console
    const { error } = await supabase
        .from('decks')
        .insert({
            user_id: userId, // Pastikan ini string dari Clerk
            title,
            description
        });

    if (error) {
        console.error("Gagal Bikin Deck:", error.message); // Cek Terminal VSCode lu pas error
        return { success: false, message: error.message };
    }

    revalidatePath('/memory');
    return { success: true };
}

export async function deleteDeck(id: string) {
    const { userId } = await auth();
    if (!userId) return { success: false, message: 'Unauthorized' };

    const { error } = await supabase
        .from('decks')
        .delete()
        .eq('id', id)
        .eq('user_id', userId);

    if (error) return { success: false, message: error.message };

    revalidatePath('/memory');
    return { success: true };
}

// --- CARDS ---
export async function getCards(deckId: string) {
    const { data } = await supabase
        .from('flashcards')
        .select('*')
        .eq('deck_id', deckId)
        .order('created_at', { ascending: true });
    return data || [];
}

export async function addCard(deckId: string, front: string, back: string) {
    await supabase.from('flashcards').insert({ deck_id: deckId, front, back });
    revalidatePath('/memory');
}

export async function toggleMastery(cardId: string, currentStatus: boolean) {
    const { userId } = await auth();
    await supabase.from('flashcards').update({ is_mastered: !currentStatus }).eq('id', cardId);

    // Kalau hafal, kasih XP dikit
    if (!currentStatus && userId) await addXp(userId, 5);

    revalidatePath('/memory');
}

export async function updateDeck(id: string, title: string) {
    const { userId } = await auth();
    if (!userId) return { success: false, message: 'Unauthorized' };

    const { error } = await supabase
        .from('decks')
        .update({ title })
        .eq('id', id)
        .eq('user_id', userId); // Pastikan cuma bisa edit punya sendiri

    if (error) return { success: false, message: error.message };

    revalidatePath('/memory');
    return { success: true };
}


