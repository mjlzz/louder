'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { format, startOfWeek, subWeeks } from 'date-fns'
import { zhCN } from 'date-fns/locale'
import type { WeeklyReport as WeeklyReportType } from '@/types'

export default function ReportPage() {
  const router = useRouter()
  const [reports, setReports] = useState<WeeklyReportType[]>([])
  const [loading, setLoading] = useState(true)
  const [generating, setGenerating] = useState(false)

  useEffect(() => {
    loadReports()
  }, [])

  async function loadReports() {
    try {
      const res = await fetch('/api/report/weekly?userId=default-user')
      const data = await res.json()
      setReports(data.reports || [])
    } catch (error) {
      console.error('Failed to load reports:', error)
    } finally {
      setLoading(false)
    }
  }

  async function handleGenerateReport() {
    if (generating) return

    setGenerating(true)
    try {
      const res = await fetch('/api/report/weekly', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: 'default-user'
        })
      })

      const data = await res.json()

      if (data.report) {
        alert('本周报告生成成功！')
        loadReports()
      }
    } catch (error: any) {
      console.error('Failed to generate report:', error)
      alert(error.message || '报告生成失败，请确保本周有练习记录')
    } finally {
      setGenerating(false)
    }
  }

  function handleViewReport(report: WeeklyReportType) {
    router.push(`/report/${report.week_start}`)
  }

  const formatDate = (dateStr: string) => {
    return format(new Date(dateStr), 'MM月dd日', { locale: zhCN })
  }

  const formatDuration = (seconds: number) => {
    const hours = Math.floor(seconds / 3600)
    const minutes = Math.floor((seconds % 3600) / 60)
    return hours > 0 ? `${hours}h ${minutes}m` : `${minutes}m`
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">加载报告...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="mb-8">
          <button
            onClick={() => router.push('/')}
            className="text-blue-600 hover:text-blue-700 mb-4 flex items-center"
          >
            ← 返回首页
          </button>
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900 mb-2">
                学习报告
              </h1>
              <p className="text-gray-600">
                查看你的进步轨迹和分析建议
              </p>
            </div>
            <button
              onClick={handleGenerateReport}
              disabled={generating}
              className={`px-6 py-3 rounded-lg font-semibold transition-colors ${
                generating
                  ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                  : 'bg-blue-600 hover:bg-blue-700 text-white'
              }`}
            >
              {generating ? '生成中...' : '生成本周报告'}
            </button>
          </div>
        </div>

        {/* Reports List */}
        {reports.length === 0 ? (
          <div className="bg-white rounded-lg shadow-md p-12 text-center">
            <div className="text-6xl mb-4">📊</div>
            <h3 className="text-xl font-semibold text-gray-900 mb-2">
              还没有报告
            </h3>
            <p className="text-gray-600 mb-6">
              完成本周的练习后，点击"生成本周报告"来查看你的表现分析
            </p>
            <button
              onClick={handleGenerateReport}
              disabled={generating}
              className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg font-semibold transition-colors"
            >
              {generating ? '生成中...' : '立即生成'}
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            {reports.map(report => (
              <div
                key={report.id}
                className="bg-white rounded-lg shadow-md hover:shadow-lg transition-shadow cursor-pointer"
                onClick={() => handleViewReport(report)}
              >
                <div className="p-6">
                  <div className="flex items-center justify-between mb-4">
                    <div>
                      <h3 className="text-lg font-semibold text-gray-900">
                        {formatDate(report.week_start)} ~ {formatDate(report.week_end)}
                      </h3>
                      <p className="text-sm text-gray-500">
                        生成于 {format(new Date(report.created_at), 'MM月dd日 HH:mm', { locale: zhCN })}
                      </p>
                    </div>
                    <div className="text-right">
                      <div className="text-2xl font-bold text-blue-600">
                        {report.stats.avg_score.toFixed(1)}
                      </div>
                      <div className="text-xs text-gray-500">平均得分</div>
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-4 mb-4">
                    <div className="text-center p-3 bg-blue-50 rounded-lg">
                      <div className="text-xl font-bold text-blue-600">
                        {report.stats.total_sessions}
                      </div>
                      <div className="text-xs text-gray-600">练习次数</div>
                    </div>
                    <div className="text-center p-3 bg-green-50 rounded-lg">
                      <div className="text-xl font-bold text-green-600">
                        {formatDuration(report.stats.total_duration)}
                      </div>
                      <div className="text-xs text-gray-600">累计时长</div>
                    </div>
                    <div className="text-center p-3 bg-purple-50 rounded-lg">
                      <div className="text-xl font-bold text-purple-600">
                        {report.stats.completion_rate}%
                      </div>
                      <div className="text-xs text-gray-600">完成度</div>
                    </div>
                  </div>

                  {/* 进步趋势 */}
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-gray-600">较上周</span>
                    <span
                      className={`font-semibold ${
                        report.analysis.improvement_trend > 0
                          ? 'text-green-600'
                          : report.analysis.improvement_trend < 0
                          ? 'text-red-600'
                          : 'text-gray-600'
                      }`}
                    >
                      {report.analysis.improvement_trend > 0 && '+'}
                      {report.analysis.improvement_trend.toFixed(1)} 分
                    </span>
                  </div>

                  {/* 查看详情 */}
                  <div className="mt-4 pt-4 border-t border-gray-200">
                    <span className="text-blue-600 hover:text-blue-700 text-sm font-medium">
                      查看详细报告 →
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

