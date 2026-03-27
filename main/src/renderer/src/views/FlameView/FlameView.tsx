/**
 * 火焰视图容器组件
 *
 * 从 useTreeStore 获取当前激活的 CallTrace，使用 useFlameLayout 计算布局，
 * 将结果传递给 FlameCanvas 进行 Canvas 渲染。
 *
 * 负责：
 * - 管理 Canvas 尺寸（通过 ResizeObserver 自动适应容器大小）
 * - 获取调用链数据并传递给布局 Hook
 * - 空状态展示
 *
 * 这是 P1 增强视图，以火焰图形式展示调用链，方便从全局视角观察调用深度和广度。
 */

import React, { useRef, useState, useEffect } from 'react'
import { useTreeStore } from '../../stores/useTreeStore'
import { useProjectStore } from '../../stores/useProjectStore'
import { EmptyState } from '../../components/common/EmptyState'
import { useFlameLayout } from './useFlameLayout'
import { FlameCanvas } from './FlameCanvas'

export const FlameView: React.FC = () => {
  const traces = useTreeStore((s) => s.traces)
  const activeTraceIndex = useTreeStore((s) => s.activeTraceIndex)
  const selectedFile = useProjectStore((s) => s.selectedFile)

  const trace = traces[activeTraceIndex] ?? null

  // ─── 容器尺寸管理 ───
  const containerRef = useRef<HTMLDivElement>(null)
  const [containerSize, setContainerSize] = useState({ width: 0, height: 0 })

  useEffect(() => {
    const container = containerRef.current
    if (!container) return

    // 初始尺寸
    const { width, height } = container.getBoundingClientRect()
    setContainerSize({ width, height })

    // 监听容器尺寸变化
    const resizeObserver = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const { width: w, height: h } = entry.contentRect
        setContainerSize({ width: w, height: h })
      }
    })

    resizeObserver.observe(container)

    return () => {
      resizeObserver.disconnect()
    }
  }, [])

  // ─── 布局计算 ───
  const roots = trace?.children ?? []
  const rects = useFlameLayout(roots)

  // ─── 空状态处理 ───

  // 没有选中文件
  if (!selectedFile) {
    return (
      <EmptyState
        title="未打开文件"
        description="请在左侧选择一个调用链文件"
      />
    )
  }

  // 文件已加载但没有 trace 数据
  if (!trace) {
    return (
      <EmptyState
        title="暂无调用链数据"
        description="当前文件没有调用链记录"
      />
    )
  }

  // trace 存在但没有子节点
  if (trace.children.length === 0) {
    return (
      <EmptyState
        title="调用链为空"
        description="请先在树状视图中添加节点"
      />
    )
  }

  return (
    <div ref={containerRef} className="w-full h-full min-h-0">
      {containerSize.width > 0 && containerSize.height > 0 && (
        <FlameCanvas
          rects={rects}
          width={containerSize.width}
          height={containerSize.height}
          projectName={trace.projectName}
        />
      )}
    </div>
  )
}
