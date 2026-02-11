'use client'

import { useEffect, useState } from 'react'
import type { UserStats } from '@/types'

export default function DashboardStats() {
  const [stats, setStats] = useState<UserStats | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchStats()
  }, [])

  async function fetchStats() {
    try {
      const res = await fetch('/api/user/stats?userId=default-user')
      const data = await res.json()
      setStats(data)
    } catch (error) {
      console.error('Failed to fetch stats:', error)
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return <StatsLoadingSkeleton />
  }

  if (!stats) {
    return (
      <div className="bg-white rounded-lg shadow-md p-6">
        <p className="text-gray-500">暂无数据</p>
      </div>
    )
  }

  const formatDuration = (seconds: number) => {
    const hours = Math.floor(seconds / 3600)
    const minutes = Math.floor((seconds % 3600) / 60)
    if (hours > 0) return `${hours}h ${minutes}m`
    return `${minutes}m`
  }

  // ✅ 安全地处理可能为 null 的值
  const avgScore = stats.avg_score ?? 0
  const totalSessions = stats.total_sessions ?? 0
  const totalDuration = stats.total_duration ?? 0
  const currentStreak = stats.current_streak ?? 0

  return (
    <div className="bg-white rounded-lg shadow-md p-6">
      <h2 className="text-xl font-semibold text-gray-900 mb-4">
        📈 学习概况
      </h2>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
        {/* 总练习次数 */}
        <div className="text-center">
          <div className="text-3xl font-bold text-blue-600 mb-1">
            {totalSessions}
          </div>
          <div className="text-sm text-gray-600">总练习次数</div>
        </div>

        {/* 累计时长 */}
        <div className="text-center">
          <div className="text-3xl font-bold text-green-600 mb-1">
            {formatDuration(totalDuration)}
          </div>
          <div className="text-sm text-gray-600">累计时长</div>
        </div>

        {/* 平均得分 */}
        <div className="text-center">
          <div className="text-3xl font-bold text-purple-600 mb-1">
            {avgScore.toFixed(1)}  {/* ✅ 现在安全了 */}
          </div>
          <div className="text-sm text-gray-600">平均得分</div>
        </div>

        {/* 连续天数 */}
        <div className="text-center">
          <div className="text-3xl font-bold text-orange-600 mb-1">
            {currentStreak}
          </div>
          <div className="text-sm text-gray-600">连续天数</div>
        </div>
      </div>

      {/* 类别表现 */}
      {stats.categoryStats && stats.categoryStats.length > 0 && (
        <div className="mt-6 pt-6 border-t border-gray-200">
          <h3 className="text-sm font-semibold text-gray-700 mb-3">
            各类别表现
          </h3>
          <div className="space-y-2">
            {stats.categoryStats.map(cat => {
              const catAvgScore = cat.avg_score ?? 0  // ✅ 安全处理

              return (
                <div key={cat.category} className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <span className="text-sm font-medium text-gray-700">
                      {cat.category}
                    </span>
                    <span className="text-xs text-gray-500">
                      ({cat.session_count}次)
                    </span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <div className="w-24 bg-gray-200 rounded-full h-2">
                      <div
                        className="bg-blue-500 h-2 rounded-full transition-all"
                        style={{ width: `${catAvgScore}%` }}
                      />
                    </div>
                    <span className="text-sm font-semibold text-gray-700 w-10 text-right">
                      {catAvgScore.toFixed(0)}
                    </span>
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      )}
    </div>
  )
}

function StatsLoadingSkeleton() {
  return (
    <div className="bg-white rounded-lg shadow-md p-6 animate-pulse">
      <div className="h-6 bg-gray-200 rounded w-1/3 mb-4"></div>
      <div className="grid grid-cols-4 gap-6">
        {[1, 2, 3, 4].map(i => (
          <div key={i} className="text-center space-y-2">
            <div className="h-10 bg-gray-200 rounded mx-auto w-20"></div>
            <div className="h-4 bg-gray-200 rounded"></div>
          </div>
        ))}
      </div>
    </div>
  )
}
