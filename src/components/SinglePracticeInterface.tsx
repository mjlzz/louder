'use client'

import { useState, useEffect } from 'react'
import type { Scene } from '@/types'

interface Props {
  scene: Scene
  onComplete: (content: string, duration: number) => void
}

export default function SinglePracticeInterface({ scene, onComplete }: Props) {
  const [content, setContent] = useState('')
  const [startTime] = useState(Date.now())
  const [duration, setDuration] = useState(0)
  const [isSubmitting, setIsSubmitting] = useState(false)

  // 计时器
  useEffect(() => {
    const timer = setInterval(() => {
      setDuration(Math.floor((Date.now() - startTime) / 1000))
    }, 1000)

    return () => clearInterval(timer)
  }, [startTime])

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`
  }

  async function handleSubmit() {
    if (!content.trim()) {
      alert('请输入您的表达内容')
      return
    }

    setIsSubmitting(true)
    try {
      await onComplete(content, duration)
    } finally {
      setIsSubmitting(false)
    }
  }

  const wordCount = content.length
  const estimatedMinutes = Math.max(1, Math.ceil(wordCount / 100))

  return (
    <div className="space-y-6">
      {/* 顶部信息栏 */}
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
        <div className="flex items-center justify-between mb-3">
          <div>
            <h3 className="text-lg font-semibold text-gray-900">
              {scene.title}
            </h3>
            <p className="text-sm text-gray-600">{scene.category}</p>
          </div>
          <div className="text-right">
            <div className="text-2xl font-bold text-blue-600">
              {formatTime(duration)}
            </div>
            <div className="text-xs text-gray-500">练习时长</div>
          </div>
        </div>

        {/* 场景描述 */}
        <div className="space-y-2">
          <div>
            <span className="text-sm font-medium text-gray-700">背景：</span>
            <span className="text-sm text-gray-600">{scene.description}</span>
          </div>

          {scene.background && (
            <div>
              <span className="text-sm font-medium text-gray-700">详情：</span>
              <span className="text-sm text-gray-600">{scene.background}</span>
            </div>
          )}

          {scene.key_challenges && scene.key_challenges.length > 0 && (
            <div>
              <span className="text-sm font-medium text-gray-700">关键挑战：</span>
              <div className="flex flex-wrap gap-1 mt-1">
                {scene.key_challenges.map(challenge => (
                  <span
                    key={challenge}
                    className="text-xs bg-yellow-100 text-yellow-800 px-2 py-1 rounded"
                  >
                    {challenge}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* 输入区域 */}
      <div className="bg-white rounded-lg shadow-md p-6">
        <div className="flex items-center justify-between mb-3">
          <label className="text-sm font-semibold text-gray-700">
            💬 您的表达
          </label>
          <div className="flex items-center space-x-4 text-sm text-gray-500">
            <span>{wordCount} 字</span>
            <span>≈ {estimatedMinutes} 分钟</span>
          </div>
        </div>

        <textarea
          value={content}
          onChange={(e) => setContent(e.target.value)}
          placeholder="请在此输入您的表达内容...

提示：
• 尽量结构化表达（开头-主体-结尾）
• 注意语气和措辞
• 涵盖场景的关键点
• 建议150-500字"
          className="w-full h-64 px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none text-gray-800"
        />

        {/* 提示信息 */}
        {scene.evaluation_focus && scene.evaluation_focus.length > 0 && (
          <div className="mt-3 p-3 bg-gray-50 rounded-lg">
            <p className="text-xs text-gray-600 mb-1">
              💡 本场景将重点评估：
            </p>
            <div className="flex flex-wrap gap-1">
              {scene.evaluation_focus.map(focus => (
                <span
                  key={focus}
                  className="text-xs bg-blue-100 text-blue-700 px-2 py-0.5 rounded"
                >
                  {focus}
                </span>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* 操作按钮 */}
      <div className="flex space-x-4">
        <button
          onClick={handleSubmit}
          disabled={isSubmitting || !content.trim()}
          className={`flex-1 py-3 rounded-lg font-semibold transition-colors ${
            isSubmitting || !content.trim()
              ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
              : 'bg-blue-600 hover:bg-blue-700 text-white'
          }`}
        >
          {isSubmitting ? '评估中...' : '提交并获取反馈'}
        </button>

        <button
          onClick={() => setContent('')}
          className="px-6 py-3 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-lg font-medium transition-colors"
        >
          清空重写
        </button>
      </div>
    </div>
  )
}

