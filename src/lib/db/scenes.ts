import db from './index'
import { nanoid } from 'nanoid'
import { generateEmbedding } from '../ai/embeddings'
import { storeVector, searchVectors } from '../vector/pure-js'

export interface Scene {
  id: string
  title: string
  category: string
  difficulty: number
  description: string
  background?: string
  key_challenges?: string[]
  evaluation_focus?: string[]
  support_modes?: string[]
  ai_persona?: any
  tags?: string[]
  metadata?: any
}

/**
 * 添加场景（使用纯 JS 向量）
 */
export async function addScene(scene: Omit<Scene, 'id'>) {
  const id = nanoid()

  const sceneData = {
    id,
    title: scene.title,
    category: scene.category,
    difficulty: scene.difficulty,
    description: scene.description,
    background: scene.background || '',
    key_challenges: JSON.stringify(scene.key_challenges || []),
    evaluation_focus: JSON.stringify(scene.evaluation_focus || []),
    support_modes: JSON.stringify(scene.support_modes || ['single']),
    ai_persona: JSON.stringify(scene.ai_persona || {}),
    tags: JSON.stringify(scene.tags || []),
    metadata: JSON.stringify(scene.metadata || {})
  }

  // 插入关系数据
  const insertScene = db.prepare(`
    INSERT INTO scenes (
      id, title, category, difficulty, description, background,
      key_challenges, evaluation_focus, support_modes, ai_persona, tags, metadata
    ) VALUES (
      @id, @title, @category, @difficulty, @description, @background,
      @key_challenges, @evaluation_focus, @support_modes, @ai_persona, @tags, @metadata
    )
  `)
  insertScene.run(sceneData)

  // 生成并插入向量（纯 JS 实现）
  const textForEmbedding = `${scene.title} ${scene.description} ${scene.tags?.join(' ') || ''}`
  const embedding = await generateEmbedding(textForEmbedding)
  storeVector('scenes', id, embedding)

  console.log(`✅ 添加场景: ${scene.title} (ID: ${id})`)

  return id
}

/**
 * 获取场景
 */
export function getScene(id: string): Scene | null {
  const scene = db.prepare('SELECT * FROM scenes WHERE id = ?').get(id) as any

  if (!scene) return null

  return parseScene(scene)
}

/**
 * 获取所有场景
 */
export function getAllScenes(filters?: {
  category?: string
  difficulty?: number
  limit?: number
}): Scene[] {
  let query = 'SELECT * FROM scenes WHERE 1=1'
  const params: any[] = []

  if (filters?.category) {
    query += ' AND category = ?'
    params.push(filters.category)
  }

  if (filters?.difficulty) {
    query += ' AND difficulty = ?'
    params.push(filters.difficulty)
  }

  query += ' ORDER BY created_at DESC'

  if (filters?.limit) {
    query += ' LIMIT ?'
    params.push(filters.limit)
  }

  const scenes = db.prepare(query).all(...params) as any[]

  return scenes.map(scene => parseScene(scene))
}

/**
 * 向量搜索场景（纯 JS 实现）
 */
export async function searchScenesByVector(
  query: string,
  options: {
    limit?: number
    category?: string
    minDifficulty?: number
    maxDifficulty?: number
    excludeIds?: string[]
  } = {}
) {
  const { limit = 5, category, minDifficulty, maxDifficulty, excludeIds = [] } = options

  try {
    // 生成查询向量
    const queryEmbedding = await generateEmbedding(query)

    // 使用纯 JS 向量搜索
    const vectorResults = searchVectors('scenes', queryEmbedding, {
      limit: limit * 3, // 多取一些，后面再过滤
      minSimilarity: 0.3
    })

    // 获取场景详情并应用过滤器
    const results = vectorResults
      .map(result => {
        const scene = getScene(result.id)
        if (!scene) return null

        // 应用过滤器
        if (category && scene.category !== category) return null
        if (minDifficulty && scene.difficulty < minDifficulty) return null
        if (maxDifficulty && scene.difficulty > maxDifficulty) return null
        if (excludeIds.includes(scene.id)) return null

        return {
          scene,
          distance: result.distance,
          similarity: result.similarity
        }
      })
      .filter((r): r is NonNullable<typeof r> => r !== null)
      .slice(0, limit)

    return results
  } catch (error) {
    console.error('向量搜索失败，降级为关键词搜索:', error)

    // 降级为简单的 SQL LIKE 搜索
    return fallbackSearch(query, options)
  }
}

/**
 * 降级搜索（关键词匹配）
 */
function fallbackSearch(
  query: string,
  options: {
    limit?: number
    category?: string
    minDifficulty?: number
    maxDifficulty?: number
    excludeIds?: string[]
  }
) {
  const { limit = 5, category, minDifficulty, maxDifficulty, excludeIds = [] } = options

  let sql = `
    SELECT * FROM scenes
    WHERE (title LIKE ? OR description LIKE ? OR tags LIKE ?)
  `
  const params: any[] = [`%${query}%`, `%${query}%`, `%${query}%`]

  if (category) {
    sql += ' AND category = ?'
    params.push(category)
  }

  if (minDifficulty) {
    sql += ' AND difficulty >= ?'
    params.push(minDifficulty)
  }

  if (maxDifficulty) {
    sql += ' AND difficulty <= ?'
    params.push(maxDifficulty)
  }

  if (excludeIds.length > 0) {
    sql += ` AND id NOT IN (${excludeIds.map(() => '?').join(',')})`
    params.push(...excludeIds)
  }

  sql += ' ORDER BY difficulty LIMIT ?'
  params.push(limit)

  const scenes = db.prepare(sql).all(...params) as any[]

  return scenes.map(scene => ({
    scene: parseScene(scene),
    distance: 0.5,
    similarity: 0.5
  }))
}

/**
 * 获取随机场景
 */
export function getRandomScene(options: {
  categories?: string[]
  difficulty?: number
  excludeIds?: string[]
} = {}): Scene | null {
  const { categories, difficulty, excludeIds = [] } = options

  let query = 'SELECT * FROM scenes WHERE 1=1'
  const params: any[] = []

  if (categories && categories.length > 0) {
    query += ` AND category IN (${categories.map(() => '?').join(',')})`
    params.push(...categories)
  }

  if (difficulty) {
    query += ' AND difficulty = ?'
    params.push(difficulty)
  }

  if (excludeIds.length > 0) {
    query += ` AND id NOT IN (${excludeIds.map(() => '?').join(',')})`
    params.push(...excludeIds)
  }

  query += ' ORDER BY RANDOM() LIMIT 1'

  const scene = db.prepare(query).get(...params) as any

  if (!scene) return null

  return parseScene(scene)
}

/**
 * 获取场景统计
 */
export function getSceneStats() {
  const stats = db.prepare(`
    SELECT
      COUNT(*) as total,
      COUNT(DISTINCT category) as categories,
      AVG(difficulty) as avg_difficulty,
      MIN(difficulty) as min_difficulty,
      MAX(difficulty) as max_difficulty
    FROM scenes
  `).get() as any

  const categoryStats = db.prepare(`
    SELECT
      category,
      COUNT(*) as count,
      AVG(difficulty) as avg_difficulty
    FROM scenes
    GROUP BY category
    ORDER BY count DESC
  `).all() as any[]

  return {
    ...stats,
    categoryStats
  }
}

/**
 * 解析场景数据
 */
function parseScene(scene: any): Scene {
  return {
    ...scene,
    key_challenges: JSON.parse(scene.key_challenges || '[]'),
    evaluation_focus: JSON.parse(scene.evaluation_focus || '[]'),
    support_modes: JSON.parse(scene.support_modes || '["single"]'),
    ai_persona: JSON.parse(scene.ai_persona || '{}'),
    tags: JSON.parse(scene.tags || '[]'),
    metadata: JSON.parse(scene.metadata || '{}')
  }
}

/**
 * 批量导入场景
 */
export async function batchImportScenes(scenes: Omit<Scene, 'id'>[]) {
  console.log(`📥 开始批量导入 ${scenes.length} 个场景...`)

  let successCount = 0
  let failCount = 0

  for (const scene of scenes) {
    try {
      await addScene(scene)
      successCount++
    } catch (error: any) {
      console.error(`❌ 导入失败: ${scene.title}`, error.message)
      failCount++
    }
  }

  console.log(`✅ 导入完成: 成功 ${successCount}, 失败 ${failCount}`)

  return { successCount, failCount }
}

/**
 * 删除场景
 */
export function deleteScene(id: string) {
  // 删除关系数据
  db.prepare('DELETE FROM scenes WHERE id = ?').run(id)

  // 删除向量数据
  db.prepare('DELETE FROM scenes_vectors WHERE id = ?').run(id)

  console.log(`✅ 删除场景: ${id}`)
}

/**
 * 更新场景
 */
export async function updateScene(id: string, updates: Partial<Omit<Scene, 'id'>>) {
  const existing = getScene(id)
  if (!existing) {
    throw new Error(`场景不存在: ${id}`)
  }

  const updatedScene = { ...existing, ...updates }

  const sceneData = {
    title: updatedScene.title,
    category: updatedScene.category,
    difficulty: updatedScene.difficulty,
    description: updatedScene.description,
    background: updatedScene.background || '',
    key_challenges: JSON.stringify(updatedScene.key_challenges || []),
    evaluation_focus: JSON.stringify(updatedScene.evaluation_focus || []),
    support_modes: JSON.stringify(updatedScene.support_modes || ['single']),
    ai_persona: JSON.stringify(updatedScene.ai_persona || {}),
    tags: JSON.stringify(updatedScene.tags || []),
    metadata: JSON.stringify(updatedScene.metadata || {})
  }

  // 更新关系数据
  db.prepare(`
    UPDATE scenes SET
      title = @title,
      category = @category,
      difficulty = @difficulty,
      description = @description,
      background = @background,
      key_challenges = @key_challenges,
      evaluation_focus = @evaluation_focus,
      support_modes = @support_modes,
      ai_persona = @ai_persona,
      tags = @tags,
      metadata = @metadata,
      updated_at = CURRENT_TIMESTAMP
    WHERE id = @id
  `).run({ id, ...sceneData })

  // 更新向量
  const textForEmbedding = `${updatedScene.title} ${updatedScene.description} ${updatedScene.tags?.join(' ') || ''}`
  const embedding = await generateEmbedding(textForEmbedding)
  storeVector('scenes', id, embedding)

  console.log(`✅ 更新场景: ${id}`)
}
