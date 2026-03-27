/**
 * 面包屑导航组件
 *
 * 显示当前选中节点从根到自身的完整路径。
 * 通过 UIStore 的 breadcrumbPath 获取路径节点列表，
 * 使用 parseFullMethod 提取短名展示。
 * 点击面包屑中的某个节点可快速跳转选中该节点。
 */

import React, { useCallback } from 'react'
import { RightOutlined } from '@ant-design/icons'
import { useUIStore } from '../../stores/useUIStore'
import { parseFullMethod } from '../../utils/methodParser'

export const Breadcrumb: React.FC = () => {
  const { breadcrumbPath, selectNode } = useUIStore()

  const handleClick = useCallback(
    (nodeId: string) => {
      selectNode(nodeId)
    },
    [selectNode]
  )

  if (breadcrumbPath.length === 0) {
    return (
      <div className="text-xs text-gray-400">
        <span>点击节点查看路径</span>
      </div>
    )
  }

  return (
    <div className="flex items-center gap-1 text-xs overflow-x-auto whitespace-nowrap">
      {breadcrumbPath.map((node, index) => {
        const parsed = parseFullMethod(node.fullMethod)
        const isLast = index === breadcrumbPath.length - 1

        return (
          <React.Fragment key={node.id}>
            <span
              className={`cursor-pointer rounded px-1.5 py-0.5 transition-colors ${
                isLast
                  ? 'text-blue-600 font-medium bg-blue-50'
                  : 'text-gray-500 hover:text-gray-700 hover:bg-gray-100'
              }`}
              onClick={() => handleClick(node.id)}
              title={node.fullMethod}
            >
              {parsed.shortName}
            </span>
            {!isLast && <RightOutlined className="text-gray-300 text-[10px]" />}
          </React.Fragment>
        )
      })}
    </div>
  )
}
