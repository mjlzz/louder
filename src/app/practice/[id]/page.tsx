'use client'

import { use } from 'react'
import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import type { Scene } from '@/types'
import SinglePracticeInterface from '@/components/SinglePracticeInterface'
import DialogueInterface from '@/components/DialogueInterface'
import EvaluationResult from '@/components/EvaluationResult'

export default function PracticeScenePage({
  params
}: {
  params: Promise<{ id: string }>
}) {
  const router = useRouter()
  const { id: sceneId } = use(params)

  const [scene, setScene] = useState<Scene | null>(null)
  const [mode, setMode] = useState<'single' | 'dialogue'>('single')
  const [isCompleted, setIsCompleted] = useState(false)
  const [evaluation, setEvaluation] = useState<any>(null)  // ✅ 初始为 null
  const [loading, setLoading] = useState(true)
  const [evaluating, setEvaluating] = useState(false)  // ✅ 新增评估状态

  useEffect(() => {
    loadScene()
  }, [sceneId])

  async function loadScene() {
    try {
      const res = await fetch(`/api/scenes/${sceneId}`)
      const data = await res.json()

      if (data.scene) {
        setScene(data.scene)
        if (data.scene.support_modes && data.scene.support_modes.length > 0) {
          setMode(data.scene.support_modes[0])
        }
      }
    } catch (error) {
      console.error('Failed to load scene:', error)
    } finally {
      setLoading(false)
    }
  }

  async function handleComplete(content: string, duration: number) {
    setEvaluating(true)  // ✅ 开始评估
    
    try {
      const res = await fetch('/api/practice/evaluate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: 'default-user',
          sceneId: scene!.id,
          mode: 'single',
          userContent: content,
          duration
        })
      })

      if (!res.ok) {
        throw new Error(`HTTP error! status: ${res.status}`)
      }

      const data = await res.json()
      
      // ✅ 验证返回数据
      if (!data.evaluation) {
        throw new Error('评估数据缺失')
      }

      setEvaluation(data.evaluation)
      setIsCompleted(true)
    } catch (error) {
      console.error('Failed to evaluate:', error)
      alert('评估失败，请重试')
    } finally {
      setEvaluating(false)  // ✅ 评估结束
    }
  }

  async function handleCompleteDialogue(history: any[], duration: number) {
    setEvaluating(true)
    
    try {
      const userContent = history
        .filter(m => m.role === 'user')
        .map(m => m.content)
        .join('\n\n')

      const res = await fetch('/api/practice/evaluate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: 'default-user',
          sceneId: scene!.id,
          mode: 'dialogue',
          userContent,
          dialogueHistory: history,
          duration
        })
      })

      if (!res.ok) {
        throw new Error(`HTTP error! status: ${res.status}`)
      }

      const data = await res.json()
      
      if (!data.evaluation) {
        throw new Error('评估数据缺失')
      }

      setEvaluation(data.evaluation)
      setIsCompleted(true)
    } catch (error) {
      console.error('Failed to evaluate:', error)
      alert('评估失败，请重试')
    } finally {
      setEvaluating(false)
    }
  }

  function handleTryAgain() {
    setIsCompleted(false)
    setEvaluation(null)
  }

  function handleGoBack() {
    router.push('/practice')
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">加载场景中...</p>
        </div>
      </div>
    )
  }

  if (!scene) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="text-6xl mb-4">😕</div>
          <h2 className="text-2xl font-bold text-gray-900 mb-2">
            场景未找到
          </h2>
          <p className="text-gray-600 mb-6">
            抱歉，该场景不存在或已被删除
          </p>
          <button
            onClick={handleGoBack}
            className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-lg"
          >
            返回选择场景
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="mb-6">
          <button
            onClick={handleGoBack}
            className="text-blue-600 hover:text-blue-700 mb-4 flex items-center"
          >
            ← 返回
          </button>
        </div>

        {/* Mode Selector */}
        {!isCompleted &&
          !evaluating &&
          scene.support_modes &&
          scene.support_modes.length > 1 && (
            <div className="bg-white rounded-lg shadow-md p-4 mb-6">
              <div className="flex items-center justify-center space-x-4">
                <span className="text-gray-700 font-medium">练习模式:</span>
                <div className="flex space-x-2">
                  <button
                    onClick={() => setMode('single')}
                    className={`px-6 py-2 rounded-lg font-medium transition-colors ${
                      mode === 'single'
                        ? 'bg-blue-600 text-white'
                        : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                    }`}
                  >
                    单向表达
                  </button>
                  <button
                    onClick={() => setMode('dialogue')}
                    className={`px-6 py-2 rounded-lg font-medium transition-colors ${
                      mode === 'dialogue'
                        ? 'bg-purple-600 text-white'
                        : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                    }`}
                  >
                    对话模拟
                  </button>
                </div>
              </div>
            </div>
          )}

        {/* ✅ 评估中状态 */}
        {evaluating && (
          <div className="bg-white rounded-lg shadow-md p-12 text-center">
            <div className="animate-spin rounded-full h-16 w-16 border-b-4 border-blue-600 mx-auto mb-4"></div>
            <h3 className="text-xl font-semibold text-gray-900 mb-2">
              AI 正在评估中...
            </h3>
            <p className="text-gray-600">
              请稍候，这可能需要几秒钟
            </p>
          </div>
        )}

        {/* Practice Interface or Evaluation Result */}
        {!evaluating && (
          !isCompleted ? (
            mode === 'single' ? (
              <SinglePracticeInterface
                scene={scene}
                onComplete={handleComplete}
              />
            ) : (
              <DialogueInterface
                scene={scene}
                onComplete={handleCompleteDialogue}
              />
            )
          ) : (
            <EvaluationResult
              evaluation={evaluation}
              scene={scene}
              onTryAgain={handleTryAgain}
              onGoBack={handleGoBack}
            />
          )
        )}
      </div>
    </div>
  )
}
