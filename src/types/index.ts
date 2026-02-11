export interface Scene {
    id: string
    title: string
    category: string
    difficulty: number
    description: string
    background?: string
    key_challenges?: string[]
    evaluation_focus?: string[]
    support_modes?: ('single' | 'dialogue')[]
    ai_persona?: {
        role: string
        initial_emotion?: number
        triggers?: string[]
        calm_factors?: string[]
    }
    tags?: string[]
    metadata?: Record<string, any>
    created_at?: string
}

export interface PracticeSession {
    id: string
    user_id: string
    scene_id: string
    scene_title?: string
    scene_category?: string
    mode: 'single' | 'dialogue'
    user_content: string
    dialogue_history?: DialogueMessage[]
    scores?: {
        structure: number
        content: number
        tone: number
        adaptability?: number
        creativity: number
        overall: number
    }
    feedback?: {
        strengths: string[]
        improvements: string[]
        suggestions: string[]
    }
    duration: number
    word_count: number
    attempt_number: number
    created_at: string
}

export interface DialogueMessage {
    role: 'user' | 'ai'
    content: string
    timestamp: number
}

export interface WeeklyReport {
    id: string
    user_id: string
    week_start: string
    week_end: string
    stats: {
        total_sessions: number
        total_duration: number
        avg_score: number
        completion_rate: number
    }
    analysis: {
        top_categories: CategoryPerformance[]
        weak_areas: WeakArea[]
        improvement_trend: number
        consistency_score: number
    }
    recommendations: {
        next_week_focus: string[]
        recommended_scenes: Scene[]
        target_frequency: number
        difficulty_adjustment: number
    }
    created_at: string
}

export interface CategoryPerformance {
    category: string
    session_count: number
    avg_score: number
    improvement: number
}

export interface WeakArea {
    category: string
    avg_score: number
    main_issues: string[]
    recommended_focus: string[]
}

export interface UserStats {
    total_sessions: number
    total_duration: number
    avg_score: number
    avg_word_count: number
    unique_scenes: number
    current_streak: number
    best_category: string
    categoryStats: CategoryPerformance[]
}

export interface UserPreferences {
    user_id: string
    target_categories: string[]
    practice_frequency: number
    session_duration: number
    preferred_mode: 'single' | 'dialogue'
    difficulty_level: number
}
