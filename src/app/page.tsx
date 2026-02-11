import Link from 'next/link'
import { Suspense } from 'react'
import DashboardStats from '@/components/DashboardStats'
import RecentSessions from '@/components/RecentSessions'
import QuickPractice from '@/components/QuickPractice'
import WeeklyProgress from '@/components/WeeklyProgress'

export default function HomePage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <header className="mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-2">
            场景表达练习系统
          </h1>
          <p className="text-gray-600">
            坚持练习，提升表达能力
          </p>
        </header>

        {/* Quick Actions */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
          <Link
            href="/practice"
            className="bg-white rounded-lg shadow-md p-6 hover:shadow-lg transition-shadow cursor-pointer"
          >
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-lg font-semibold text-gray-900">
                  开始练习
                </h3>
                <p className="text-sm text-gray-600">
                  随机或选择场景
                </p>
              </div>
              <div className="text-4xl">🎯</div>
            </div>
          </Link>

          <Link
            href="/scenes"
            className="bg-white rounded-lg shadow-md p-6 hover:shadow-lg transition-shadow cursor-pointer"
          >
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-lg font-semibold text-gray-900">
                  场景库
                </h3>
                <p className="text-sm text-gray-600">
                  浏览所有场景
                </p>
              </div>
              <div className="text-4xl">📚</div>
            </div>
          </Link>

          <Link
            href="/report"
            className="bg-white rounded-lg shadow-md p-6 hover:shadow-lg transition-shadow cursor-pointer"
          >
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-lg font-semibold text-gray-900">
                  学习报告
                </h3>
                <p className="text-sm text-gray-600">
                  查看进步轨迹
                </p>
              </div>
              <div className="text-4xl">📊</div>
            </div>
          </Link>
        </div>

        {/* Main Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left Column - Stats & Progress */}
          <div className="lg:col-span-2 space-y-6">
            <Suspense fallback={<StatsLoadingSkeleton />}>
              <DashboardStats />
            </Suspense>

            <Suspense fallback={<ChartLoadingSkeleton />}>
              <WeeklyProgress />
            </Suspense>

            <Suspense fallback={<ListLoadingSkeleton />}>
              <RecentSessions />
            </Suspense>
          </div>

          {/* Right Column - Quick Practice */}
          <div className="space-y-6">
            <Suspense fallback={<CardLoadingSkeleton />}>
              <QuickPractice />
            </Suspense>
          </div>
        </div>
      </div>
    </div>
  )
}

// Loading Skeletons
function StatsLoadingSkeleton() {
  return (
    <div className="bg-white rounded-lg shadow-md p-6 animate-pulse">
      <div className="h-6 bg-gray-200 rounded w-1/3 mb-4"></div>
      <div className="grid grid-cols-4 gap-4">
        {[1, 2, 3, 4].map(i => (
          <div key={i} className="space-y-2">
            <div className="h-8 bg-gray-200 rounded"></div>
            <div className="h-4 bg-gray-200 rounded"></div>
          </div>
        ))}
      </div>
    </div>
  )
}

function ChartLoadingSkeleton() {
  return (
    <div className="bg-white rounded-lg shadow-md p-6 animate-pulse">
      <div className="h-6 bg-gray-200 rounded w-1/4 mb-4"></div>
      <div className="h-64 bg-gray-200 rounded"></div>
    </div>
  )
}

function ListLoadingSkeleton() {
  return (
    <div className="bg-white rounded-lg shadow-md p-6 animate-pulse">
      <div className="h-6 bg-gray-200 rounded w-1/3 mb-4"></div>
      <div className="space-y-3">
        {[1, 2, 3].map(i => (
          <div key={i} className="h-20 bg-gray-200 rounded"></div>
        ))}
      </div>
    </div>
  )
}

function CardLoadingSkeleton() {
  return (
    <div className="bg-white rounded-lg shadow-md p-6 animate-pulse">
      <div className="h-6 bg-gray-200 rounded w-2/3 mb-4"></div>
      <div className="space-y-3">
        <div className="h-4 bg-gray-200 rounded"></div>
        <div className="h-4 bg-gray-200 rounded"></div>
        <div className="h-10 bg-gray-200 rounded"></div>
      </div>
    </div>
  )
}
