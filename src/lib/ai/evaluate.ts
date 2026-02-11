import { config } from 'dotenv';
config({ path: '.env.local' });

import OpenAI from 'openai'
import { getScene } from '../db/scenes'

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
  baseURL: process.env.OPENAI_BASE_URL,
  timeout: 150000,  // 150秒超时
  maxRetries: 2     // 最多重试2次
})

export interface EvaluationResult {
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
}

/**
 * 评估用户表达
 */
export async function evaluateExpression(
  sceneId: string,
  userContent: string,
  mode: 'single' | 'dialogue',
  dialogueHistory?: any[]
): Promise<EvaluationResult> {
  const scene = getScene(sceneId)
  if (!scene) {
    throw new Error('Scene not found')
  }

  const prompt = buildEvaluationPrompt(scene, userContent, mode, dialogueHistory)

  try {
    console.log('AI评估:', prompt)
    const response = await openai.chat.completions.create({
      model: process.env.OPENAI_MODEL || 'gpt-4-turbo-preview',
      messages: [
        {
          role: 'system',
          content: '你是一个专业的沟通表达教练，擅长评估和指导人们的表达能力。'
        },
        {
          role: 'user',
          content: prompt
        }
      ],
      temperature: 0.7,
      response_format: { type: 'json_object' }
    })
    console.log('AI评估响应:', response)

    const result = JSON.parse(response.choices[0].message.content || '{}')

    return {
      scores: {
        structure: result.scores?.structure || 0,
        content: result.scores?.content || 0,
        tone: result.scores?.tone || 0,
        adaptability: result.scores?.adaptability,
        creativity: result.scores?.creativity || 0,
        overall: result.scores?.overall || 0
      },
      feedback: {
        strengths: result.feedback?.strengths || [],
        improvements: result.feedback?.improvements || [],
        suggestions: result.feedback?.suggestions || []
      }
    }
  } catch (error) {
    console.error('AI评估失败:', error)
    throw new Error('Evaluation failed')
  }
}

function buildEvaluationPrompt(
  scene: any,
  userContent: string,
  mode: string,
  dialogueHistory?: any[]
): string {
  let prompt = `
请评估以下场景表达练习的表现。

【场景信息】
标题：${scene.title}
类别：${scene.category}
难度：${scene.difficulty}/5
描述：${scene.description}
背景：${scene.background || '无'}
关键挑战：${scene.key_challenges?.join('、') || '无'}
评估重点：${scene.evaluation_focus?.join('、') || '无'}

【练习模式】
${mode === 'single' ? '单向表达' : '对话模拟'}

`

  if (mode === 'dialogue' && dialogueHistory && dialogueHistory.length > 0) {
    prompt += `【对话历史】\n`
    dialogueHistory.forEach((msg, i) => {
      prompt += `${msg.role === 'user' ? '用户' : 'AI'}：${msg.content}\n`
    })
  }

  prompt += `
【用户表达】
${userContent}

请从以下维度评分（0-100分）并提供反馈：

1. **结构逻辑** (structure): 表达是否有清晰的结构和逻辑
2. **内容完整性** (content): 是否覆盖了场景的关键点
3. **语气得体性** (tone): 用词和语气是否适合场景
${mode === 'dialogue' ? '4. **应变能力** (adaptability): 是否能灵活应对对话\n' : ''}
5. **创新性** (creativity): 是否有亮点或创新的表达方式
6. **综合得分** (overall): 总体表现

请以JSON格式返回，包含：
{
  "scores": {
    "structure": 数字,
    "content": 数字,
    "tone": 数字,
    ${mode === 'dialogue' ? '"adaptability": 数字,' : ''}
    "creativity": 数字,
    "overall": 数字
  },
  "feedback": {
    "strengths": ["优点1", "优点2", "优点3"],
    "improvements": ["改进点1", "改进点2"],
    "suggestions": ["具体建议1", "具体建议2", "具体建议3"]
  }
}
`

  return prompt
}

