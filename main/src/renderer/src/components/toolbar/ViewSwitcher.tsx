/**
 * 视图切换标签页组件
 *
 * 提供树状视图和火焰视图之间的切换功能。
 * 通过 UIStore 的 switchView 动作控制当前激活的视图类型。
 */

import React from 'react'
import { useUIStore, ViewType } from '../../stores/useUIStore'

/** 视图选项配置 */
const VIEW_OPTIONS: { key: ViewType; label: string; icon: string }[] = [
  { key: 'tree', label: '树状视图', icon: '🌳' },
  { key: 'flame', label: '火焰视图', icon: '🔥' }
]

export const ViewSwitcher: React.FC = () => {
  const { activeView, switchView } = useUIStore()

  return (
    <div className="flex items-center gap-1">
      {VIEW_OPTIONS.map(({ key, label, icon }) => (
        <button
          key={key}
          className={`px-3 py-1 text-sm rounded-md transition-colors ${
            activeView === key
              ? 'bg-blue-50 text-blue-600 font-medium'
              : 'text-gray-500 hover:text-gray-700 hover:bg-gray-50'
          }`}
          onClick={() => switchView(key)}
        >
          {icon} {label}
        </button>
      ))}
    </div>
  )
}
