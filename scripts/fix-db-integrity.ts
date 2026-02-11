import db from '../src/lib/db'
import { nanoid } from 'nanoid'

console.log('🔧 修复数据库完整性...\n')

// 1. 确保 default-user 存在
console.log('1️⃣ 检查默认用户...')
const defaultUser = db.prepare('SELECT id FROM users WHERE id = ?').get('default-user')

if (!defaultUser) {
    console.log('   创建默认用户...')
    db.prepare(`
    INSERT INTO users (id, name, email)
    VALUES (?, ?, ?)
  `).run('default-user', '默认用户', 'default@example.com')
    console.log('   ✅ 默认用户已创建')
} else {
    console.log('   ✅ 默认用户已存在')
}

// 2. 为所有练习记录创建对应的用户
console.log('\n2️⃣ 检查练习记录中的用户...')
const uniqueUserIds = db.prepare(`
  SELECT DISTINCT user_id FROM practice_sessions
`).all() as { user_id: string }[]

let createdUsers = 0
uniqueUserIds.forEach(({ user_id }) => {
    const exists = db.prepare('SELECT id FROM users WHERE id = ?').get(user_id)
    if (!exists) {
        db.prepare(`
      INSERT INTO users (id, name)
      VALUES (?, ?)
    `).run(user_id, `用户 ${user_id}`)
        createdUsers++
    }
})

console.log(`   ✅ 创建了 ${createdUsers} 个缺失的用户`)

// 3. 删除场景不存在的练习记录
console.log('\n3️⃣ 清理无效的练习记录...')
const invalidSessions = db.prepare(`
  SELECT ps.id, ps.scene_id
  FROM practice_sessions ps
  LEFT JOIN scenes sc ON sc.id = ps.scene_id
  WHERE sc.id IS NULL
`).all() as { id: string; scene_id: string }[]

if (invalidSessions.length > 0) {
    console.log(`   发现 ${invalidSessions.length} 条无效记录`)

    const deleteStmt = db.prepare('DELETE FROM practice_sessions WHERE id = ?')
    const deleteVectorStmt = db.prepare('DELETE FROM sessions_vectors WHERE id = ?')

    invalidSessions.forEach(session => {
        deleteStmt.run(session.id)
        deleteVectorStmt.run(session.id)
        console.log(`   删除记录 ${session.id} (场景 ${session.scene_id} 不存在)`)
    })

    console.log(`   ✅ 清理完成`)
} else {
    console.log('   ✅ 没有无效记录')
}

console.log('\n✅ 数据库完整性修复完成！')
