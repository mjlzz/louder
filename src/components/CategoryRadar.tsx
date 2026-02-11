'use client'

import { useEffect, useRef } from 'react'

interface Props {
  categories: Array<{
    category: string
    avg_score: number
  }>
}

export default function CategoryRadar({ categories }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    if (!canvasRef.current || categories.length === 0) return

    const canvas = canvasRef.current
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    // 设置画布大小
    const size = 300
    canvas.width = size
    canvas.height = size

    const centerX = size / 2
    const centerY = size / 2
    const radius = size / 2 - 40

    // 清空画布
    ctx.clearRect(0, 0, size, size)

    // 绘制网格
    ctx.strokeStyle = '#e5e7eb'
    ctx.lineWidth = 1

    const levels = 5
    for (let i = 1; i <= levels; i++) {
      const r = (radius / levels) * i

      ctx.beginPath()
      for (let j = 0; j < categories.length; j++) {
        const angle = (Math.PI * 2 * j) / categories.length - Math.PI / 2
        const x = centerX + r * Math.cos(angle)
        const y = centerY + r * Math.sin(angle)

        if (j === 0) {
          ctx.moveTo(x, y)
        } else {
          ctx.lineTo(x, y)
        }
      }
      ctx.closePath()
      ctx.stroke()
    }

    // 绘制轴线
    ctx.strokeStyle = '#d1d5db'
    for (let i = 0; i < categories.length; i++) {
      const angle = (Math.PI * 2 * i) / categories.length - Math.PI / 2

      ctx.beginPath()
      ctx.moveTo(centerX, centerY)
      ctx.lineTo(
        centerX + radius * Math.cos(angle),
        centerY + radius * Math.sin(angle)
      )
      ctx.stroke()
    }

    // 绘制数据多边形
    ctx.fillStyle = 'rgba(59, 130, 246, 0.3)'
    ctx.strokeStyle = 'rgba(59, 130, 246, 1)'
    ctx.lineWidth = 2

    ctx.beginPath()
    categories.forEach((cat, i) => {
      const angle = (Math.PI * 2 * i) / categories.length - Math.PI / 2
      const r = (radius * cat.avg_score) / 100
      const x = centerX + r * Math.cos(angle)
      const y = centerY + r * Math.sin(angle)

      if (i === 0) {
        ctx.moveTo(x, y)
      } else {
        ctx.lineTo(x, y)
      }

      // 绘制数据点
      ctx.fillStyle = 'rgba(59, 130, 246, 1)'
      ctx.beginPath()
      ctx.arc(x, y, 4, 0, Math.PI * 2)
      ctx.fill()
    })
    ctx.closePath()
    ctx.fill()
    ctx.stroke()

    // 绘制标签
    ctx.fillStyle = '#374151'
    ctx.font = '12px sans-serif'
    ctx.textAlign = 'center'

    categories.forEach((cat, i) => {
      const angle = (Math.PI * 2 * i) / categories.length - Math.PI / 2
      const labelDistance = radius + 25
      const x = centerX + labelDistance * Math.cos(angle)
      const y = centerY + labelDistance * Math.sin(angle)

      ctx.fillText(cat.category, x, y)
      ctx.fillText(cat.avg_score.toFixed(1), x, y + 15)
    })
  }, [categories])

  if (categories.length === 0) {
    return <div className="text-center text-gray-500 py-8">暂无数据</div>
  }

  return (
    <div className="flex justify-center">
      <canvas ref={canvasRef} className="max-w-full" />
    </div>
  )
}

