import db from './index'
import { nanoid } from 'nanoid'
import { generateEmbedding } from '../ai/embeddings'
import { storeVector, searchVectors } from '../vector/pure-js'
import { getScene } from './scenes'

export interface PracticeSession {
  id: string
  user_id: string
  scene_id: string
  scene_title?: string
  scene_category?: string
  mode: 'single' | 'dialogue'
  user_content: string
  dialogue_history?: any[]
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

/**
 * 添加练习记录
 */
export async function addPracticeSession(session: Omit<PracticeSession, 'id' | 'created_at'>) {
  const id = nanoid()

  // 确保用户存在
  db.prepare(`
    INSERT OR IGNORE INTO users (id, name)
    VALUES (?, ?)
  `).run(session.user_id, session.user_id)

  // 验证场景存在
  const sceneExists = db.prepare(`
    SELECT id FROM scenes WHERE id = ?
  `).get(session.scene_id)

  if (!sceneExists) {
    throw new Error(`场景不存在: ${session.scene_id}`)
  }

  // 计算尝试次数
  const attemptNumber = db.prepare(`
    SELECT COUNT(*) as count
    FROM practice_sessions
    WHERE user_id = ? AND scene_id = ?
  `).get(session.user_id, session.scene_id) as { count: number }

  const sessionData = {
    id,
    user_id: session.user_id,
    scene_id: session.scene_id,
    mode: session.mode,
    user_content: session.user_content,
    dialogue_history: JSON.stringify(session.dialogue_history || []),
    score_structure: session.scores?.structure ?? null,
    score_content: session.scores?.content ?? null,
    score_tone: session.scores?.tone ?? null,
    score_adaptability: session.scores?.adaptability ?? null,
    score_creativity: session.scores?.creativity ?? null,
    score_overall: session.scores?.overall ?? null,
    feedback_strengths: JSON.stringify(session.feedback?.strengths || []),
    feedback_improvements: JSON.stringify(session.feedback?.improvements || []),
    feedback_suggestions: JSON.stringify(session.feedback?.suggestions || []),
    duration: session.duration,
    word_count: session.word_count,
    attempt_number: attemptNumber.count + 1
  }

  // 插入关系数据
  const insert = db.prepare(`
    INSERT INTO practice_sessions (
      id, user_id, scene_id, mode, user_content, dialogue_history,
      score_structure, score_content, score_tone, score_adaptability, score_creativity, score_overall,
      feedback_strengths, feedback_improvements, feedback_suggestions,
      duration, word_count, attempt_number
    ) VALUES (
      @id, @user_id, @scene_id, @mode, @user_content, @dialogue_history,
      @score_structure, @score_content, @score_tone, @score_adaptability, @score_creativity, @score_overall,
      @feedback_strengths, @feedback_improvements, @feedback_suggestions,
      @duration, @word_count, @attempt_number
    )
  `)
  insert.run(sessionData)

  // 生成并插入向量（纯 JS 实现）
  const embedding = await generateEmbedding(session.user_content)
  storeVector('sessions', id, embedding)

  console.log(`✅ 添加练习记录: ${id}`)

  return id
}

/**
 * 获取用户练习记录
 */
export function getUserSessions(
  userId: string,
  options: {
    limit?: number
    sceneId?: string
    startDate?: string
    endDate?: string
  } = {}
): PracticeSession[] {
  let query = `
    SELECT s.*, sc.title as scene_title, sc.category as scene_category
    FROM practice_sessions s
    JOIN scenes sc ON sc.id = s.scene_id
    WHERE s.user_id = ?
  `
  const params: any[] = [userId]

  if (options.sceneId) {
    query += ' AND s.scene_id = ?'
    params.push(options.sceneId)
  }

  if (options.startDate) {
    query += ' AND s.created_at >= ?'
    params.push(options.startDate)
  }

  if (options.endDate) {
    query += ' AND s.created_at <= ?'
    params.push(options.endDate)
  }

  query += ' ORDER BY s.created_at DESC'

  if (options.limit) {
    query += ' LIMIT ?'
    params.push(options.limit)
  }

  const sessions = db.prepare(query).all(...params) as any[]

  return sessions.map(s => ({
    ...s,
    dialogue_history: JSON.parse(s.dialogue_history || '[]'),
    scores: s.score_overall ? {
      structure: s.score_structure,
      content: s.score_content,
      tone: s.score_tone,
      adaptability: s.score_adaptability,
      creativity: s.score_creativity,
      overall: s.score_overall
    } : undefined,
    feedback: s.feedback_strengths ? {
      strengths: JSON.parse(s.feedback_strengths || '[]'),
      improvements: JSON.parse(s.feedback_improvements || '[]'),
      suggestions: JSON.parse(s.feedback_suggestions || '[]')
    } : undefined
  }))
}

/**
 * 分析用户弱点场景
 */
export async function analyzeUserWeaknesses(
  userId: string,
  options: {
    recentDays?: number
    scoreThreshold?: number
  } = {}
) {
  const { recentDays = 30, scoreThreshold = 70 } = options

  // 获取近期低分记录
  const weakSessions = db.prepare(`
    SELECT
      s.*,
      sc.category,
      sc.title
    FROM practice_sessions s
    JOIN scenes sc ON sc.id = s.scene_id
    WHERE s.user_id = ?
      AND s.score_overall < ?
      AND s.created_at >= datetime('now', '-' || ? || ' days')
    ORDER BY s.created_at DESC
  `).all(userId, scoreThreshold, recentDays) as any[]

  if (weakSessions.length === 0) {
    return {
      weakCategories: [],
      recommendedScenes: []
    }
  }

  // 统计弱点类别
  const categoryMap = new Map<string, { scores: number[]; count: number }>()
  weakSessions.forEach(s => {
    const category = s.category
    if (!category) return

    const current = categoryMap.get(category) || { scores: [], count: 0 }
    current.scores.push(s.score_overall || 0)
    current.count++
    categoryMap.set(category, current)
  })

  const weakCategories = Array.from(categoryMap.entries())
    .map(([category, data]) => ({
      category,
      avgScore: Math.round((data.scores.reduce((a, b) => a + b, 0) / data.count) * 10) / 10,
      sessionCount: data.count
    }))
    .sort((a, b) => a.avgScore - b.avgScore)

  // 推荐场景（基于弱点类别）
  const recommendedScenes: any[] = []
  if (weakCategories.length > 0) {
    const weakestCategory = weakCategories[0].category
    const scenes = db.prepare(`
      SELECT * FROM scenes 
      WHERE category = ?
      ORDER BY difficulty ASC
      LIMIT 5
    `).all(weakestCategory) as any[]

    scenes.forEach(scene => {
      recommendedScenes.push({
        ...scene,
        key_challenges: JSON.parse(scene.key_challenges || '[]'),
        evaluation_focus: JSON.parse(scene.evaluation_focus || '[]'),
        support_modes: JSON.parse(scene.support_modes || '["single"]'),
        tags: JSON.parse(scene.tags || '[]')
      })
    })
  }

  return {
    weakCategories: weakCategories.slice(0, 3),
    recommendedScenes
  }
}

/**
 * 获取用户统计数据
 */
export function getUserStats(userId: string, startDate?: string, endDate?: string) {
  let dateFilter = ''
  const params: any[] = [userId]

  if (startDate && endDate) {
    dateFilter = 'AND created_at BETWEEN ? AND ?'
    params.push(startDate, endDate)
  }

  const stats = db.prepare(`
    SELECT
      COUNT(*) as total_sessions,
      SUM(duration) as total_duration,
      AVG(score_overall) as avg_score,
      AVG(word_count) as avg_word_count,
      COUNT(DISTINCT scene_id) as unique_scenes
    FROM practice_sessions
    WHERE user_id = ? ${dateFilter}
  `).get(...params) as any

  const categoryStats = db.prepare(`
    SELECT
      sc.category,
      COUNT(*) as count,
      AVG(s.score_overall) as avg_score
    FROM practice_sessions s
    JOIN scenes sc ON sc.id = s.scene_id
    WHERE s.user_id = ? ${dateFilter}
    GROUP BY sc.category
    ORDER BY avg_score DESC
  `).all(...params) as any[]

  return {
    total_sessions: stats.total_sessions || 0,
    total_duration: stats.total_duration || 0,
    avg_score: stats.avg_score || 0,
    avg_word_count: stats.avg_word_count || 0,
    unique_scenes: stats.unique_scenes || 0,
    categoryStats: categoryStats.map(cat => ({
      category: cat.category,
      session_count: cat.count,
      avg_score: cat.avg_score || 0,
      improvement: 0
    }))
  }
}
