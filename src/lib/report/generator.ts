import db from '../db/index'
import { startOfWeek, endOfWeek, format, subWeeks } from 'date-fns'
import { getUserSessions, getUserStats, analyzeUserWeaknesses } from '../db/sessions'
import { searchScenesByVector } from '../db/scenes'
import { nanoid } from 'nanoid'
import type { WeeklyReport, CategoryPerformance, WeakArea } from '@/types'

export async function generateWeeklyReport(
  userId: string,
  weekStart?: Date
): Promise<WeeklyReport> {
  const start = weekStart || startOfWeek(new Date(), { weekStartsOn: 1 }) // 周一开始
  const end = endOfWeek(start, { weekStartsOn: 1 })

  const startStr = format(start, 'yyyy-MM-dd')
  const endStr = format(end, 'yyyy-MM-dd 23:59:59')

  console.log(`📊 生成周报告: ${startStr} ~ ${endStr}`)

  // 1. 获取本周数据
  const sessions = getUserSessions(userId, {
    startDate: startStr,
    endDate: endStr
  })

  if (sessions.length === 0) {
    throw new Error('本周无练习记录，无法生成报告')
  }

  // 2. 计算基础统计
  const stats = calculateWeeklyStats(sessions)

  // 3. 分析类别表现
  const categoryPerformance = analyzeCategoryPerformance(sessions)

  // 4. 识别薄弱领域
  const weakAreas = await identifyWeakAreas(userId, sessions)

  // 5. 计算进步趋势
  const improvementTrend = await calculateImprovementTrend(userId, sessions, startStr)

  // 6. 计算连续性得分
  const consistencyScore = calculateConsistencyScore(sessions, start, end)

  // 7. 生成下周建议
  const recommendations = await generateRecommendations(
    userId,
    categoryPerformance,
    weakAreas,
    improvementTrend
  )

  // 8. 保存报告
  const report: WeeklyReport = {
    id: nanoid(),
    user_id: userId,
    week_start: startStr,
    week_end: format(end, 'yyyy-MM-dd'),
    stats,
    analysis: {
      top_categories: categoryPerformance,
      weak_areas: weakAreas,
      improvement_trend: improvementTrend,
      consistency_score: consistencyScore
    },
    recommendations,
    created_at: new Date().toISOString()
  }

  saveWeeklyReport(report)

  return report
}

/**
 * 计算周统计数据
 */
function calculateWeeklyStats(sessions: any[]) {
  const totalSessions = sessions.length
  const totalDuration = sessions.reduce((sum, s) => sum + s.duration, 0)
  const avgScore = sessions.reduce((sum, s) => sum + (s.score_overall || 0), 0) / totalSessions

  // 计算完成率（基于用户设定的目标频率）
  const targetFrequency = 5 // 可以从用户偏好读取
  const completionRate = Math.min(100, (totalSessions / targetFrequency) * 100)

  return {
    total_sessions: totalSessions,
    total_duration: totalDuration,
    avg_score: Math.round(avgScore * 10) / 10,
    completion_rate: Math.round(completionRate)
  }
}

/**
 * 分析类别表现
 */
function analyzeCategoryPerformance(sessions: any[]): CategoryPerformance[] {
  const categoryMap = new Map<string, { scores: number[]; count: number }>()

  sessions.forEach(session => {
    const category = session.scene_category || session.category
    if (!category) return

    const current = categoryMap.get(category) || { scores: [], count: 0 }
    current.scores.push(session.score_overall || 0)
    current.count++
    categoryMap.set(category, current)
  })

  return Array.from(categoryMap.entries())
    .map(([category, data]) => ({
      category,
      session_count: data.count,
      avg_score: Math.round((data.scores.reduce((a, b) => a + b, 0) / data.count) * 10) / 10,
      improvement: 0 // 稍后计算
    }))
    .sort((a, b) => b.avg_score - a.avg_score)
}

/**
 * 识别薄弱领域
 */
async function identifyWeakAreas(userId: string, sessions: any[]): Promise<WeakArea[]> {
  const weakAreas: WeakArea[] = []

  // 按类别分组
  const categoryMap = new Map<string, any[]>()
  sessions.forEach(s => {
    const cat = s.scene_category || s.category
    if (!cat) return
    if (!categoryMap.has(cat)) categoryMap.set(cat, [])
    categoryMap.get(cat)!.push(s)
  })

  // 找出平均分低于70的类别
  for (const [category, categorySessions] of categoryMap.entries()) {
    const avgScore = categorySessions.reduce((sum, s) => sum + (s.score_overall || 0), 0) / categorySessions.length

    if (avgScore < 70) {
      // 分析主要问题
      const mainIssues = analyzeMainIssues(categorySessions)
      const recommendedFocus = generateFocusAreas(mainIssues)

      weakAreas.push({
        category,
        avg_score: Math.round(avgScore * 10) / 10,
        main_issues: mainIssues,
        recommended_focus: recommendedFocus
      })
    }
  }

  return weakAreas.sort((a, b) => a.avg_score - b.avg_score)
}

/**
 * 分析主要问题
 */
function analyzeMainIssues(sessions: any[]): string[] {
  const issues: string[] = []

  // 计算各维度平均分
  const avgStructure = sessions.reduce((sum, s) => sum + (s.score_structure || 0), 0) / sessions.length
  const avgContent = sessions.reduce((sum, s) => sum + (s.score_content || 0), 0) / sessions.length
  const avgTone = sessions.reduce((sum, s) => sum + (s.score_tone || 0), 0) / sessions.length

  if (avgStructure < 70) issues.push('表达结构不够清晰')
  if (avgContent < 70) issues.push('内容完整性不足')
  if (avgTone < 70) issues.push('语气把握需要改进')

  // 从反馈中提取常见问题
  const improvementFeedback = sessions.flatMap(s => 
    JSON.parse(s.feedback_improvements || '[]')
  )
  
  const commonIssues = findCommonPatterns(improvementFeedback)
  issues.push(...commonIssues.slice(0, 2))

  return issues.slice(0, 3)
}

/**
 * 找出常见模式
 */
function findCommonPatterns(items: string[]): string[] {
  const counter = new Map<string, number>()
  
  items.forEach(item => {
    counter.set(item, (counter.get(item) || 0) + 1)
  })

  return Array.from(counter.entries())
    .sort((a, b) => b[1] - a[1])
    .map(([item]) => item)
}

/**
 * 生成关注领域
 */
function generateFocusAreas(issues: string[]): string[] {
  const focusMap: Record<string, string> = {
    '表达结构不够清晰': '练习使用"总-分-总"结构',
    '内容完整性不足': '列出要点清单，确保覆盖所有关键信息',
    '语气把握需要改进': '多注意场景氛围，调整措辞和语气',
    '缺少对客户具体诉求的确认': '多使用确认性提问',
    '方案较单一': '尝试提供2-3个可选方案'
  }

  return issues.map(issue => {
    for (const [key, value] of Object.entries(focusMap)) {
      if (issue.includes(key) || key.includes(issue)) {
        return value
      }
    }
    return `改进"${issue}"`
  }).slice(0, 3)
}

/**
 * 计算进步趋势
 */
async function calculateImprovementTrend(
  userId: string,
  currentSessions: any[],
  currentWeekStart: string
): Promise<number> {
  // 获取上周数据
  const lastWeekStart = format(subWeeks(new Date(currentWeekStart), 1), 'yyyy-MM-dd')
  const lastWeekEnd = format(subWeeks(new Date(currentWeekStart), 1), 'yyyy-MM-dd 23:59:59')

  const lastWeekSessions = getUserSessions(userId, {
    startDate: lastWeekStart,
    endDate: lastWeekEnd
  })

  if (lastWeekSessions.length === 0) {
    return 0 // 无法比较
  }

  const currentAvg = currentSessions.reduce((sum, s) => sum + (s.score_overall || 0), 0) / currentSessions.length
  const lastWeekAvg = lastWeekSessions.reduce((sum, s) => sum + (s.score_overall || 0), 0) / lastWeekSessions.length

  const improvement = currentAvg - lastWeekAvg
  return Math.round(improvement * 10) / 10
}

/**
 * 计算连续性得分
 */
function calculateConsistencyScore(sessions: any[], weekStart: Date, weekEnd: Date): number {
  // 统计练习的天数
  const practiceDays = new Set<string>()
  
  sessions.forEach(session => {
    const day = format(new Date(session.created_at), 'yyyy-MM-dd')
    practiceDays.add(day)
  })

  // 理想情况是每天都练习（7天）
  const score = (practiceDays.size / 7) * 100

  return Math.round(score)
}

/**
 * 生成下周建议
 */
async function generateRecommendations(
  userId: string,
  categoryPerformance: CategoryPerformance[],
  weakAreas: WeakArea[],
  improvementTrend: number
) {
  const recommendations: any = {
    next_week_focus: [],
    recommended_scenes: [],
    target_frequency: 5,
    difficulty_adjustment: 0
  }

  // 1. 确定下周重点
  if (weakAreas.length > 0) {
    recommendations.next_week_focus.push(
      `加强 ${weakAreas[0].category} 类场景练习`,
      ...weakAreas[0].recommended_focus.slice(0, 2)
    )
  } else if (categoryPerformance.length > 0) {
    const lowestCategory = categoryPerformance[categoryPerformance.length - 1]
    recommendations.next_week_focus.push(
      `继续提升 ${lowestCategory.category} 类场景表现`
    )
  }

  // 2. 推荐场景
  if (weakAreas.length > 0) {
    const weaknessAnalysis = await analyzeUserWeaknesses(userId, {
      recentDays: 7,
      scoreThreshold: 75
    })

    recommendations.recommended_scenes = weaknessAnalysis.recommendedScenes.slice(0, 5)
  }

  // 3. 调整频率
  if (improvementTrend > 5) {
    recommendations.target_frequency = 6 // 进步快，建议增加频率
    recommendations.next_week_focus.push('保持练习频率，趁热打铁')
  } else if (improvementTrend < -5) {
    recommendations.target_frequency = 4 // 退步了，可能练太多或压力大
    recommendations.next_week_focus.push('适当放慢节奏，注重质量而非数量')
  }

  // 4. 难度调整
  const avgScore = categoryPerformance.reduce((sum, c) => sum + c.avg_score, 0) / categoryPerformance.length
  
  if (avgScore > 85) {
    recommendations.difficulty_adjustment = 1 // 提升难度
    recommendations.next_week_focus.push('尝试挑战更高难度的场景')
  } else if (avgScore < 65) {
    recommendations.difficulty_adjustment = -1 // 降低难度
    recommendations.next_week_focus.push('先巩固基础场景，建立信心')
  }

  return recommendations
}

/**
 * 保存周报告到数据库
 */
function saveWeeklyReport(report: WeeklyReport) {
  const stmt = db.prepare(`
    INSERT OR REPLACE INTO weekly_reports (
      id, user_id, week_start, week_end,
      total_sessions, total_duration, avg_score,
      top_categories, weak_areas, improvement_rate,
      next_week_focus, recommended_scenes, target_frequency,
      report_data, created_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `)

  stmt.run(
    report.id,
    report.user_id,
    report.week_start,
    report.week_end,
    report.stats.total_sessions,
    report.stats.total_duration,
    report.stats.avg_score,
    JSON.stringify(report.analysis.top_categories),
    JSON.stringify(report.analysis.weak_areas),
    report.analysis.improvement_trend,
    JSON.stringify(report.recommendations.next_week_focus),
    JSON.stringify(report.recommendations.recommended_scenes),
    report.recommendations.target_frequency,
    JSON.stringify(report),
    report.created_at
  )

  console.log(`✅ 周报告已保存: ${report.id}`)
}

/**
 * 获取用户的历史周报告
 */
export function getUserWeeklyReports(userId: string, limit: number = 10): WeeklyReport[] {
  const reports = db.prepare(`
    SELECT * FROM weekly_reports
    WHERE user_id = ?
    ORDER BY week_start DESC
    LIMIT ?
  `).all(userId, limit) as any[]

  return reports.map(r => ({
    ...JSON.parse(r.report_data),
    id: r.id
  }))
}

/**
 * 获取特定周的报告
 */
export function getWeeklyReport(userId: string, weekStart: string): WeeklyReport | null {
  const report = db.prepare(`
    SELECT * FROM weekly_reports
    WHERE user_id = ? AND week_start = ?
  `).get(userId, weekStart) as any

  if (!report) return null

  return {
    ...JSON.parse(report.report_data),
    id: report.id
  }
}

