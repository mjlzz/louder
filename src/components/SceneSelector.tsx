'use client'

import { useState, useEffect } from 'react'
import type { Scene, UserPreferences } from '@/types'
import SceneCard from './SceneCard'

interface Props {
  preferences: UserPreferences | null
  onSelectScene: (scene: Scene) => void
}

export default function SceneSelector({ preferences, onSelectScene }: Props) {
  const [scenes, setScenes] = useState<Scene[]>([])
  const [loading, setLoading] = useState(true)
  const [view, setView] = useState<'recommended' | 'all'>('recommended')

  useEffect(() => {
    loadScenes()
  }, [preferences, view])

  async function loadScenes() {
    try {
      let url = '/api/scenes'

      if (view === 'recommended' && preferences) {
        // 根据偏好加载
        const params = new URLSearchParams()
        if (preferences.target_categories.length > 0) {
          params.append('category', preferences.target_categories[0])
        }
        if (preferences.difficulty_level) {
          params.append('difficulty', preferences.difficulty_level.toString())
        }
        params.append('limit', '6')

        url += `?${params.toString()}`
      }

      const res = await fetch(url)
      const data = await res.json()
      setScenes(data.scenes)
    } catch (error) {
      console.error('Failed to load scenes:', error)
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="text-center py-8">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-4"></div>
        <p className="text-gray-600">加载场景...</p>
      </div>
    )
  }

  return (
    <div>
      {/* View Toggle */}
      <div className="flex space-x-2 mb-6">
        <button
          onClick={() => setView('recommended')}
          className={`px-4 py-2 rounded-lg font-medium transition-colors ${
            view === 'recommended'
              ? 'bg-blue-600 text-white'
              : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
          }`}
        >
          为你推荐
        </button>
        <button
          onClick={() => setView('all')}
          className={`px-4 py-2 rounded-lg font-medium transition-colors ${
            view === 'all'
              ? 'bg-blue-600 text-white'
              : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
          }`}
        >
          所有场景
        </button>
      </div>

      {/* Scenes Grid */}
      {scenes.length === 0 ? (
        <div className="text-center py-8 text-gray-500">
          暂无场景
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {scenes.map(scene => (
            <SceneCard
              key={scene.id}
              scene={scene}
              onStart={onSelectScene}
            />
          ))}
        </div>
      )}
    </div>
  )
}

