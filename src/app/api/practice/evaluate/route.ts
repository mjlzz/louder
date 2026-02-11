import { NextResponse } from 'next/server'
import { evaluateExpression } from '@/lib/ai/evaluate'
import { addPracticeSession } from '@/lib/db/sessions'

export async function POST(request: Request) {
  try {
    const {
      userId,
      sceneId,
      mode,
      userContent,
      dialogueHistory,
      duration
    } = await request.json()

    // ✅ 验证输入
    if (!userId || !sceneId || !mode || !userContent) {
      return NextResponse.json(
        { error: '缺少必需参数' },
        { status: 400 }
      )
    }

    console.log('开始评估...', { userId, sceneId, mode })

    // 1. AI评估
    const evaluation = await evaluateExpression(
      sceneId,
      userContent,
      mode,
      dialogueHistory
    )

    console.log('评估完成:', evaluation)

    // ✅ 验证评估结果
    if (!evaluation || !evaluation.scores || !evaluation.feedback) {
      console.error('评估结果不完整:', evaluation)
      return NextResponse.json(
        { error: '评估失败，请重试' },
        { status: 500 }
      )
    }

    // 2. 保存练习记录
    const sessionId = await addPracticeSession({
      user_id: userId,
      scene_id: sceneId,
      mode,
      user_content: userContent,
      dialogue_history: dialogueHistory,
      score_structure: evaluation.scores.structure,
      score_content: evaluation.scores.content,
      score_tone: evaluation.scores.tone,
      score_adaptability: evaluation.scores.adaptability,
      score_creativity: evaluation.scores.creativity,
      score_overall: evaluation.scores.overall,
      feedback_strengths: evaluation.feedback.strengths,
      feedback_improvements: evaluation.feedback.improvements,
      feedback_suggestions: evaluation.feedback.suggestions,
      duration,
      word_count: userContent.length,
      attempt_number: 0
    })

    console.log('保存练习记录:', sessionId)

    // ✅ 返回完整数据
    return NextResponse.json({
      sessionId,
      evaluation  // ✅ 确保返回 evaluation
    })
  } catch (error: any) {
    console.error('Evaluation error:', error)
    return NextResponse.json(
      { 
        error: 'Evaluation failed',
        message: error.message 
      },
      { status: 500 }
    )
  }
}
