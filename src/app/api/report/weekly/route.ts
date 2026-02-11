import { NextResponse } from 'next/server'
import { generateWeeklyReport, getUserWeeklyReports, getWeeklyReport } from '@/lib/report/generator'
import { format, startOfWeek } from 'date-fns'

// GET - 获取周报告列表或特定周报告
export async function GET(request: Request) {
  const { searchParams } = new URL(request.url)
  const userId = searchParams.get('userId') || 'default-user'
  const weekStart = searchParams.get('weekStart')

  try {
    if (weekStart) {
      // 获取特定周的报告
      const report = getWeeklyReport(userId, weekStart)
      
      if (!report) {
        return NextResponse.json(
          { error: '报告不存在' },
          { status: 404 }
        )
      }

      return NextResponse.json({ report })
    } else {
      // 获取报告列表
      const limit = parseInt(searchParams.get('limit') || '10')
      const reports = getUserWeeklyReports(userId, limit)

      return NextResponse.json({ reports })
    }
  } catch (error) {
    console.error('Failed to fetch weekly report:', error)
    return NextResponse.json(
      { error: 'Failed to fetch report' },
      { status: 500 }
    )
  }
}

// POST - 生成新的周报告
export async function POST(request: Request) {
  try {
    const { userId, weekStart } = await request.json()

    const start = weekStart 
      ? new Date(weekStart)
      : startOfWeek(new Date(), { weekStartsOn: 1 })

    const report = await generateWeeklyReport(
      userId || 'default-user',
      start
    )

    return NextResponse.json({ report })
  } catch (error: any) {
    console.error('Failed to generate weekly report:', error)
    return NextResponse.json(
      { error: error.message || 'Failed to generate report' },
      { status: 500 }
    )
  }
}
