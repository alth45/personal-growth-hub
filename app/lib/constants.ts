// app/lib/constants.ts
// Centralized constants untuk game economy & configuration

// XP Rewards untuk berbagai aksi
export const XP_REWARDS = {
    // Project Actions
    CREATE_PROJECT: 50,
    DELETE_PROJECT: -50,
    UPDATE_PROGRESS: 10,

    // Insight Actions
    ADD_INSIGHT: 30,
    QUICK_INSIGHT: 20,
    JOURNAL_INSIGHT: 50,
    TAG_SKILL: 20,

    // Quest & Missions
    COMPLETE_DAILY_QUEST: 100,
    COMPLETE_WEEKLY_QUEST: 300,
    COMPLETE_MONTHLY_QUEST: 1000,

    // Other Actions
    DAILY_LOGIN: 5,
    STREAK_BONUS: 25,
} as const;

// Level System Configuration
export const LEVEL_CONFIG = {
    XP_PER_LEVEL: 100,
    MAX_LEVEL: 100,
} as const;

// Gem Economy
export const GEM_PRICES = {
    GROWTH_REPORT: 5,
    DEEP_DIVE_ANALYSIS: 10,
    AI_MENTOR_SESSION: 15,
    CUSTOM_VISUALIZATION: 8,
} as const;

export const GEM_REWARDS = {
    DAILY_LOGIN: 1,
    WEEKLY_STREAK: 5,
    LEVEL_UP: 3,
    ACHIEVEMENT: 10,
} as const;

// Rate Limiting Configuration
export const RATE_LIMITS = {
    GROWTH_REPORT: {
        requests: 5,
        window: '1 m' as const,
    },
    AI_ANALYSIS: {
        requests: 10,
        window: '5 m' as const,
    },
} as const;

// Validation Rules
export const VALIDATION = {
    PROJECT_TITLE_MAX_LENGTH: 100,
    PROJECT_TITLE_MIN_LENGTH: 3,
    DESCRIPTION_MAX_LENGTH: 500,
    INSIGHT_TITLE_MAX_LENGTH: 150,
    INSIGHT_CONTENT_MAX_LENGTH: 5000,
    TAG_MAX_LENGTH: 30,
    MAX_TAGS_PER_INSIGHT: 5,
} as const;

// Feature Flags
export const FEATURES = {
    AI_ANALYTICS_ENABLED: true,
    GRAPH_VIEW_ENABLED: true,
    DARUMA_SYSTEM_ENABLED: true,
    SKILL_TREE_ENABLED: true,
} as const;
