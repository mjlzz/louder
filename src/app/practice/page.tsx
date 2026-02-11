'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import type { Scene, UserPreferences } from '@/types'
import SceneSelector from '@/components/SceneSelector'

export default function PracticePage() {
  const router = useRouter()
  const [preferences, setPreferences] = useState<UserPreferences | null>(null)
  const [randomScene, setRandomScene] = useState<Scene | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadData()
  }, [])

  async function loadData() {
    try {
      // 加载用户偏好
      const prefsRes = await fetch('/api/user/preferences?userId=default-user')
      const prefsData = await prefsRes.json()
      setPreferences(prefsData.preferences)

      // 加载推荐场景
      const sceneRes = await fetch('/api/scenes/random')
      const sceneData = await sceneRes.json()
      setRandomScene(sceneData.scene)
    } catch (error) {
      console.error('Failed to load data:', error)
    } finally {
      setLoading(false)
    }
  }

  function handleStartPractice(scene: Scene) {
    router.push(`/practice/${scene.id}`)
  }

  async function handleRefreshRandom() {
    try {
      const res = await fetch('/api/scenes/random')
      const data = await res.json()
      setRandomScene(data.scene)
    } catch (error) {
      console.error('Failed to refresh scene:', error)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">加载中...</p>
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
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            开始练习
          </h1>
          <p className="text-gray-600">
            选择一个场景，开始你的表达练习之旅
          </p>
        </div>

        {/* Quick Start */}
        {randomScene && (
          <div className="bg-gradient-to-r from-blue-500 to-purple-600 rounded-lg p-6 mb-8 text-white">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-semibold">🎯 快速开始</h2>
              <button
                onClick={handleRefreshRandom}
                className="bg-white/20 hover:bg-white/30 px-4 py-2 rounded-lg text-sm transition-colors"
              >
                换一个
              </button>
            </div>

            <div className="bg-white/10 backdrop-blur-sm rounded-lg p-4 mb-4">
              <h3 className="text-lg font-semibold mb-2">
                {randomScene.title}
              </h3>
              <p className="text-white/90 text-sm mb-3">
                {randomScene.description}
              </p>
              <div className="flex items-center space-x-4 text-sm">
                <span className="bg-white/20 px-3 py-1 rounded">
                  {randomScene.category}
                </span>
                <span>
                  难度: {'⭐'.repeat(randomScene.difficulty)}
                </span>
              </div>
            </div>

            <button
              onClick={() => handleStartPractice(randomScene)}
              className="w-full bg-white text-blue-600 hover:bg-blue-50 font-semibold py-3 rounded-lg transition-colors"
            >
              立即开始 →
            </button>
          </div>
        )}

        {/* Scene Selector */}
        <div className="bg-white rounded-lg shadow-md p-6">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">
            📚 选择场景
          </h2>
          <SceneSelector
            preferences={preferences}
            onSelectScene={handleStartPractice}
          />
        </div>
      </div>
    </div>
  )
}

