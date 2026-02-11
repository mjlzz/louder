import db from '../src/lib/db'

console.log('🔍 检查数据库完整性...\n')

// 1. 检查用户
console.log('👥 用户表:')
const users = db.prepare('SELECT * FROM users').all()
console.log(`   共 ${users.length} 个用户`)
users.forEach((user: any) => {
    console.log(`   - ${user.id}: ${user.name}`)
})

// 2. 检查场景
console.log('\n📚 场景表:')
const scenes = db.prepare('SELECT id, title, category FROM scenes').all()
console.log(`   共 ${scenes.length} 个场景`)
scenes.forEach((scene: any) => {
    console.log(`   - ${scene.id}: ${scene.title} (${scene.category})`)
})

// 3. 检查练习记录
console.log('\n📝 练习记录表:')
const sessions = db.prepare('SELECT * FROM practice_sessions').all()
console.log(`   共 ${sessions.length} 条记录`)

// 4. 检查孤立数据
console.log('\n⚠️  数据完整性检查:')

// 孤立的练习记录（user_id 不存在）
const orphanSessionsByUser = db.prepare(`
  SELECT ps.id, ps.user_id
  FROM practice_sessions ps
  LEFT JOIN users u ON u.id = ps.user_id
  WHERE u.id IS NULL
`).all()

if (orphanSessionsByUser.length > 0) {
    console.log(`   ❌ 发现 ${orphanSessionsByUser.length} 条孤立记录（用户不存在）:`)
    orphanSessionsByUser.forEach((s: any) => {
        console.log(`      - 记录 ${s.id}, 用户 ${s.user_id}`)
    })
} else {
    console.log('   ✅ 所有记录的用户都存在')
}

// 孤立的练习记录（scene_id 不存在）
const orphanSessionsByScene = db.prepare(`
  SELECT ps.id, ps.scene_id
  FROM practice_sessions ps
  LEFT JOIN scenes sc ON sc.id = ps.scene_id
  WHERE sc.id IS NULL
`).all()

if (orphanSessionsByScene.length > 0) {
    console.log(`   ❌ 发现 ${orphanSessionsByScene.length} 条孤立记录（场景不存在）:`)
    orphanSessionsByScene.forEach((s: any) => {
        console.log(`      - 记录 ${s.id}, 场景 ${s.scene_id}`)
    })
} else {
    console.log('   ✅ 所有记录的场景都存在')
}

console.log('\n✅ 检查完成')
