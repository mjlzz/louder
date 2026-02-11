'use client'

import { useEffect, useState } from 'react'
import { startOfWeek, format, addDays } from 'date-fns'
import { zhCN } from 'date-fns/locale'
import ProgressChart from './ProgressChart'

export default function WeeklyProgress() {
  const [chartData, setChartData] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadWeeklyData()
  }, [])

  async function loadWeeklyData() {
    try {
      const weekStart = startOfWeek(new Date(), { weekStartsOn: 1 })
      const weekEnd = format(addDays(weekStart, 6), 'yyyy-MM-dd 23:59:59')

      const res = await fetch(
        `/api/practice?userId=default-user&startDate=${format(
          weekStart,
          'yyyy-MM-dd'
        )}&endDate=${weekEnd}`
      )
      const data = await res.json()

      // 按日期聚合数据
      const dailyScores = new Map<string, number[]>()

      data.sessions.forEach((session: any) => {
        const date = format(new Date(session.created_at), 'MM/dd')
        const scores = dailyScores.get(date) || []
        scores.push(session.score_overall || 0)
        dailyScores.set(date, scores)
      })

      const chartData = Array.from(dailyScores.entries()).map(
        ([date, scores]) => ({
          date,
          score: scores.reduce((a, b) => a + b, 0) / scores.length
        })
      )

      setChartData(chartData.sort((a, b) => a.date.localeCompare(b.date)))
    } catch (error) {
      console.error('Failed to load weekly data:', error)
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="bg-white rounded-lg shadow-md p-6 animate-pulse">
        <div className="h-6 bg-gray-200 rounded w-1/4 mb-4"></div>
        <div className="h-64 bg-gray-200 rounded"></div>
      </div>
    )
  }

  return (
    <div className="bg-white rounded-lg shadow-md p-6">
      <h2 className="text-lg font-semibold text-gray-900 mb-4">
        📈 本周得分趋势
      </h2>
      <ProgressChart data={chartData} />
    </div>
  )
}

