'use client'

import { useState, useEffect, useRef } from 'react'
import type { Scene, DialogueMessage } from '@/types'

interface Props {
  scene: Scene
  onComplete: (history: DialogueMessage[], duration: number) => void
}

export default function DialogueInterface({ scene, onComplete }: Props) {
  const [messages, setMessages] = useState<DialogueMessage[]>([])
  const [currentInput, setCurrentInput] = useState('')
  const [isAIThinking, setIsAIThinking] = useState(false)
  const [startTime] = useState(Date.now())
  const [duration, setDuration] = useState(0)
  const [isStarted, setIsStarted] = useState(false)
  const messagesEndRef = useRef<HTMLDivElement>(null)

  // 计时器
  useEffect(() => {
    if (!isStarted) return

    const timer = setInterval(() => {
      setDuration(Math.floor((Date.now() - startTime) / 1000))
    }, 1000)

    return () => clearInterval(timer)
  }, [isStarted, startTime])

  // 自动滚动到底部
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  // 开始对话 - AI先说
  async function startDialogue() {
    setIsStarted(true)
    setIsAIThinking(true)

    try {
      const res = await fetch('/api/practice/dialogue', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          sceneId: scene.id,
          action: 'start'
        })
      })

      const data = await res.json()

      setMessages([{
        role: 'ai',
        content: data.message,
        timestamp: Date.now()
      }])
    } catch (error) {
      console.error('Failed to start dialogue:', error)
      alert('启动对话失败，请重试')
    } finally {
      setIsAIThinking(false)
    }
  }

  // 发送用户消息
  async function sendMessage() {
    if (!currentInput.trim()) return

    const userMessage: DialogueMessage = {
      role: 'user',
      content: currentInput.trim(),
      timestamp: Date.now()
    }

    setMessages(prev => [...prev, userMessage])
    setCurrentInput('')
    setIsAIThinking(true)

    try {
      const res = await fetch('/api/practice/dialogue', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          sceneId: scene.id,
          action: 'continue',
          history: [...messages, userMessage]
        })
      })

      const data = await res.json()

      const aiMessage: DialogueMessage = {
        role: 'ai',
        content: data.message,
        timestamp: Date.now()
      }

      setMessages(prev => [...prev, aiMessage])

      // 检查是否应该结束（AI表示满意或达到轮次限制）
      if (data.shouldEnd || messages.length >= 10) {
        setTimeout(() => {
          if (confirm('对话已完成，是否结束并查看评估？')) {
            handleComplete()
          }
        }, 2000)
      }
    } catch (error) {
      console.error('Failed to send message:', error)
      alert('发送失败，请重试')
    } finally {
      setIsAIThinking(false)
    }
  }

  function handleComplete() {
    onComplete(messages, duration)
  }

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`
  }

  return (
    <div className="space-y-4">
      {/* 顶部信息 */}
      <div className="bg-purple-50 border border-purple-200 rounded-lg p-4">
        <div className="flex items-center justify-between mb-2">
          <div>
            <h3 className="text-lg font-semibold text-gray-900">
              {scene.title}
            </h3>
            <p className="text-sm text-gray-600">对话模拟</p>
          </div>
          {isStarted && (
            <div className="text-right">
              <div className="text-2xl font-bold text-purple-600">
                {formatTime(duration)}
              </div>
              <div className="text-xs text-gray-500">
                {messages.filter(m => m.role === 'user').length} 轮对话
              </div>
            </div>
          )}
        </div>

        <div className="text-sm text-gray-600">
          <p><strong>角色设定：</strong>{scene.ai_persona?.role || '对话对象'}</p>
          <p><strong>场景：</strong>{scene.description}</p>
        </div>
      </div>

      {/* 对话区域 */}
      <div className="bg-white rounded-lg shadow-md">
        {!isStarted ? (
          // 开始前的说明
          <div className="p-8 text-center space-y-4">
            <div className="text-6xl mb-4">💬</div>
            <h3 className="text-xl font-semibold text-gray-900">
              对话练习模式
            </h3>
            <p className="text-gray-600 max-w-md mx-auto">
              在这个模式下，你将与AI进行真实对话互动。
              AI会扮演场景中的角色，你需要灵活应对。
            </p>
            <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 text-left max-w-md mx-auto">
              <p className="text-sm font-semibold text-yellow-900 mb-2">
                💡 对话技巧
              </p>
              <ul className="text-sm text-yellow-800 space-y-1">
                <li>• 认真倾听对方的诉求</li>
                <li>• 及时回应对方的情绪</li>
                <li>• 尝试引导对话方向</li>
                <li>• 提出具体的解决方案</li>
              </ul>
            </div>
            <button
              onClick={startDialogue}
              disabled={isAIThinking}
              className="px-8 py-3 bg-purple-600 hover:bg-purple-700 text-white font-semibold rounded-lg transition-colors"
            >
              {isAIThinking ? '准备中...' : '开始对话'}
            </button>
          </div>
        ) : (
          // 对话消息列表
          <>
            <div className="h-96 overflow-y-auto p-4 space-y-4">
              {messages.map((message, index) => (
                <div
                  key={index}
                  className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  <div
                    className={`max-w-[70%] rounded-lg px-4 py-3 ${
                      message.role === 'user'
                        ? 'bg-blue-600 text-white'
                        : 'bg-gray-100 text-gray-900'
                    }`}
                  >
                    <div className="text-xs mb-1 opacity-70">
                      {message.role === 'user' ? '你' : scene.ai_persona?.role || 'AI'}
                    </div>
                    <div className="text-sm whitespace-pre-wrap">
                      {message.content}
                    </div>
                  </div>
                </div>
              ))}

              {isAIThinking && (
                <div className="flex justify-start">
                  <div className="bg-gray-100 rounded-lg px-4 py-3">
                    <div className="flex space-x-2">
                      <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></div>
                      <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
                      <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                    </div>
                  </div>
                </div>
              )}

              <div ref={messagesEndRef} />
            </div>

            {/* 输入区域 */}
            <div className="border-t border-gray-200 p-4">
              <div className="flex space-x-2">
                <input
                  type="text"
                  value={currentInput}
                  onChange={(e) => setCurrentInput(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && sendMessage()}
                  placeholder="输入你的回应..."
                  disabled={isAIThinking}
                  className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                />
                <button
                  onClick={sendMessage}
                  disabled={!currentInput.trim() || isAIThinking}
                  className={`px-6 py-2 rounded-lg font-medium transition-colors ${
                    !currentInput.trim() || isAIThinking
                      ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                      : 'bg-purple-600 hover:bg-purple-700 text-white'
                  }`}
                >
                  发送
                </button>
                <button
                  onClick={handleComplete}
                  className="px-6 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg font-medium transition-colors"
                >
                  结束
                </button>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  )
}

