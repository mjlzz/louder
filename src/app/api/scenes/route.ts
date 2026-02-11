import { NextResponse } from 'next/server'
import { getAllScenes } from '@/lib/db/scenes'

// GET - 获取所有场景
export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const category = searchParams.get('category') || undefined
    const difficulty = searchParams.get('difficulty')
      ? parseInt(searchParams.get('difficulty')!)
      : undefined
    const limit = searchParams.get('limit')
      ? parseInt(searchParams.get('limit')!)
      : undefined

    const scenes = getAllScenes({
      category,
      difficulty,
      limit
    })

    return NextResponse.json({ scenes })
  } catch (error) {
    console.error('Failed to fetch scenes:', error)
    return NextResponse.json(
      { error: 'Failed to fetch scenes' },
      { status: 500 }
    )
  }
}

