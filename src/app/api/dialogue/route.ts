import { NextResponse } from 'next/server'
import { getScene } from '@/lib/db/scenes'
import OpenAI from 'openai'

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
  baseURL: process.env.OPENAI_BASE_URL
})

// POST - 对话交互
export async function POST(request: Request) {
  try {
    const { sceneId, action, history } = await request.json()

    const scene = getScene(sceneId)
    if (!scene) {
      return NextResponse.json(
        { error: 'Scene not found' },
        { status: 404 }
      )
    }

    if (action === 'start') {
      // 开始对话 - AI先说
      const initialMessage = await generateAIResponse(scene, [])
      return NextResponse.json({ message: initialMessage })
    } else if (action === 'continue') {
      // 继续对话
      const aiResponse = await generateAIResponse(scene, history)

      // 判断是否应该结束
      const shouldEnd = checkDialogueEnd(history, aiResponse)

      return NextResponse.json({
        message: aiResponse,
        shouldEnd
      })
    }

    return NextResponse.json(
      { error: 'Invalid action' },
      { status: 400 }
    )
  } catch (error) {
    console.error('Dialogue error:', error)
    return NextResponse.json(
      { error: 'Dialogue failed' },
      { status: 500 }
    )
  }
}

/**
 * 生成AI回应
 */
async function generateAIResponse(scene: any, history: any[]): Promise<string> {
  const systemPrompt = buildDialogueSystemPrompt(scene)
  const messages = buildDialogueMessages(scene, history)

  const response = await openai.chat.completions.create({
    model: process.env.OPENAI_MODEL || 'gpt-4-turbo-preview',
    messages: [
      { role: 'system', content: systemPrompt },
      ...messages
    ],
    temperature: 0.8,
    max_tokens: 300
  })

  return response.choices[0].message.content || '...'
}

/**
 * 构建系统提示词
 */
function buildDialogueSystemPrompt(scene: any): string {
  const persona = scene.ai_persona || {}

  let prompt = `你正在扮演一个角色，与用户进行场景对话练习。

【你的角色】
${persona.role || '对话对象'}

【场景背景】
${scene.description}
${scene.background || ''}

【你的特点】
`

  if (persona.initial_emotion) {
    prompt += `- 初始情绪强度: ${persona.initial_emotion}/10\n`
  }

  if (persona.triggers && persona.triggers.length > 0) {
    prompt += `- 会被以下行为激怒: ${persona.triggers.join('、')}\n`
  }

  if (persona.calm_factors && persona.calm_factors.length > 0) {
    prompt += `- 会被以下方式安抚: ${persona.calm_factors.join('、')}\n`
  }

  prompt += `
【对话指南】
1. 保持角色一致性，真实地反应情绪变化
2. 根据用户的回应调整你的态度和语气
3. 如果用户处理得当，逐渐变得友好
4. 如果用户处理不当，保持或加剧负面情绪
5. 使用自然的口语化表达，不要过于正式
6. 每次回应控制在50-100字
7. 当问题得到妥善解决后，可以表示满意并结束对话

【重要】
- 不要扮演用户
- 不要给用户建议
- 只说你的角色会说的话`

  return prompt
}

/**
 * 构建对话消息
 */
function buildDialogueMessages(scene: any, history: any[]) {
  const messages: any[] = []

  // 如果是第一条消息
  if (history.length === 0) {
    messages.push({
      role: 'user',
      content: `场景已设定，请以你的角色身份开始对话。根据角色设定，用自然的语气说出第一句话。`
    })
  } else {
    // 转换历史消息
    history.forEach(msg => {
      messages.push({
        role: msg.role === 'user' ? 'user' : 'assistant',
        content: msg.content
      })
    })
  }

  return messages
}

/**
 * 检查对话是否应该结束
 */
function checkDialogueEnd(history: any[], latestAIResponse: string): boolean {
  // 如果AI表示满意或问题解决
  const satisfiedKeywords = ['谢谢', '满意', '好的', '可以', '没问题了', '那就这样']
  const isSatisfied = satisfiedKeywords.some(keyword =>
    latestAIResponse.includes(keyword)
  )

  // 如果对话轮次过多（超过10轮）
  const userMessages = history.filter(m => m.role === 'user').length
  const tooManyRounds = userMessages >= 10

  return isSatisfied || tooManyRounds
}

