import { config } from 'dotenv';
config({ path: '.env.local' });

import OpenAI from 'openai'

const openai = new OpenAI({
    apiKey: process.env.OPENAI_API_KEY,
    timeout: 10000,
    maxRetries: 1
})

async function testOpenAI() {
    console.log('🧪 测试 OpenAI API 连接...\n')

    // 测试 1: 列出模型
    console.log('📝 测试 1: 列出可用模型')
    try {
        const models = await openai.models.list()
        console.log('✅ 成功获取模型列表')
        console.log(`   可用模型数: ${models.data.length}`)
    } catch (error: any) {
        console.error('❌ 失败:', error.message)
        return
    }

    // 测试 2: 简单完成
    console.log('\n📝 测试 2: 简单文本生成')
    try {
        console.time('响应时间')

        const response = await openai.chat.completions.create({
            model: process.env.OPENAI_MODEL || 'gpt-3.5-turbo',
            messages: [
                { role: 'user', content: '说"测试成功"' }
            ],
            max_tokens: 10
        })

        console.timeEnd('响应时间')
        console.log('✅ 响应:', response.choices[0].message.content)
    } catch (error: any) {
        console.error('❌ 失败:', error.message)
        if (error.code === 'ECONNREFUSED') {
            console.error('   网络连接被拒绝，可能需要配置代理')
        }
        if (error.code === 'ETIMEDOUT') {
            console.error('   连接超时，检查网络或代理设置')
        }
    }

    // 测试 3: JSON 模式
    console.log('\n📝 测试 3: JSON 模式生成')
    try {
        console.time('JSON响应时间')

        const response = await openai.chat.completions.create({
            model: process.env.OPENAI_MODEL || 'gpt-3.5-turbo',
            messages: [
                {
                    role: 'system',
                    content: '请以JSON格式返回。'
                },
                {
                    role: 'user',
                    content: '生成一个包含name和score字段的JSON对象'
                }
            ],
            response_format: { type: 'json_object' }
        })

        console.timeEnd('JSON响应时间')
        console.log('✅ JSON响应:', response.choices[0].message.content)
    } catch (error: any) {
        console.error('❌ 失败:', error.message)
    }

    console.log('\n✅ 测试完成！')
}

testOpenAI()
