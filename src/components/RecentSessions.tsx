'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { format } from 'date-fns'
import { zhCN } from 'date-fns/locale'
import type { PracticeSession } from '@/types'

export default function RecentSessions() {
  const router = useRouter()
  const [sessions, setSessions] = useState<PracticeSession[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadSessions()
  }, [])

  async function loadSessions() {
    try {
      const res = await fetch('/api/practice?userId=default-user&limit=5')
      const data = await res.json()
      setSessions(data.sessions)
    } catch (error) {
      console.error('Failed to load sessions:', error)
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="bg-white rounded-lg shadow-md p-6 animate-pulse">
        <div className="h-6 bg-gray-200 rounded w-1/3 mb-4"></div>
        <div className="space-y-3">
          {[1, 2, 3].map(i => (
            <div key={i} className="h-20 bg-gray-200 rounded"></div>
          ))}
        </div>
      </div>
    )
  }

  if (sessions.length === 0) {
    return (
      <div className="bg-white rounded-lg shadow-md p-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">
          📝 最近练习
        </h2>
        <div className="text-center py-8 text-gray-500">
          还没有练习记录
        </div>
      </div>
    )
  }

  return (
    <div className="bg-white rounded-lg shadow-md p-6">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg font-semibold text-gray-900">
          📝 最近练习
        </h2>
        <button
          onClick={() => router.push('/report')}
          className="text-sm text-blue-600 hover:text-blue-700"
        >
          查看全部 →
        </button>
      </div>

      <div className="space-y-3">
        {sessions.map(session => (
          <div
            key={session.id}
            className="border border-gray-200 rounded-lg p-4 hover:bg-gray-50 transition-colors"
          >
            <div className="flex items-start justify-between mb-2">
              <div>
                <h3 className="font-medium text-gray-900">
                  {session.scene_title}
                </h3>
                <p className="text-xs text-gray-500">
                  {format(new Date(session.created_at), 'MM月dd日 HH:mm', {
                    locale: zhCN
                  })}
                </p>
              </div>
              <div className="text-right">
                <div
                  className={`text-lg font-bold ${
                    session.scores && session.scores.overall >= 80
                      ? 'text-green-600'
                      : session.scores && session.scores.overall >= 70
                      ? 'text-blue-600'
                      : 'text-yellow-600'
                  }`}
                >
                  {session.scores?.overall || 0}
                </div>
              </div>
            </div>

            <div className="flex items-center space-x-4 text-xs text-gray-600">
              <span className="bg-gray-100 px-2 py-1 rounded">
                {session.scene_category}
              </span>
              <span>
                {session.mode === 'single' ? '单向表达' : '对话模拟'}
              </span>
              <span>{Math.floor(session.duration / 60)}分钟</span>
              <span>第{session.attempt_number}次</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

