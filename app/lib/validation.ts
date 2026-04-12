// app/lib/validation.ts
// Input validation utilities

import { VALIDATION } from './constants';

// Validation Result Type
type ValidationResult = {
    isValid: boolean;
    error?: string;
};

// Project Title Validation
export function validateProjectTitle(title: string): ValidationResult {
    if (!title || title.trim() === '') {
        return { isValid: false, error: 'Judul project tidak boleh kosong' };
    }

    const trimmedTitle = title.trim();

    if (trimmedTitle.length < VALIDATION.PROJECT_TITLE_MIN_LENGTH) {
        return {
            isValid: false,
            error: `Judul project minimal ${VALIDATION.PROJECT_TITLE_MIN_LENGTH} karakter`
        };
    }

    if (trimmedTitle.length > VALIDATION.PROJECT_TITLE_MAX_LENGTH) {
        return {
            isValid: false,
            error: `Judul project maksimal ${VALIDATION.PROJECT_TITLE_MAX_LENGTH} karakter`
        };
    }

    // Check for potentially malicious characters
    const dangerousChars = /<script|javascript:|onerror=/i;
    if (dangerousChars.test(trimmedTitle)) {
        return { isValid: false, error: 'Judul mengandung karakter yang tidak diizinkan' };
    }

    return { isValid: true };
}

// Description Validation
export function validateDescription(description: string): ValidationResult {
    const trimmedDesc = description.trim();

    if (trimmedDesc.length > VALIDATION.DESCRIPTION_MAX_LENGTH) {
        return {
            isValid: false,
            error: `Deskripsi maksimal ${VALIDATION.DESCRIPTION_MAX_LENGTH} karakter`
        };
    }

    return { isValid: true };
}

// Insight Title Validation
export function validateInsightTitle(title: string): ValidationResult {
    if (!title || title.trim() === '') {
        return { isValid: false, error: 'Judul insight tidak boleh kosong' };
    }

    const trimmedTitle = title.trim();

    if (trimmedTitle.length > VALIDATION.INSIGHT_TITLE_MAX_LENGTH) {
        return {
            isValid: false,
            error: `Judul insight maksimal ${VALIDATION.INSIGHT_TITLE_MAX_LENGTH} karakter`
        };
    }

    return { isValid: true };
}

// Insight Content Validation
export function validateInsightContent(content: string): ValidationResult {
    if (!content || content.trim() === '') {
        return { isValid: false, error: 'Konten insight tidak boleh kosong' };
    }

    const trimmedContent = content.trim();

    if (trimmedContent.length > VALIDATION.INSIGHT_CONTENT_MAX_LENGTH) {
        return {
            isValid: false,
            error: `Konten insight maksimal ${VALIDATION.INSIGHT_CONTENT_MAX_LENGTH} karakter`
        };
    }

    return { isValid: true };
}

// Tags Validation
export function validateTags(tags: string[]): ValidationResult {
    if (tags.length > VALIDATION.MAX_TAGS_PER_INSIGHT) {
        return {
            isValid: false,
            error: `Maksimal ${VALIDATION.MAX_TAGS_PER_INSIGHT} tags per insight`
        };
    }

    for (const tag of tags) {
        const trimmedTag = tag.trim();

        if (trimmedTag.length === 0) {
            return { isValid: false, error: 'Tag tidak boleh kosong' };
        }

        if (trimmedTag.length > VALIDATION.TAG_MAX_LENGTH) {
            return {
                isValid: false,
                error: `Tag maksimal ${VALIDATION.TAG_MAX_LENGTH} karakter`
            };
        }

        // Check for special characters in tags
        const validTagPattern = /^[a-zA-Z0-9\s-_]+$/;
        if (!validTagPattern.test(trimmedTag)) {
            return {
                isValid: false,
                error: 'Tag hanya boleh mengandung huruf, angka, spasi, dash, dan underscore'
            };
        }
    }

    return { isValid: true };
}

// URL Validation
export function validateURL(url: string): ValidationResult {
    if (!url || url.trim() === '') {
        return { isValid: false, error: 'URL tidak boleh kosong' };
    }

    try {
        const urlObj = new URL(url);

        // Only allow http and https protocols
        if (!['http:', 'https:'].includes(urlObj.protocol)) {
            return { isValid: false, error: 'URL harus menggunakan protocol HTTP atau HTTPS' };
        }

        return { isValid: true };
    } catch {
        return { isValid: false, error: 'URL tidak valid' };
    }
}

// Email Validation
export function validateEmail(email: string): ValidationResult {
    if (!email || email.trim() === '') {
        return { isValid: false, error: 'Email tidak boleh kosong' };
    }

    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailPattern.test(email)) {
        return { isValid: false, error: 'Format email tidak valid' };
    }

    return { isValid: true };
}

// Number Range Validation
export function validateNumberRange(
    value: number,
    min: number,
    max: number,
    fieldName: string = 'Nilai'
): ValidationResult {
    if (isNaN(value)) {
        return { isValid: false, error: `${fieldName} harus berupa angka` };
    }

    if (value < min) {
        return { isValid: false, error: `${fieldName} minimal ${min}` };
    }

    if (value > max) {
        return { isValid: false, error: `${fieldName} maksimal ${max}` };
    }

    return { isValid: true };
}

// Sanitize String (remove dangerous characters)
export function sanitizeString(input: string): string {
    return input
        .trim()
        .replace(/<script/gi, '')
        .replace(/javascript:/gi, '')
        .replace(/onerror=/gi, '')
        .replace(/onclick=/gi, '');
}

// Sanitize Tags Array
export function sanitizeTags(tags: string[]): string[] {
    return tags
        .map(tag => tag.trim().toLowerCase())
        .filter(tag => tag.length > 0)
        .filter((tag, index, self) => self.indexOf(tag) === index) // Remove duplicates
        .slice(0, VALIDATION.MAX_TAGS_PER_INSIGHT); // Limit to max tags
}
