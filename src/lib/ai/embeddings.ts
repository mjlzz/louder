import { config } from 'dotenv';
config({ path: '.env.local' });

import OpenAI from 'openai'

const openai = new OpenAI({
  apiKey: process.env.EMBEDDING_API_KEY,
  baseURL: process.env.EMBEDDING_BASE_URL
})

/**
 * 生成文本向量
 */
export async function generateEmbedding(text: string): Promise<number[]> {
  try {
    const response = await openai.embeddings.create({
      model: process.env.TEXT_EMBEDDING_MODEL || 'text-embedding-ada-002',
      input: text
    })

    return response.data[0].embedding
  } catch (error) {
    console.error('生成向量失败:', error)
    throw new Error('Failed to generate embedding')
  }
}

/**
 * 批量生成向量
 */
export async function generateEmbeddings(texts: string[]): Promise<number[][]> {
  try {
    const response = await openai.embeddings.create({
      model: process.env.TEXT_EMBEDDING_MODEL || 'text-embedding-ada-002',
      input: texts
    })

    return response.data.map(d => d.embedding)
  } catch (error) {
    console.error('批量生成向量失败:', error)
    throw new Error('Failed to generate embeddings')
  }
}

