/**
 * 树状视图容器组件
 *
 * 从 useTreeStore 获取当前激活的 CallTrace，递归渲染 TreeNode。
 * 当没有数据时显示空状态占位。
 *
 * 集成 @dnd-kit 提供同级节点拖拽排序功能：
 * - DndContext 包裹整个树，统一处理拖拽事件
 * - 根节点列表和每级子节点列表各自拥有 SortableContext
 * - 拖拽完成后通过 store.reorderNode 更新数据并自动保存
 *
 * 这是 P0 核心视图，负责以缩进列表的形式展示调用链树结构。
 */

import React, { useCallback, useMemo } from 'react'
import {
  DndContext,
  closestCenter,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent
} from '@dnd-kit/core'
import {
  SortableContext,
  verticalListSortingStrategy
} from '@dnd-kit/sortable'
import { useTreeStore } from '../../stores/useTreeStore'
import { useProjectStore } from '../../stores/useProjectStore'
import { EmptyState } from '../../components/common/EmptyState'
import { SortableTreeNode } from './SortableTreeNode'

export const TreeView: React.FC = () => {
  const traces = useTreeStore((s) => s.traces)
  const activeTraceIndex = useTreeStore((s) => s.activeTraceIndex)
  const reorderNode = useTreeStore((s) => s.reorderNode)
  const selectedFile = useProjectStore((s) => s.selectedFile)

  const trace = traces[activeTraceIndex] ?? null

  // 配置拖拽传感器：需要移动至少 5px 才触发拖拽（避免误触）
  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 5
      }
    })
  )

  // 根节点 ID 列表（SortableContext 需要）
  const rootIds = useMemo(
    () => trace?.children.map((child) => child.id) ?? [],
    [trace?.children]
  )

  // 拖拽结束处理：同级节点重排
  const handleDragEnd = useCallback(
    (event: DragEndEvent) => {
      const { active, over } = event
      if (!over || active.id === over.id) return

      reorderNode(active.id as string, over.id as string)
    },
    [reorderNode]
  )

  // 没有选中文件
  if (!selectedFile) {
    return (
      <EmptyState title="未打开文件" description="请在左侧选择一个调用链文件" />
    )
  }

  // 文件已加载但没有 trace 数据
  if (!trace) {
    return (
      <EmptyState title="暂无调用链数据" description="当前文件没有调用链记录" />
    )
  }

  // trace 存在但没有子节点
  if (trace.children.length === 0) {
    return (
      <EmptyState title="调用链为空" description="右键可以添加根节点" />
    )
  }

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCenter}
      onDragEnd={handleDragEnd}
    >
      <SortableContext items={rootIds} strategy={verticalListSortingStrategy}>
        <div className="py-1">
          {trace.children.map((rootNode) => (
            <SortableTreeNode
              key={rootNode.id}
              node={rootNode}
              depth={0}
              projectName={trace.projectName}
            />
          ))}
        </div>
      </SortableContext>
    </DndContext>
  )
}
