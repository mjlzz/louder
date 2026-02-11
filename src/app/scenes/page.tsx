'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import type { Scene } from '@/types'
import SceneCard from '@/components/SceneCard'

export default function ScenesPage() {
  const router = useRouter()
  const [scenes, setScenes] = useState<Scene[]>([])
  const [filteredScenes, setFilteredScenes] = useState<Scene[]>([])
  const [loading, setLoading] = useState(true)

  // 过滤器状态
  const [selectedCategory, setSelectedCategory] = useState<string>('')
  const [selectedDifficulty, setSelectedDifficulty] = useState<number>(0)
  const [searchQuery, setSearchQuery] = useState('')

  // 所有类别
  const [categories, setCategories] = useState<string[]>([])

  useEffect(() => {
    loadScenes()
  }, [])

  useEffect(() => {
    applyFilters()
  }, [scenes, selectedCategory, selectedDifficulty, searchQuery])

  async function loadScenes() {
    try {
      const res = await fetch('/api/scenes')
      const data = await res.json()
      setScenes(data.scenes)

      // 提取所有类别
      const uniqueCategories = Array.from(
        new Set(data.scenes.map((s: Scene) => s.category))
      )
      setCategories(uniqueCategories as string[])
    } catch (error) {
      console.error('Failed to load scenes:', error)
    } finally {
      setLoading(false)
    }
  }

  function applyFilters() {
    let filtered = [...scenes]

    // 类别过滤
    if (selectedCategory) {
      filtered = filtered.filter(s => s.category === selectedCategory)
    }

    // 难度过滤
    if (selectedDifficulty > 0) {
      filtered = filtered.filter(s => s.difficulty === selectedDifficulty)
    }

    // 搜索过滤
    if (searchQuery) {
      const query = searchQuery.toLowerCase()
      filtered = filtered.filter(
        s =>
          s.title.toLowerCase().includes(query) ||
          s.description.toLowerCase().includes(query) ||
          s.tags?.some(tag => tag.toLowerCase().includes(query))
      )
    }

    setFilteredScenes(filtered)
  }

  function handleStartPractice(scene: Scene) {
    router.push(`/practice/${scene.id}`)
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">加载场景库...</p>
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
            场景库
          </h1>
          <p className="text-gray-600">
            共 {scenes.length} 个场景，选择一个开始练习
          </p>
        </div>

        {/* Filters */}
        <div className="bg-white rounded-lg shadow-md p-6 mb-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* 搜索 */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                🔍 搜索
              </label>
              <input
                type="text"
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                placeholder="搜索场景标题或标签..."
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>

            {/* 类别 */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                📂 类别
              </label>
              <select
                value={selectedCategory}
                onChange={e => setSelectedCategory(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="">全部类别</option>
                {categories.map(cat => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            {/* 难度 */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                ⭐ 难度
              </label>
              <select
                value={selectedDifficulty}
                onChange={e => setSelectedDifficulty(parseInt(e.target.value))}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="0">全部难度</option>
                <option value="1">⭐ 简单</option>
                <option value="2">⭐⭐ 较易</option>
                <option value="3">⭐⭐⭐ 中等</option>
                <option value="4">⭐⭐⭐⭐ 较难</option>
                <option value="5">⭐⭐⭐⭐⭐ 困难</option>
              </select>
            </div>
          </div>

          {/* 结果统计 */}
          <div className="mt-4 flex items-center justify-between text-sm text-gray-600">
            <span>
              找到 {filteredScenes.length} 个场景
            </span>
            {(selectedCategory || selectedDifficulty || searchQuery) && (
              <button
                onClick={() => {
                  setSelectedCategory('')
                  setSelectedDifficulty(0)
                  setSearchQuery('')
                }}
                className="text-blue-600 hover:text-blue-700"
              >
                清除筛选
              </button>
            )}
          </div>
        </div>

        {/* Scenes Grid */}
        {filteredScenes.length === 0 ? (
          <div className="text-center py-12">
            <div className="text-6xl mb-4">🔍</div>
            <h3 className="text-xl font-semibold text-gray-900 mb-2">
              未找到匹配的场景
            </h3>
            <p className="text-gray-600">
              试试调整筛选条件
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredScenes.map(scene => (
              <SceneCard
                key={scene.id}
                scene={scene}
                onStart={handleStartPractice}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

