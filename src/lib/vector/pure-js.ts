import db from '../db'

/**
 * 纯 JavaScript 实现的向量存储和搜索
 * 不依赖任何 native 扩展
 */

/**
 * 创建向量存储表
 */
export function createVectorTable(tableName: string) {
    try {
        db.exec(`
      CREATE TABLE IF NOT EXISTS ${tableName}_vectors (
        id TEXT PRIMARY KEY,
        vector TEXT NOT NULL,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
      );
      
      CREATE INDEX IF NOT EXISTS idx_${tableName}_vectors_id 
      ON ${tableName}_vectors(id);
    `)
        console.log(`✅ 创建向量表: ${tableName}_vectors`)
    } catch (error) {
        console.error(`❌ 创建向量表失败: ${tableName}_vectors`, error)
        throw error
    }
}

/**
 * 存储向量
 */
export function storeVector(tableName: string, id: string, vector: number[]): void {
    try {
        const stmt = db.prepare(`
      INSERT OR REPLACE INTO ${tableName}_vectors (id, vector)
      VALUES (?, ?)
    `)
        stmt.run(id, JSON.stringify(vector))
    } catch (error) {
        console.error(`存储向量失败 (table: ${tableName}, id: ${id}):`, error)
        throw error
    }
}

/**
 * 获取向量
 */
export function getVector(tableName: string, id: string): number[] | null {
    try {
        const row = db.prepare(`
      SELECT vector FROM ${tableName}_vectors WHERE id = ?
    `).get(id) as { vector: string } | undefined

        return row ? JSON.parse(row.vector) : null
    } catch (error) {
        console.error(`获取向量失败 (table: ${tableName}, id: ${id}):`, error)
        return null
    }
}

/**
 * 余弦相似度计算
 */
export function cosineSimilarity(vecA: number[], vecB: number[]): number {
    if (vecA.length !== vecB.length) {
        throw new Error(`向量维度不匹配: ${vecA.length} vs ${vecB.length}`)
    }

    let dotProduct = 0
    let normA = 0
    let normB = 0

    for (let i = 0; i < vecA.length; i++) {
        dotProduct += vecA[i] * vecB[i]
        normA += vecA[i] * vecA[i]
        normB += vecB[i] * vecB[i]
    }

    if (normA === 0 || normB === 0) return 0

    return dotProduct / (Math.sqrt(normA) * Math.sqrt(normB))
}

/**
 * 欧氏距离计算
 */
export function euclideanDistance(vecA: number[], vecB: number[]): number {
    if (vecA.length !== vecB.length) {
        throw new Error(`向量维度不匹配: ${vecA.length} vs ${vecB.length}`)
    }

    let sum = 0
    for (let i = 0; i < vecA.length; i++) {
        const diff = vecA[i] - vecB[i]
        sum += diff * diff
    }

    return Math.sqrt(sum)
}

/**
 * 向量搜索
 */
export function searchVectors(
    tableName: string,
    queryVector: number[],
    options: {
        limit?: number
        minSimilarity?: number
        metric?: 'cosine' | 'euclidean'
    } = {}
): Array<{ id: string; similarity: number; distance: number }> {
    const { limit = 10, minSimilarity = 0, metric = 'cosine' } = options

    try {
        // 获取所有向量
        const rows = db.prepare(`
      SELECT id, vector FROM ${tableName}_vectors
    `).all() as Array<{ id: string; vector: string }>

        if (rows.length === 0) {
            console.warn(`⚠️  向量表 ${tableName}_vectors 为空`)
            return []
        }

        // 计算相似度/距离
        const results = rows
            .map(row => {
                try {
                    const vector = JSON.parse(row.vector) as number[]

                    let similarity: number
                    let distance: number

                    if (metric === 'cosine') {
                        similarity = cosineSimilarity(queryVector, vector)
                        distance = 1 - similarity
                    } else {
                        distance = euclideanDistance(queryVector, vector)
                        similarity = 1 / (1 + distance)
                    }

                    return { id: row.id, similarity, distance }
                } catch (error) {
                    console.error(`解析向量失败 (ID: ${row.id}):`, error)
                    return null
                }
            })
            .filter((r): r is NonNullable<typeof r> => r !== null)
            .filter(r => r.similarity >= minSimilarity)
            .sort((a, b) => b.similarity - a.similarity)
            .slice(0, limit)

        return results
    } catch (error) {
        console.error(`向量搜索失败 (table: ${tableName}):`, error)
        return []
    }
}

/**
 * 批量插入向量
 */
export function batchStoreVectors(
    tableName: string,
    vectors: Array<{ id: string; vector: number[] }>
): void {
    const stmt = db.prepare(`
    INSERT OR REPLACE INTO ${tableName}_vectors (id, vector)
    VALUES (?, ?)
  `)

    const transaction = db.transaction((items: typeof vectors) => {
        for (const item of items) {
            stmt.run(item.id, JSON.stringify(item.vector))
        }
    })

    try {
        transaction(vectors)
        console.log(`✅ 批量插入 ${vectors.length} 个向量到 ${tableName}_vectors`)
    } catch (error) {
        console.error(`批量插入向量失败 (table: ${tableName}):`, error)
        throw error
    }
}

/**
 * 删除向量
 */
export function deleteVector(tableName: string, id: string): void {
    try {
        db.prepare(`DELETE FROM ${tableName}_vectors WHERE id = ?`).run(id)
    } catch (error) {
        console.error(`删除向量失败 (table: ${tableName}, id: ${id}):`, error)
    }
}

/**
 * 清空向量表
 */
export function clearVectorTable(tableName: string): void {
    try {
        db.exec(`DELETE FROM ${tableName}_vectors`)
        console.log(`✅ 清空向量表: ${tableName}_vectors`)
    } catch (error) {
        console.error(`清空向量表失败 (table: ${tableName}):`, error)
    }
}

/**
 * 获取向量表统计信息
 */
export function getVectorStats(tableName: string): {
    count: number
    total_size: number
    avg_size: number
} {
    try {
        const stats = db.prepare(`
      SELECT 
        COUNT(*) as count,
        SUM(LENGTH(vector)) as total_size,
        AVG(LENGTH(vector)) as avg_size
      FROM ${tableName}_vectors
    `).get() as { count: number; total_size: number; avg_size: number }

        return stats
    } catch (error) {
        console.error(`获取向量统计失败 (table: ${tableName}):`, error)
        return { count: 0, total_size: 0, avg_size: 0 }
    }
}

/**
 * 检查向量表是否存在
 */
export function vectorTableExists(tableName: string): boolean {
    try {
        const result = db.prepare(`
      SELECT name FROM sqlite_master 
      WHERE type='table' AND name=?
    `).get(`${tableName}_vectors`)

        return result !== undefined
    } catch (error) {
        return false
    }
}
