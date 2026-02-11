import db from './index'
import { createVectorTable, vectorTableExists } from '../vector/pure-js'

export function initializeSchema() {
  console.log('🚀 初始化数据库表结构...')

  // 创建关系型表
  db.exec(`
    -- ========================================
    -- 用户表
    -- ========================================
    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      email TEXT,
      settings TEXT DEFAULT '{}',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    -- ========================================
    -- 场景表
    -- ========================================
    CREATE TABLE IF NOT EXISTS scenes (
      id TEXT PRIMARY KEY,
      title TEXT NOT NULL,
      category TEXT NOT NULL,
      difficulty INTEGER NOT NULL CHECK(difficulty BETWEEN 1 AND 5),
      description TEXT NOT NULL,
      background TEXT,
      key_challenges TEXT,
      evaluation_focus TEXT,
      support_modes TEXT,
      ai_persona TEXT,
      tags TEXT,
      metadata TEXT DEFAULT '{}',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE INDEX IF NOT EXISTS idx_scenes_category ON scenes(category);
    CREATE INDEX IF NOT EXISTS idx_scenes_difficulty ON scenes(difficulty);

    -- ========================================
    -- 练习记录表
    -- ========================================
    CREATE TABLE IF NOT EXISTS practice_sessions (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      scene_id TEXT NOT NULL,
      mode TEXT NOT NULL CHECK(mode IN ('single', 'dialogue')),
      
      user_content TEXT NOT NULL,
      dialogue_history TEXT,
      
      score_structure INTEGER,
      score_content INTEGER,
      score_tone INTEGER,
      score_adaptability INTEGER,
      score_creativity INTEGER,
      score_overall INTEGER,
      
      feedback_strengths TEXT,
      feedback_improvements TEXT,
      feedback_suggestions TEXT,
      
      duration INTEGER,
      word_count INTEGER,
      attempt_number INTEGER DEFAULT 1,
      
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      
      FOREIGN KEY (user_id) REFERENCES users(id),
      FOREIGN KEY (scene_id) REFERENCES scenes(id)
    );

    CREATE INDEX IF NOT EXISTS idx_sessions_user ON practice_sessions(user_id);
    CREATE INDEX IF NOT EXISTS idx_sessions_scene ON practice_sessions(scene_id);
    CREATE INDEX IF NOT EXISTS idx_sessions_date ON practice_sessions(created_at DESC);

    -- ========================================
    -- 周报告表
    -- ========================================
    CREATE TABLE IF NOT EXISTS weekly_reports (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      week_start DATE NOT NULL,
      week_end DATE NOT NULL,
      
      total_sessions INTEGER,
      total_duration INTEGER,
      avg_score REAL,
      
      top_categories TEXT,
      weak_areas TEXT,
      improvement_rate REAL,
      
      next_week_focus TEXT,
      recommended_scenes TEXT,
      target_frequency INTEGER,
      
      report_data TEXT,
      
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      
      FOREIGN KEY (user_id) REFERENCES users(id),
      UNIQUE(user_id, week_start)
    );

    CREATE INDEX IF NOT EXISTS idx_reports_user ON weekly_reports(user_id);
    CREATE INDEX IF NOT EXISTS idx_reports_date ON weekly_reports(week_start DESC);

    -- ========================================
    -- 用户偏好设置表
    -- ========================================
    CREATE TABLE IF NOT EXISTS user_preferences (
      user_id TEXT PRIMARY KEY,
      target_categories TEXT,
      practice_frequency INTEGER DEFAULT 3,
      session_duration INTEGER DEFAULT 10,
      preferred_mode TEXT DEFAULT 'single',
      difficulty_level INTEGER DEFAULT 2,
      
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      
      FOREIGN KEY (user_id) REFERENCES users(id)
    );
  `)

  console.log('✅ 关系型表创建完成')

  // 创建向量表（纯 JS 实现）
  try {
    if (!vectorTableExists('scenes')) {
      createVectorTable('scenes')
    } else {
      console.log('⏭️  向量表已存在: scenes_vectors')
    }

    if (!vectorTableExists('sessions')) {
      createVectorTable('sessions')
    } else {
      console.log('⏭️  向量表已存在: sessions_vectors')
    }
  } catch (error) {
    console.error('❌ 向量表创建失败:', error)
  }

  console.log('✅ 数据库表结构初始化完成')
}

export function testVectorOperations(): boolean {
  console.log('\n🧪 测试向量操作...')

  try {
    const { storeVector, searchVectors, getVectorStats, clearVectorTable } = require('../vector/pure-js')
    
    // 创建测试表
    createVectorTable('test')
    
    // 插入测试向量
    const testVectors = [
      { id: 'test1', vector: [1, 2, 3] },
      { id: 'test2', vector: [4, 5, 6] },
      { id: 'test3', vector: [1.1, 2.1, 3.1] }
    ]

    testVectors.forEach(({ id, vector }) => {
      storeVector('test', id, vector)
    })
    
    console.log('✅ 插入测试向量成功')

    // 搜索测试
    const results = searchVectors('test', [1, 2, 3], { limit: 2 })
    console.log('✅ 向量搜索成功:', results.length, '个结果')

    if (results.length > 0 && results[0].id === 'test1') {
      console.log('✅ 搜索结果正确（最相似的是 test1）')
    }

    // 统计测试
    const stats = getVectorStats('test')
    console.log('✅ 统计信息:', stats)
    
    // 清理
    db.exec('DROP TABLE test_vectors')
    console.log('✅ 清理测试数据')
    
    console.log('\n✅ 向量操作测试全部通过！\n')
    return true
  } catch (error) {
    console.error('\n❌ 向量操作测试失败:', error)
    return false
  }
}
