import { NextResponse } from 'next/server'
import { getScene } from '@/lib/db/scenes'

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }  // ✅ 改为 Promise
) {
  try {
    const { id } = await params  // ✅ 添加 await
    const scene = getScene(id)

    if (!scene) {
      return NextResponse.json(
        { error: 'Scene not found' },
        { status: 404 }
      )
    }

    return NextResponse.json({ scene })
  } catch (error) {
    console.error('Failed to fetch scene:', error)
    return NextResponse.json(
      { error: 'Failed to fetch scene' },
      { status: 500 }
    )
  }
}
