import Database from 'better-sqlite3'
import path from 'path'
import fs from 'fs'

// 确保数据目录存在
const dataDir = path.join(process.cwd(), 'data')
if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true })
}

const dbPath = path.join(dataDir, 'practice.db')

// 创建数据库连接
const db = new Database(dbPath)

// 启用 WAL 模式（提高并发性能）
db.pragma('journal_mode = WAL')
db.pragma('foreign_keys = ON')

console.log('✅ 数据库连接成功')
console.log('📁 数据库路径:', dbPath)
console.log('🎯 使用纯 JavaScript 向量实现（无需 native 扩展）')

export default db

// 导出标志
export const isVectorEnabled = true
export const vectorImplementation = 'pure-js'
