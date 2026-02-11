import { NextResponse } from 'next/server'
import { getUserSessions } from '@/lib/db/sessions'

// GET - 获取用户练习记录
export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const userId = searchParams.get('userId') || 'default-user'
    const limit = searchParams.get('limit')
      ? parseInt(searchParams.get('limit')!)
      : 20
    const sceneId = searchParams.get('sceneId') || undefined
    const startDate = searchParams.get('startDate') || undefined
    const endDate = searchParams.get('endDate') || undefined

    const sessions = getUserSessions(userId, {
      limit,
      sceneId,
      startDate,
      endDate
    })

    return NextResponse.json({ sessions })
  } catch (error) {
    console.error('Failed to fetch practice sessions:', error)
    return NextResponse.json(
      { error: 'Failed to fetch sessions' },
      { status: 500 }
    )
  }
}

