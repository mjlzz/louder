import type { Scene } from '@/types'

interface Props {
  scene: Scene
  onStart: (scene: Scene) => void
}

export default function SceneCard({ scene, onStart }: Props) {
  return (
    <div className="bg-white border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow">
      <div className="flex items-start justify-between mb-3">
        <h3 className="text-base font-semibold text-gray-900 line-clamp-2">
          {scene.title}
        </h3>
        <span className="text-xs bg-blue-100 text-blue-700 px-2 py-1 rounded flex-shrink-0 ml-2">
          {scene.category}
        </span>
      </div>

      <p className="text-sm text-gray-600 mb-3 line-clamp-2">
        {scene.description}
      </p>

      <div className="flex items-center justify-between mb-3">
        <div className="flex space-x-1">
          {[1, 2, 3, 4, 5].map(level => (
            <div
              key={level}
              className={`w-4 h-1.5 rounded ${
                level <= scene.difficulty ? 'bg-yellow-400' : 'bg-gray-200'
              }`}
            />
          ))}
        </div>
        <span className="text-xs text-gray-500">
          难度 {scene.difficulty}/5
        </span>
      </div>

      {scene.tags && scene.tags.length > 0 && (
        <div className="flex flex-wrap gap-1 mb-3">
          {scene.tags.slice(0, 3).map(tag => (
            <span
              key={tag}
              className="text-xs bg-gray-100 text-gray-600 px-2 py-0.5 rounded"
            >
              #{tag}
            </span>
          ))}
        </div>
      )}

      <button
        onClick={() => onStart(scene)}
        className="w-full bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium py-2 rounded-lg transition-colors"
      >
        开始练习
      </button>
    </div>
  )
}

