import { NextResponse } from 'next/server'
import { getRandomScene } from '@/lib/db/scenes'

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const categories = searchParams.get('categories')?.split(',')
    const difficulty = searchParams.get('difficulty')
      ? parseInt(searchParams.get('difficulty')!)
      : undefined
    const excludeIds = searchParams.get('excludeIds')?.split(',') || []

    const scene = getRandomScene({
      categories,
      difficulty,
      excludeIds
    })

    if (!scene) {
      return NextResponse.json(
        { error: 'No scenes available' },
        { status: 404 }
      )
    }

    return NextResponse.json({ scene })
  } catch (error) {
    console.error('Failed to get random scene:', error)
    return NextResponse.json(
      { error: 'Failed to get random scene' },
      { status: 500 }
    )
  }
}

