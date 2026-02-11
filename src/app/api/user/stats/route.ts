import { NextResponse } from 'next/server'
import { getUserStats } from '@/lib/db/sessions'
import db from '@/lib/db'

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const userId = searchParams.get('userId') || 'default-user'
    const startDate = searchParams.get('startDate') || undefined
    const endDate = searchParams.get('endDate') || undefined

    const stats = getUserStats(userId, startDate, endDate)

    // 计算连续天数
    const currentStreak = calculateStreak(userId)

    // 找出最佳类别
    const bestCategory = stats.categoryStats.length > 0
      ? stats.categoryStats.reduce((best: { avg_score: number }, cat: { avg_score: number }) =>
        cat.avg_score > best.avg_score ? cat : best
      ).category
      : ''

    return NextResponse.json({
      ...stats,
      current_streak: currentStreak,
      best_category: bestCategory
    })
  } catch (error) {
    console.error('Failed to fetch user stats:', error)
    return NextResponse.json(
      { error: 'Failed to fetch stats' },
      { status: 500 }
    )
  }
}

/**
 * 计算连续练习天数
 */
function calculateStreak(userId: string): number {
  const sessions = db.prepare(`
    SELECT DATE(created_at) as practice_date
    FROM practice_sessions
    WHERE user_id = ?
    GROUP BY DATE(created_at)
    ORDER BY practice_date DESC
  `).all(userId) as { practice_date: string }[]

  if (sessions.length === 0) return 0

  let streak = 0
  let currentDate = new Date()
  currentDate.setHours(0, 0, 0, 0)

  for (const session of sessions) {
    const sessionDate = new Date(session.practice_date)
    sessionDate.setHours(0, 0, 0, 0)

    const diffDays = Math.floor(
      (currentDate.getTime() - sessionDate.getTime()) / (1000 * 60 * 60 * 24)
    )

    if (diffDays === streak) {
      streak++
    } else if (diffDays === streak + 1) {
      // 今天还没练习，检查昨天
      streak++
    } else {
      break
    }
  }

  return streak
}

