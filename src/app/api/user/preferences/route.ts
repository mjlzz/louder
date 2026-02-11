import { NextResponse } from 'next/server'
import db from '@/lib/db'

// GET - 获取用户偏好
export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const userId = searchParams.get('userId') || 'default-user'

    const preferences = db.prepare(`
      SELECT * FROM user_preferences WHERE user_id = ?
    `).get(userId) as any

    if (!preferences) {
      // 返回默认偏好
      return NextResponse.json({
        preferences: {
          user_id: userId,
          target_categories: [],
          practice_frequency: 3,
          session_duration: 10,
          preferred_mode: 'single',
          difficulty_level: 2
        }
      })
    }

    return NextResponse.json({
      preferences: {
        ...preferences,
        target_categories: JSON.parse(preferences.target_categories || '[]')
      }
    })
  } catch (error) {
    console.error('Failed to fetch preferences:', error)
    return NextResponse.json(
      { error: 'Failed to fetch preferences' },
      { status: 500 }
    )
  }
}

// POST - 更新用户偏好
export async function POST(request: Request) {
  try {
    const { userId, preferences } = await request.json()

    const stmt = db.prepare(`
      INSERT OR REPLACE INTO user_preferences (
        user_id, target_categories, practice_frequency,
        session_duration, preferred_mode, difficulty_level
      ) VALUES (?, ?, ?, ?, ?, ?)
    `)

    stmt.run(
      userId || 'default-user',
      JSON.stringify(preferences.target_categories || []),
      preferences.practice_frequency || 3,
      preferences.session_duration || 10,
      preferences.preferred_mode || 'single',
      preferences.difficulty_level || 2
    )

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Failed to update preferences:', error)
    return NextResponse.json(
      { error: 'Failed to update preferences' },
      { status: 500 }
    )
  }
}

