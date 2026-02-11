'use client'

import { useEffect, useRef } from 'react'

interface Props {
  data: Array<{ date: string; score: number }>
}

export default function ProgressChart({ data }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    if (!canvasRef.current || data.length === 0) return

    const canvas = canvasRef.current
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    // 设置画布大小
    const width = canvas.clientWidth
    const height = 200
    canvas.width = width
    canvas.height = height

    // 清空画布
    ctx.clearRect(0, 0, width, height)

    // 计算坐标
    const padding = 40
    const chartWidth = width - padding * 2
    const chartHeight = height - padding * 2

    const maxScore = 100
    const minScore = 0

    // 绘制坐标轴
    ctx.strokeStyle = '#e5e7eb'
    ctx.lineWidth = 1

    // Y轴刻度
    for (let i = 0; i <= 5; i++) {
      const y = padding + (chartHeight / 5) * i
      ctx.beginPath()
      ctx.moveTo(padding, y)
      ctx.lineTo(width - padding, y)
      ctx.stroke()

      const score = maxScore - (maxScore - minScore) * (i / 5)
      ctx.fillStyle = '#9ca3af'
      ctx.font = '12px sans-serif'
      ctx.textAlign = 'right'
      ctx.fillText(score.toFixed(0), padding - 10, y + 4)
    }

    // 绘制数据线
    if (data.length > 1) {
      const pointSpacing = chartWidth / (data.length - 1)

      ctx.strokeStyle = '#3b82f6'
      ctx.lineWidth = 2
      ctx.beginPath()

      data.forEach((point, index) => {
        const x = padding + index * pointSpacing
        const y =
          padding +
          chartHeight -
          ((point.score - minScore) / (maxScore - minScore)) * chartHeight

        if (index === 0) {
          ctx.moveTo(x, y)
        } else {
          ctx.lineTo(x, y)
        }
      })

      ctx.stroke()

      // 绘制数据点
      data.forEach((point, index) => {
        const x = padding + index * pointSpacing
        const y =
          padding +
          chartHeight -
          ((point.score - minScore) / (maxScore - minScore)) * chartHeight

        ctx.fillStyle = '#3b82f6'
        ctx.beginPath()
        ctx.arc(x, y, 4, 0, Math.PI * 2)
        ctx.fill()

        // 绘制日期标签
        if (index % Math.ceil(data.length / 5) === 0) {
          ctx.fillStyle = '#6b7280'
          ctx.font = '10px sans-serif'
          ctx.textAlign = 'center'
          ctx.fillText(point.date, x, height - 10)
        }
      })
    }
  }, [data])

  if (data.length === 0) {
    return (
      <div className="text-center text-gray-500 py-8">
        暂无数据
      </div>
    )
  }

  return (
    <div className="w-full">
      <canvas ref={canvasRef} className="w-full" />
    </div>
  )
}

