import { NextResponse } from 'next/server'
import { searchScenesByVector } from '@/lib/db/scenes'

export async function POST(request: Request) {
  try {
    const { query, limit, category, difficulty } = await request.json()

    if (!query || typeof query !== 'string') {
      return NextResponse.json(
        { error: 'Query is required' },
        { status: 400 }
      )
    }

    const results = await searchScenesByVector(query, {
      limit: limit || 5,
      category,
      minDifficulty: difficulty?.min,
      maxDifficulty: difficulty?.max
    })

    return NextResponse.json({ results })
  } catch (error) {
    console.error('Search error:', error)
    return NextResponse.json(
      { error: 'Search failed' },
      { status: 500 }
    )
  }
}

