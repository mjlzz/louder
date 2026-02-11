import type { Scene } from '@/types'

interface Props {
  evaluation: {
    scores: {
      structure: number
      content: number
      tone: number
      adaptability?: number
      creativity: number
      overall: number
    }
    feedback: {
      strengths: string[]
      improvements: string[]
      suggestions: string[]
    }
  } | null | undefined  // ✅ 明确标注可能为空
  scene: Scene
  onTryAgain: () => void
  onGoBack: () => void
}

export default function EvaluationResult({
  evaluation,
  scene,
  onTryAgain,
  onGoBack
}: Props) {
  // ✅ 添加空值检查
  if (!evaluation) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="text-6xl mb-4">⏳</div>
          <h2 className="text-2xl font-bold text-gray-900 mb-2">
            正在评估中...
          </h2>
          <p className="text-gray-600">
            请稍候，AI 正在分析您的表现
          </p>
        </div>
      </div>
    )
  }

  // ✅ 安全解构
  const { scores, feedback } = evaluation

  // ✅ 添加额外的检查
  if (!scores || !feedback) {
    return (
      <div className="bg-white rounded-lg shadow-md p-6">
        <div className="text-center text-red-600">
          <p>评估数据不完整，请重试</p>
          <button
            onClick={onTryAgain}
            className="mt-4 bg-blue-600 text-white px-6 py-2 rounded-lg"
          >
            重新评估
          </button>
        </div>
      </div>
    )
  }

  const getScoreColor = (score: number) => {
    if (score >= 80) return 'text-green-600'
    if (score >= 70) return 'text-blue-600'
    if (score >= 60) return 'text-yellow-600'
    return 'text-red-600'
  }

  const getScoreBg = (score: number) => {
    if (score >= 80) return 'bg-green-100'
    if (score >= 70) return 'bg-blue-100'
    if (score >= 60) return 'bg-yellow-100'
    return 'bg-red-100'
  }

  const getEncouragement = (score: number) => {
    if (score >= 90) return '🎉 优秀！'
    if (score >= 80) return '👍 很好！'
    if (score >= 70) return '✅ 不错！'
    if (score >= 60) return '💪 继续加油！'
    return '📚 需要更多练习'
  }

  return (
    <div className="space-y-6">
      {/* 总分 */}
      <div className="bg-gradient-to-r from-blue-500 to-purple-600 text-white rounded-lg p-8 text-center">
        <div className="text-6xl font-bold mb-2">{scores.overall}</div>
        <div className="text-xl mb-2">{getEncouragement(scores.overall)}</div>
        <p className="text-blue-100">
          场景：{scene.title}
        </p>
      </div>

      {/* 各维度得分 */}
      <div className="bg-white rounded-lg shadow-md p-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">
          📊 详细评分
        </h2>

        <div className="space-y-4">
          <ScoreItem
            label="结构逻辑"
            score={scores.structure}
            getScoreColor={getScoreColor}
            getScoreBg={getScoreBg}
          />
          <ScoreItem
            label="内容完整性"
            score={scores.content}
            getScoreColor={getScoreColor}
            getScoreBg={getScoreBg}
          />
          <ScoreItem
            label="语气得体性"
            score={scores.tone}
            getScoreColor={getScoreColor}
            getScoreBg={getScoreBg}
          />
          {scores.adaptability !== undefined && (
            <ScoreItem
              label="应变能力"
              score={scores.adaptability}
              getScoreColor={getScoreColor}
              getScoreBg={getScoreBg}
            />
          )}
          <ScoreItem
            label="创新性"
            score={scores.creativity}
            getScoreColor={getScoreColor}
            getScoreBg={getScoreBg}
          />
        </div>
      </div>

      {/* 优点 */}
      {feedback.strengths && feedback.strengths.length > 0 && (
        <div className="bg-white rounded-lg shadow-md p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">
            ✅ 做得好的地方
          </h2>
          <ul className="space-y-2">
            {feedback.strengths.map((strength, i) => (
              <li key={i} className="flex items-start">
                <span className="text-green-500 mr-2">✓</span>
                <span className="text-gray-700">{strength}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* 改进点 */}
      {feedback.improvements && feedback.improvements.length > 0 && (
        <div className="bg-white rounded-lg shadow-md p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">
            ⚠️ 可以改进的地方
          </h2>
          <ul className="space-y-2">
            {feedback.improvements.map((improvement, i) => (
              <li key={i} className="flex items-start">
                <span className="text-yellow-500 mr-2">⚡</span>
                <span className="text-gray-700">{improvement}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* 具体建议 */}
      {feedback.suggestions && feedback.suggestions.length > 0 && (
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">
            💡 具体建议
          </h2>
          <ul className="space-y-2">
            {feedback.suggestions.map((suggestion, i) => (
              <li key={i} className="flex items-start">
                <span className="text-blue-500 mr-2">→</span>
                <span className="text-gray-700">{suggestion}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* 操作按钮 */}
      <div className="flex space-x-4">
        <button
          onClick={onTryAgain}
          className="flex-1 bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 rounded-lg transition-colors"
        >
          再练一次
        </button>
        <button
          onClick={onGoBack}
          className="px-6 py-3 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-lg font-medium transition-colors"
        >
          选择其他场景
        </button>
      </div>
    </div>
  )
}

function ScoreItem({
  label,
  score,
  getScoreColor,
  getScoreBg
}: {
  label: string
  score: number
  getScoreColor: (score: number) => string
  getScoreBg: (score: number) => string
}) {
  return (
    <div>
      <div className="flex items-center justify-between mb-2">
        <span className="text-sm font-medium text-gray-700">{label}</span>
        <span className={`text-sm font-bold ${getScoreColor(score)}`}>
          {score}
        </span>
      </div>
      <div className="w-full bg-gray-200 rounded-full h-2">
        <div
          className={`h-2 rounded-full transition-all ${getScoreBg(score)}`}
          style={{ width: `${score}%` }}
        />
      </div>
    </div>
  )
}
