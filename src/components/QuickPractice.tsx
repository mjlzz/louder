'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import type { Scene } from '@/types'

export default function QuickPractice() {
  const router = useRouter()
  const [randomScene, setRandomScene] = useState<Scene | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchRandomScene()
  }, [])

  async function fetchRandomScene() {
    try {
      const res = await fetch('/api/scenes/random')
      const data = await res.json()
      setRandomScene(data.scene)
    } catch (error) {
      console.error('Failed to fetch random scene:', error)
    } finally {
      setLoading(false)
    }
  }

  function handleStartPractice() {
    if (randomScene) {
      router.push(`/practice/${randomScene.id}`)
    }
  }

  if (loading) {
    return (
      <div className="bg-white rounded-lg shadow-md p-6 animate-pulse">
        <div className="h-6 bg-gray-200 rounded w-2/3 mb-4"></div>
        <div className="space-y-3">
          <div className="h-4 bg-gray-200 rounded"></div>
          <div className="h-4 bg-gray-200 rounded"></div>
          <div className="h-10 bg-gray-200 rounded"></div>
        </div>
      </div>
    )
  }

  if (!randomScene) {
    return (
      <div className="bg-white rounded-lg shadow-md p-6">
        <p className="text-gray-500">暂无可用场景</p>
      </div>
    )
  }

  return (
    <div className="bg-white rounded-lg shadow-md p-6">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg font-semibold text-gray-900">
          🎲 今日推荐
        </h2>
        <button
          onClick={fetchRandomScene}
          className="text-sm text-blue-600 hover:text-blue-700"
        >
          换一个
        </button>
      </div>

      <div className="space-y-4">
        {/* 场景卡片 */}
        <div className="border border-gray-200 rounded-lg p-4">
          <div className="flex items-start justify-between mb-2">
            <h3 className="text-base font-semibold text-gray-900">
              {randomScene.title}
            </h3>
            <span className="text-xs bg-blue-100 text-blue-700 px-2 py-1 rounded">
              {randomScene.category}
            </span>
          </div>

          <p className="text-sm text-gray-600 mb-3">
            {randomScene.description}
          </p>

          {/* 难度 */}
          <div className="flex items-center space-x-2 mb-3">
            <span className="text-xs text-gray-500">难度:</span>
            <div className="flex space-x-1">
              {[1, 2, 3, 4, 5].map(level => (
                <div
                  key={level}
                  className={`w-6 h-1.5 rounded ${
                    level <= randomScene.difficulty
                      ? 'bg-yellow-400'
                      : 'bg-gray-200'
                  }`}
                />
              ))}
            </div>
          </div>

          {/* 标签 */}
          {randomScene.tags && randomScene.tags.length > 0 && (
            <div className="flex flex-wrap gap-1">
              {randomScene.tags.map(tag => (
                <span
                  key={tag}
                  className="text-xs bg-gray-100 text-gray-600 px-2 py-0.5 rounded"
                >
                  #{tag}
                </span>
              ))}
            </div>
          )}
        </div>

        {/* 开始按钮 */}
        <button
          onClick={handleStartPractice}
          className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 rounded-lg transition-colors"
        >
          开始练习 →
        </button>

        {/* 或选择其他场景 */}
        <button
          onClick={() => router.push('/scenes')}
          className="w-full bg-gray-100 hover:bg-gray-200 text-gray-700 font-medium py-2 rounded-lg transition-colors text-sm"
        >
          浏览所有场景
        </button>
      </div>
    </div>
  )
}

