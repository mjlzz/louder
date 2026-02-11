'use client'

import { format } from 'date-fns'
import { zhCN } from 'date-fns/locale'
import type { WeeklyReport as WeeklyReportType } from '@/types'
import CategoryRadar from './CategoryRadar'
import ProgressChart from './ProgressChart'

interface Props {
  report: WeeklyReportType
}

export default function WeeklyReport({ report }: Props) {
  const formatDate = (dateStr: string) => {
    return format(new Date(dateStr), 'MM月dd日', { locale: zhCN })
  }

  const formatDuration = (seconds: number) => {
    const hours = Math.floor(seconds / 3600)
    const minutes = Math.floor((seconds % 3600) / 60)
    return hours > 0 ? `${hours}小时${minutes}分钟` : `${minutes}分钟`
  }

  return (
    <div className="space-y-6">
      {/* 标题 */}
      <div className="bg-gradient-to-r from-blue-500 to-purple-600 text-white rounded-lg p-6">
        <h1 className="text-2xl font-bold mb-2">📊 本周学习报告</h1>
        <p className="text-blue-100">
          {formatDate(report.week_start)} ~ {formatDate(report.week_end)}
        </p>
      </div>

      {/* 总览统计 */}
      <div className="bg-white rounded-lg shadow-md p-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">
          📈 本周概况
        </h2>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="text-center p-4 bg-blue-50 rounded-lg">
            <div className="text-3xl font-bold text-blue-600">
              {report.stats.total_sessions}
            </div>
            <div className="text-sm text-gray-600 mt-1">练习次数</div>
          </div>

          <div className="text-center p-4 bg-green-50 rounded-lg">
            <div className="text-3xl font-bold text-green-600">
              {formatDuration(report.stats.total_duration)}
            </div>
            <div className="text-sm text-gray-600 mt-1">累计时长</div>
          </div>

          <div className="text-center p-4 bg-purple-50 rounded-lg">
            <div className="text-3xl font-bold text-purple-600">
              {report.stats.avg_score.toFixed(1)}
            </div>
            <div className="text-sm text-gray-600 mt-1">平均得分</div>
          </div>

          <div className="text-center p-4 bg-orange-50 rounded-lg">
            <div className="text-3xl font-bold text-orange-600">
              {report.stats.completion_rate}%
            </div>
            <div className="text-sm text-gray-600 mt-1">目标完成度</div>
          </div>
        </div>
      </div>

      {/* 类别表现 */}
      <div className="bg-white rounded-lg shadow-md p-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">
          🎯 各类别表现
        </h2>

        <div className="space-y-3">
          {report.analysis.top_categories.map((cat, index) => (
            <div key={cat.category} className="flex items-center space-x-4">
              <div className="flex-shrink-0 w-8 h-8 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center font-semibold text-sm">
                {index + 1}
              </div>

              <div className="flex-1">
                <div className="flex items-center justify-between mb-1">
                  <span className="font-medium text-gray-900">
                    {cat.category}
                  </span>
                  <span className="text-sm text-gray-500">
                    {cat.session_count} 次练习
                  </span>
                </div>

                <div className="flex items-center space-x-2">
                  <div className="flex-1 bg-gray-200 rounded-full h-2">
                    <div
                      className={`h-2 rounded-full transition-all ${
                        cat.avg_score >= 80
                          ? 'bg-green-500'
                          : cat.avg_score >= 70
                          ? 'bg-blue-500'
                          : 'bg-yellow-500'
                      }`}
                      style={{ width: `${cat.avg_score}%` }}
                    />
                  </div>
                  <span className="text-sm font-semibold text-gray-700 w-12 text-right">
                    {cat.avg_score.toFixed(1)}
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* 雷达图 */}
        <div className="mt-6">
          <CategoryRadar categories={report.analysis.top_categories} />
        </div>
      </div>

      {/* 进步趋势 */}
      <div className="bg-white rounded-lg shadow-md p-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">
          📊 进步趋势
        </h2>

        <div className="flex items-center space-x-4 mb-4">
          <div
            className={`text-4xl font-bold ${
              report.analysis.improvement_trend > 0
                ? 'text-green-600'
                : report.analysis.improvement_trend < 0
                ? 'text-red-600'
                : 'text-gray-600'
            }`}
          >
            {report.analysis.improvement_trend > 0 && '+'}
            {report.analysis.improvement_trend.toFixed(1)}
          </div>

          <div>
            <div className="text-sm font-medium text-gray-700">
              较上周
              {report.analysis.improvement_trend > 0 ? '进步' : report.analysis.improvement_trend < 0 ? '下降' : '持平'}
            </div>
            <div className="text-xs text-gray-500">综合得分变化</div>
          </div>
        </div>

        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
          <div className="flex items-center space-x-2 text-sm">
            <span className="font-semibold text-blue-900">连续性得分:</span>
            <span className="text-blue-700">{report.analysis.consistency_score}/100</span>
            <span className="text-blue-600">
              {report.analysis.consistency_score >= 80
                ? '🔥 坚持得很好！'
                : report.analysis.consistency_score >= 60
                ? '👍 还不错'
                : '💪 需要更规律'}
            </span>
          </div>
        </div>
      </div>

      {/* 薄弱环节 */}
      {report.analysis.weak_areas && report.analysis.weak_areas.length > 0 && (
        <div className="bg-white rounded-lg shadow-md p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">
            ⚠️ 需要改进的地方
          </h2>

          <div className="space-y-4">
            {report.analysis.weak_areas.map((area) => (
              <div
                key={area.category}
                className="bg-yellow-50 border border-yellow-200 rounded-lg p-4"
              >
                <div className="flex items-center justify-between mb-2">
                  <h3 className="font-semibold text-gray-900">{area.category}</h3>
                  <span className="text-sm text-yellow-700">
                    平均分: {area.avg_score.toFixed(1)}
                  </span>
                </div>

                <div className="space-y-2">
                  <div>
                    <p className="text-sm font-medium text-gray-700 mb-1">
                      主要问题:
                    </p>
                    <ul className="text-sm text-gray-600 space-y-0.5">
                      {area.main_issues.map((issue, i) => (
                        <li key={i}>• {issue}</li>
                      ))}
                    </ul>
                  </div>

                  <div>
                    <p className="text-sm font-medium text-gray-700 mb-1">
                      改进建议:
                    </p>
                    <ul className="text-sm text-blue-600 space-y-0.5">
                      {area.recommended_focus.map((focus, i) => (
                        <li key={i}>✓ {focus}</li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 下周建议 */}
      <div className="bg-gradient-to-r from-green-50 to-blue-50 border border-green-200 rounded-lg p-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">
          💡 下周练习建议
        </h2>

        <div className="space-y-4">
          {/* 关注重点 */}
          <div>
            <h3 className="text-sm font-semibold text-gray-700 mb-2">
              🎯 关注重点
            </h3>
            <ul className="space-y-1">
              {report.recommendations.next_week_focus.map((focus, i) => (
                <li key={i} className="text-sm text-gray-700 flex items-start">
                  <span className="text-green-600 mr-2">✓</span>
                  <span>{focus}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* 推荐场景 */}
          {report.recommendations.recommended_scenes && 
           report.recommendations.recommended_scenes.length > 0 && (
            <div>
              <h3 className="text-sm font-semibold text-gray-700 mb-2">
                📚 推荐场景
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                {report.recommendations.recommended_scenes.slice(0, 4).map((scene: any) => (
                  <div
                    key={scene.id}
                    className="bg-white border border-gray-200 rounded-lg p-3"
                  >
                    <div className="font-medium text-sm text-gray-900">
                      {scene.title}
                    </div>
                    <div className="text-xs text-gray-500 mt-1">
                      {scene.category} • 难度 {scene.difficulty}/5
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 目标设定 */}
          <div className="bg-white rounded-lg p-4">
            <h3 className="text-sm font-semibold text-gray-700 mb-2">
              🎯 下周目标
            </h3>
            <div className="flex items-center justify-between text-sm">
              <span className="text-gray-600">建议练习频率:</span>
              <span className="font-semibold text-blue-600">
                {report.recommendations.target_frequency} 次/周
              </span>
            </div>
            {report.recommendations.difficulty_adjustment !== 0 && (
              <div className="flex items-center justify-between text-sm mt-2">
                <span className="text-gray-600">难度调整:</span>
                <span
                  className={`font-semibold ${
                    report.recommendations.difficulty_adjustment > 0
                      ? 'text-orange-600'
                      : 'text-green-600'
                  }`}
                >
                  {report.recommendations.difficulty_adjustment > 0
                    ? '↑ 提升挑战'
                    : '↓ 巩固基础'}
                </span>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* 鼓励语 */}
      <div className="bg-gradient-to-r from-purple-500 to-pink-500 text-white rounded-lg p-6 text-center">
        <p className="text-lg font-medium mb-2">
          {report.analysis.improvement_trend > 0
            ? '🎉 本周表现出色，继续加油！'
            : report.analysis.improvement_trend < 0
            ? '💪 不要气馁，每一次练习都是进步！'
            : '👍 稳扎稳打，持续进步！'}
        </p>
        <p className="text-sm text-purple-100">
          坚持练习，你的表达能力正在不断提升
        </p>
      </div>
    </div>
  )
}

