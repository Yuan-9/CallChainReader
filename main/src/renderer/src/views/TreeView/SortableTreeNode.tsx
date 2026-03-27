/**
 * 可拖拽排序的树节点包装组件
 *
 * 使用 @dnd-kit/sortable 的 useSortable hook 为 TreeNode 添加拖拽功能。
 * 仅支持同级节点间的拖拽排序，不支持跨层级移动。
 *
 * 拖拽时提供视觉反馈：
 * - 被拖拽节点半透明
 * - 拖拽手柄图标（⠿）在节点左侧
 */

import React from 'react'
import { useSortable } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import type { CallNode } from '../../../../shared/types'
import { TreeNode } from './TreeNode'

interface SortableTreeNodeProps {
  /** 当前节点数据 */
  node: CallNode
  /** 缩进层级（0 = 根节点） */
  depth: number
  /** IntelliJ 项目名，用于拼接 jetbrains:// 跳转链接 */
  projectName: string
}

export const SortableTreeNode: React.FC<SortableTreeNodeProps> = ({
  node,
  depth,
  projectName
}) => {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging
  } = useSortable({
    id: node.id
  })

  const style: React.CSSProperties = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
    position: 'relative' as const
  }

  return (
    <div ref={setNodeRef} style={style} {...attributes}>
      <TreeNode
        node={node}
        depth={depth}
        projectName={projectName}
        dragHandleProps={listeners}
      />
    </div>
  )
}
