'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import type { UserPreferences } from '@/types'

export default function SettingsPage() {
  const router = useRouter()
  const [preferences, setPreferences] = useState<UserPreferences>({
    user_id: 'default-user',
    target_categories: [],
    practice_frequency: 3,
    session_duration: 10,
    preferred_mode: 'single',
    difficulty_level: 2
  })
  const [availableCategories] = useState([
    '客户沟通',
    '职场汇报',
    '面试应答',
    '演讲分享',
    '冲突处理',
    '日常社交',
    '谈判协商',
    '教学培训'
  ])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    loadPreferences()
  }, [])

  async function loadPreferences() {
    try {
      const res = await fetch('/api/user/preferences?userId=default-user')
      const data = await res.json()
      if (data.preferences) {
        setPreferences(data.preferences)
      }
    } catch (error) {
      console.error('Failed to load preferences:', error)
    } finally {
      setLoading(false)
    }
  }

  async function handleSave() {
    setSaving(true)
    try {
      const res = await fetch('/api/user/preferences', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: 'default-user',
          preferences
        })
      })

      if (res.ok) {
        alert('设置保存成功！')
      }
    } catch (error) {
      console.error('Failed to save preferences:', error)
      alert('保存失败，请重试')
    } finally {
      setSaving(false)
    }
  }

  function toggleCategory(category: string) {
    setPreferences(prev => ({
      ...prev,
      target_categories: prev.target_categories.includes(category)
        ? prev.target_categories.filter(c => c !== category)
        : [...prev.target_categories, category]
    }))
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">加载设置...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="container mx-auto px-4 py-8 max-w-3xl">
        {/* Header */}
        <div className="mb-8">
          <button
            onClick={() => router.push('/')}
            className="text-blue-600 hover:text-blue-700 mb-4 flex items-center"
          >
            ← 返回首页
          </button>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            个人设置
          </h1>
          <p className="text-gray-600">
            自定义你的练习偏好
          </p>
        </div>

        <div className="space-y-6">
          {/* 目标场景类别 */}
          <div className="bg-white rounded-lg shadow-md p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">
              🎯 目标场景类别
            </h2>
            <p className="text-sm text-gray-600 mb-4">
              选择你想重点练习的场景类型（可多选）
            </p>

            <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
              {availableCategories.map(category => (
                <button
                  key={category}
                  onClick={() => toggleCategory(category)}
                  className={`p-3 rounded-lg border-2 transition-colors ${
                    preferences.target_categories.includes(category)
                      ? 'border-blue-500 bg-blue-50 text-blue-700'
                      : 'border-gray-200 bg-white text-gray-700 hover:border-gray-300'
                  }`}
                >
                  {category}
                </button>
              ))}
            </div>
          </div>

          {/* 练习频率 */}
          <div className="bg-white rounded-lg shadow-md p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">
              📅 练习频率
            </h2>
            <p className="text-sm text-gray-600 mb-4">
              每周目标练习次数
            </p>

            <div className="flex items-center space-x-4">
              <input
                type="range"
                min="1"
                max="7"
                value={preferences.practice_frequency}
                onChange={e =>
                  setPreferences(prev => ({
                    ...prev,
                    practice_frequency: parseInt(e.target.value)
                  }))
                }
                className="flex-1"
              />
              <span className="text-2xl font-bold text-blue-600 w-12 text-center">
                {preferences.practice_frequency}
              </span>
              <span className="text-gray-600">次/周</span>
            </div>
          </div>

          {/* 单次时长 */}
          <div className="bg-white rounded-lg shadow-md p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">
              ⏱️ 单次时长
            </h2>
            <p className="text-sm text-gray-600 mb-4">
              每次练习的建议时长
            </p>

            <div className="flex items-center space-x-4">
              <input
                type="range"
                min="5"
                max="30"
                step="5"
                value={preferences.session_duration}
                onChange={e =>
                  setPreferences(prev => ({
                    ...prev,
                    session_duration: parseInt(e.target.value)
                  }))
                }
                className="flex-1"
              />
              <span className="text-2xl font-bold text-blue-600 w-12 text-center">
                {preferences.session_duration}
              </span>
              <span className="text-gray-600">分钟</span>
            </div>
          </div>

          {/* 偏好模式 */}
          <div className="bg-white rounded-lg shadow-md p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">
              🎭 偏好模式
            </h2>
            <p className="text-sm text-gray-600 mb-4">
              默认的练习模式
            </p>

            <div className="grid grid-cols-2 gap-4">
              <button
                onClick={() =>
                  setPreferences(prev => ({
                    ...prev,
                    preferred_mode: 'single'
                  }))
                }
                className={`p-4 rounded-lg border-2 transition-colors ${
                  preferences.preferred_mode === 'single'
                    ? 'border-blue-500 bg-blue-50'
                    : 'border-gray-200 bg-white hover:border-gray-300'
                }`}
              >
                <div className="text-2xl mb-2">💬</div>
                <div className="font-semibold text-gray-900">单向表达</div>
                <div className="text-xs text-gray-600 mt-1">
                  独立思考和组织表达
                </div>
              </button>

              <button
                onClick={() =>
                  setPreferences(prev => ({
                    ...prev,
                    preferred_mode: 'dialogue'
                  }))
                }
                className={`p-4 rounded-lg border-2 transition-colors ${
                  preferences.preferred_mode === 'dialogue'
                    ? 'border-blue-500 bg-blue-50'
                    : 'border-gray-200 bg-white hover:border-gray-300'
                }`}
              >
                <div className="text-2xl mb-2">🗣️</div>
                <div className="font-semibold text-gray-900">对话模拟</div>
                <div className="text-xs text-gray-600 mt-1">
                  真实互动和应变能力
                </div>
              </button>
            </div>
          </div>

          {/* 难度级别 */}
          <div className="bg-white rounded-lg shadow-md p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">
              ⭐ 难度级别
            </h2>
            <p className="text-sm text-gray-600 mb-4">
              当前适合的练习难度
            </p>

            <div className="grid grid-cols-5 gap-2">
              {[1, 2, 3, 4, 5].map(level => (
                <button
                  key={level}
                  onClick={() =>
                    setPreferences(prev => ({
                      ...prev,
                      difficulty_level: level
                    }))
                  }
                  className={`p-3 rounded-lg border-2 transition-colors ${
                    preferences.difficulty_level === level
                      ? 'border-yellow-500 bg-yellow-50'
                      : 'border-gray-200 bg-white hover:border-gray-300'
                  }`}
                >
                  <div className="text-center">
                    <div className="text-xl mb-1">
                      {'⭐'.repeat(level)}
                    </div>
                    <div className="text-xs text-gray-600">
                      {level === 1 && '简单'}
                      {level === 2 && '较易'}
                      {level === 3 && '中等'}
                      {level === 4 && '较难'}
                      {level === 5 && '困难'}
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* 保存按钮 */}
          <div className="flex space-x-4">
            <button
              onClick={handleSave}
              disabled={saving}
              className={`flex-1 py-3 rounded-lg font-semibold transition-colors ${
                saving
                  ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                  : 'bg-blue-600 hover:bg-blue-700 text-white'
              }`}
            >
              {saving ? '保存中...' : '保存设置'}
            </button>

            <button
              onClick={() => router.push('/')}
              className="px-6 py-3 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-lg font-medium transition-colors"
            >
              取消
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

