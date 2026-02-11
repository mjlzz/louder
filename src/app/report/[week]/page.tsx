'use client'

import { useState, useEffect } from 'react'
import { useRouter, useParams } from 'next/navigation'
import type { WeeklyReport as WeeklyReportType } from '@/types'
import WeeklyReport from '@/components/WeeklyReport'

export default function WeeklyReportPage() {
  const router = useRouter()
  const params = useParams()
  const weekStart = params.week as string

  const [report, setReport] = useState<WeeklyReportType | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadReport()
  }, [weekStart])

  async function loadReport() {
    try {
      const res = await fetch(
        `/api/report/weekly?userId=default-user&weekStart=${weekStart}`
      )
      const data = await res.json()

      if (data.report) {
        setReport(data.report)
      }
    } catch (error) {
      console.error('Failed to load report:', error)
    } finally {
      setLoading(false)
    }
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

  if (!report) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="text-6xl mb-4">😕</div>
          <h2 className="text-2xl font-bold text-gray-900 mb-2">
            报告未找到
          </h2>
          <p className="text-gray-600 mb-6">
            该周报告不存在
          </p>
          <button
            onClick={() => router.push('/report')}
            className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-lg"
          >
            返回报告列表
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="container mx-auto px-4 py-8">
        <div className="mb-6">
          <button
            onClick={() => router.push('/report')}
            className="text-blue-600 hover:text-blue-700 flex items-center"
          >
            ← 返回报告列表
          </button>
        </div>

        <WeeklyReport report={report} />
      </div>
    </div>
  )
}

