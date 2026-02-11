import { initializeSchema, testVectorOperations } from '../src/lib/db/schema'

async function main() {
  console.log('🚀 开始初始化数据库...\n')

  // 1. 创建表结构
  initializeSchema()

  // 2. 测试向量操作
  console.log('\n🧪 测试向量操作...')
  const testResult = testVectorOperations()
  
  if (!testResult) {
    console.error('❌ 向量操作测试失败，请检查 sqlite-vec 扩展')
    process.exit(1)
  }

  console.log('\n✅ 数据库初始化完成！')
}

main().catch(console.error)

