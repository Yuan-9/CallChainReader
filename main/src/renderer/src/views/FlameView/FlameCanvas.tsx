/**
 * 火焰视图 Canvas 渲染层
 *
 * 使用 HTML5 Canvas API 高性能渲染火焰图矩形。
 * 包含以下交互功能：
 * - 矩形绘制（背景色、边框色、方法名、批注文字）
 * - 文字截断（truncateText）：当文字超出矩形宽度时自动截断并添加省略号
 * - hover 高亮：鼠标悬停时高亮矩形并显示完整信息 tooltip
 * - 单击选中节点（更新 UIStore.selectedNodeId）
 * - 双击跳转 IntelliJ（通过 jetbrains:// 协议）
 * - Canvas 平移/缩放交互（鼠标拖拽平移、滚轮缩放）
 */

import React, { useRef, useEffect, useCallback, useState } from 'react'
import type { FlameRect } from './useFlameLayout'
import { PADDING_X } from './useFlameLayout'
import { TAG_CANVAS_COLORS, MARK_CANVAS_BORDERS } from '../../assets/themes/tag-colors'
import { parseFullMethod } from '../../utils/methodParser'
import { buildJetBrainsUrl } from '../../utils/jetbrainsUrl'
import { useUIStore } from '../../stores/useUIStore'

interface FlameCanvasProps {
  /** 布局后的矩形数组 */
  rects: FlameRect[]
  /** Canvas 宽度 */
  width: number
  /** Canvas 高度 */
  height: number
  /** IntelliJ 项目名，用于拼接跳转链接 */
  projectName: string
}

/** 变换状态：平移 + 缩放 */
interface Transform {
  /** x 方向偏移量 */
  offsetX: number
  /** y 方向偏移量 */
  offsetY: number
  /** 缩放比例 */
  scale: number
}

/** 缩放范围限制 */
const MIN_SCALE = 0.1
const MAX_SCALE = 5
/** 选中节点的高亮边框宽度 */
const SELECTED_BORDER_WIDTH = 3
/** 选中节点的高亮边框颜色 */
const SELECTED_BORDER_COLOR = '#3B82F6' // blue-500
/** hover 高亮透明度叠加色 */
const HOVER_OVERLAY_COLOR = 'rgba(59, 130, 246, 0.08)'

// ─── Canvas 绘制工具函数 ───

/**
 * 截断文字：当文字超出指定宽度时，截断并添加省略号
 *
 * @param ctx Canvas 2D 上下文
 * @param text 原始文字
 * @param maxWidth 最大允许宽度（像素）
 * @returns 截断后的文字（可能带省略号）
 */
function truncateText(ctx: CanvasRenderingContext2D, text: string, maxWidth: number): string {
  if (maxWidth <= 0) return ''

  const measured = ctx.measureText(text)
  if (measured.width <= maxWidth) return text

  const ellipsis = '…'
  const ellipsisWidth = ctx.measureText(ellipsis).width

  if (ellipsisWidth >= maxWidth) return ''

  // 二分查找最大能容纳的字符数
  let lo = 0
  let hi = text.length
  while (lo < hi) {
    const mid = Math.ceil((lo + hi) / 2)
    const truncated = text.slice(0, mid)
    if (ctx.measureText(truncated).width + ellipsisWidth <= maxWidth) {
      lo = mid
    } else {
      hi = mid - 1
    }
  }

  return lo > 0 ? text.slice(0, lo) + ellipsis : ''
}

/**
 * 绘制单个矩形
 *
 * @param ctx Canvas 2D 上下文
 * @param rect 矩形布局信息
 * @param isHovered 是否处于 hover 状态
 * @param isSelected 是否处于选中状态
 */
function drawRect(
  ctx: CanvasRenderingContext2D,
  rect: FlameRect,
  isHovered: boolean,
  isSelected: boolean
): void {
  const tag = rect.node.tag || 'default'
  const mark = rect.node.mark || 'none'
  const colors = TAG_CANVAS_COLORS[tag]
  const border = MARK_CANVAS_BORDERS[mark]
  const parsed = parseFullMethod(rect.node.fullMethod)

  // ─── 背景 ───
  ctx.fillStyle = colors.bg
  ctx.fillRect(rect.x, rect.y, rect.width, rect.height)

  // ─── hover 叠加层 ───
  if (isHovered) {
    ctx.fillStyle = HOVER_OVERLAY_COLOR
    ctx.fillRect(rect.x, rect.y, rect.width, rect.height)
  }

  // ─── 边框 ───
  if (isSelected) {
    // 选中状态使用蓝色高亮边框
    ctx.strokeStyle = SELECTED_BORDER_COLOR
    ctx.lineWidth = SELECTED_BORDER_WIDTH
  } else if (border.width > 0) {
    // mark 标记边框
    ctx.strokeStyle = border.color
    ctx.lineWidth = border.width
  } else {
    // 默认边框
    ctx.strokeStyle = colors.border
    ctx.lineWidth = 1
  }
  ctx.strokeRect(rect.x, rect.y, rect.width, rect.height)

  // ─── 第一行：方法短名 ───
  const textMaxWidth = rect.width - PADDING_X * 2
  if (textMaxWidth > 0) {
    ctx.fillStyle = colors.text
    ctx.font = 'bold 12px monospace'
    ctx.textBaseline = 'middle'
    const shortName = truncateText(ctx, parsed.shortName, textMaxWidth)
    ctx.fillText(shortName, rect.x + PADDING_X, rect.y + 18)

    // ─── 第二行：批注 ───
    if (rect.node.note) {
      ctx.font = '11px sans-serif'
      ctx.globalAlpha = 0.7
      const noteText = truncateText(ctx, rect.node.note, textMaxWidth)
      ctx.fillText(noteText, rect.x + PADDING_X, rect.y + 36)
      ctx.globalAlpha = 1
    }
  }
}

/**
 * 根据屏幕坐标命中测试，找到鼠标下方的矩形
 *
 * @param rects 所有矩形
 * @param worldX 世界坐标 X
 * @param worldY 世界坐标 Y
 * @returns 命中的矩形或 null
 */
function hitTest(rects: FlameRect[], worldX: number, worldY: number): FlameRect | null {
  // 从后往前遍历（后绘制的在上层）
  for (let i = rects.length - 1; i >= 0; i--) {
    const r = rects[i]
    if (
      worldX >= r.x &&
      worldX <= r.x + r.width &&
      worldY >= r.y &&
      worldY <= r.y + r.height
    ) {
      return r
    }
  }
  return null
}

export const FlameCanvas: React.FC<FlameCanvasProps> = ({ rects, width, height, projectName }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const { selectedNodeId, selectNode } = useUIStore()

  // ─── 变换状态 ───
  const [transform, setTransform] = useState<Transform>({ offsetX: 0, offsetY: 0, scale: 1 })

  // ─── hover 状态 ───
  const [hoveredNodeId, setHoveredNodeId] = useState<string | null>(null)

  // ─── 拖拽状态 ───
  const isDraggingRef = useRef(false)
  const lastMouseRef = useRef({ x: 0, y: 0 })
  // 用于区分拖拽和点击的移动距离阈值
  const dragDistRef = useRef(0)

  // ─── 双击计时器 ───
  const clickTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const clickCountRef = useRef(0)

  /**
   * 将屏幕坐标转换为世界坐标
   */
  const screenToWorld = useCallback(
    (screenX: number, screenY: number) => {
      return {
        x: (screenX - transform.offsetX) / transform.scale,
        y: (screenY - transform.offsetY) / transform.scale
      }
    },
    [transform]
  )

  // ─── Canvas 绘制 ───
  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const ctx = canvas.getContext('2d')
    if (!ctx) return

    // 处理高 DPI 显示
    const dpr = window.devicePixelRatio || 1
    canvas.width = width * dpr
    canvas.height = height * dpr
    canvas.style.width = `${width}px`
    canvas.style.height = `${height}px`

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)

    // 清空画布
    ctx.clearRect(0, 0, width, height)

    // 应用变换
    ctx.save()
    ctx.translate(transform.offsetX, transform.offsetY)
    ctx.scale(transform.scale, transform.scale)

    // 绘制所有矩形
    for (const rect of rects) {
      const isHovered = rect.node.id === hoveredNodeId
      const isSelected = rect.node.id === selectedNodeId
      drawRect(ctx, rect, isHovered, isSelected)
    }

    ctx.restore()
  }, [rects, width, height, transform, hoveredNodeId, selectedNodeId])

  // ─── 鼠标移动：hover 检测 ───
  const handleMouseMove = useCallback(
    (e: React.MouseEvent<HTMLCanvasElement>) => {
      const canvas = canvasRef.current
      if (!canvas) return

      const rect = canvas.getBoundingClientRect()
      const screenX = e.clientX - rect.left
      const screenY = e.clientY - rect.top

      // 拖拽平移
      if (isDraggingRef.current) {
        const dx = e.clientX - lastMouseRef.current.x
        const dy = e.clientY - lastMouseRef.current.y
        dragDistRef.current += Math.abs(dx) + Math.abs(dy)
        lastMouseRef.current = { x: e.clientX, y: e.clientY }
        setTransform((prev) => ({
          ...prev,
          offsetX: prev.offsetX + dx,
          offsetY: prev.offsetY + dy
        }))
        return
      }

      // hover 检测
      const world = screenToWorld(screenX, screenY)
      const hit = hitTest(rects, world.x, world.y)
      const newHoveredId = hit ? hit.node.id : null

      if (newHoveredId !== hoveredNodeId) {
        setHoveredNodeId(newHoveredId)
        canvas.style.cursor = hit ? 'pointer' : 'grab'
      }
    },
    [rects, screenToWorld, hoveredNodeId]
  )

  // ─── 鼠标按下：开始拖拽 ───
  const handleMouseDown = useCallback((e: React.MouseEvent<HTMLCanvasElement>) => {
    if (e.button !== 0) return // 仅左键
    isDraggingRef.current = true
    dragDistRef.current = 0
    lastMouseRef.current = { x: e.clientX, y: e.clientY }

    const canvas = canvasRef.current
    if (canvas) canvas.style.cursor = 'grabbing'
  }, [])

  // ─── 鼠标松开：结束拖拽 / 触发点击 ───
  const handleMouseUp = useCallback(
    (e: React.MouseEvent<HTMLCanvasElement>) => {
      const wasDragging = isDraggingRef.current && dragDistRef.current > 5
      isDraggingRef.current = false

      const canvas = canvasRef.current
      if (canvas) canvas.style.cursor = hoveredNodeId ? 'pointer' : 'grab'

      // 如果是拖拽操作（移动距离 > 5px），不触发点击
      if (wasDragging) return

      // 命中测试
      if (!canvas) return
      const rect = canvas.getBoundingClientRect()
      const screenX = e.clientX - rect.left
      const screenY = e.clientY - rect.top
      const world = screenToWorld(screenX, screenY)
      const hit = hitTest(rects, world.x, world.y)

      if (!hit) {
        // 点击空白区域，取消选中
        selectNode(null)
        clickCountRef.current = 0
        if (clickTimerRef.current) {
          clearTimeout(clickTimerRef.current)
          clickTimerRef.current = null
        }
        return
      }

      // 双击检测
      clickCountRef.current++

      if (clickCountRef.current === 1) {
        // 第一次点击：延迟 250ms 判断是否为双击
        clickTimerRef.current = setTimeout(() => {
          // 单击：选中节点
          selectNode(hit.node.id)
          clickCountRef.current = 0
        }, 250)
      } else if (clickCountRef.current >= 2) {
        // 双击：跳转 IntelliJ
        if (clickTimerRef.current) {
          clearTimeout(clickTimerRef.current)
          clickTimerRef.current = null
        }
        clickCountRef.current = 0

        // 先选中节点
        selectNode(hit.node.id)

        // 跳转到 IntelliJ
        const url = buildJetBrainsUrl(projectName, hit.node.fullMethod)
        window.electronAPI.openExternal(url)
      }
    },
    [rects, screenToWorld, hoveredNodeId, projectName, selectNode]
  )

  // ─── 鼠标离开 Canvas ───
  const handleMouseLeave = useCallback(() => {
    isDraggingRef.current = false
    setHoveredNodeId(null)

    const canvas = canvasRef.current
    if (canvas) canvas.style.cursor = 'default'
  }, [])

  // ─── 滚轮缩放 ───
  const handleWheel = useCallback(
    (e: React.WheelEvent<HTMLCanvasElement>) => {
      e.preventDefault()

      const canvas = canvasRef.current
      if (!canvas) return

      const rect = canvas.getBoundingClientRect()
      const mouseX = e.clientX - rect.left
      const mouseY = e.clientY - rect.top

      // 缩放系数：向上滚动放大，向下滚动缩小
      const zoomFactor = e.deltaY < 0 ? 1.1 : 1 / 1.1

      setTransform((prev) => {
        const newScale = Math.max(MIN_SCALE, Math.min(MAX_SCALE, prev.scale * zoomFactor))
        const scaleRatio = newScale / prev.scale

        // 以鼠标位置为中心缩放
        const newOffsetX = mouseX - (mouseX - prev.offsetX) * scaleRatio
        const newOffsetY = mouseY - (mouseY - prev.offsetY) * scaleRatio

        return {
          offsetX: newOffsetX,
          offsetY: newOffsetY,
          scale: newScale
        }
      })
    },
    []
  )

  // ─── Tooltip ───
  const tooltipContent = React.useMemo(() => {
    if (!hoveredNodeId) return null
    const rect = rects.find((r) => r.node.id === hoveredNodeId)
    if (!rect) return null
    const parsed = parseFullMethod(rect.node.fullMethod)
    return {
      fullMethod: rect.node.fullMethod,
      shortName: parsed.shortName,
      note: rect.node.note,
      tag: rect.node.tag || 'default',
      mark: rect.node.mark || 'none'
    }
  }, [hoveredNodeId, rects])

  // 计算 tooltip 位置
  const [tooltipPos, setTooltipPos] = useState<{ x: number; y: number } | null>(null)

  const handleTooltipMove = useCallback(
    (e: React.MouseEvent<HTMLCanvasElement>) => {
      if (hoveredNodeId && !isDraggingRef.current) {
        const canvas = canvasRef.current
        if (canvas) {
          const rect = canvas.getBoundingClientRect()
          setTooltipPos({
            x: e.clientX - rect.left + 12,
            y: e.clientY - rect.top + 12
          })
        }
      } else {
        setTooltipPos(null)
      }
    },
    [hoveredNodeId]
  )

  // 组合 mousemove handler
  const handleCombinedMouseMove = useCallback(
    (e: React.MouseEvent<HTMLCanvasElement>) => {
      handleMouseMove(e)
      handleTooltipMove(e)
    },
    [handleMouseMove, handleTooltipMove]
  )

  return (
    <div className="relative" style={{ width, height }}>
      <canvas
        ref={canvasRef}
        style={{ width, height }}
        onMouseMove={handleCombinedMouseMove}
        onMouseDown={handleMouseDown}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseLeave}
        onWheel={handleWheel}
      />

      {/* Tooltip */}
      {tooltipContent && tooltipPos && (
        <div
          className="absolute pointer-events-none z-50 max-w-xs rounded-md bg-gray-800 px-3 py-2 text-sm text-white shadow-lg"
          style={{
            left: tooltipPos.x,
            top: tooltipPos.y
          }}
        >
          <div className="font-mono font-medium text-xs break-all">
            {tooltipContent.fullMethod}
          </div>
          {tooltipContent.note && (
            <div className="mt-1 text-gray-300 text-xs">{tooltipContent.note}</div>
          )}
          <div className="mt-1 flex gap-2 text-xs text-gray-400">
            {tooltipContent.tag !== 'default' && <span>[{tooltipContent.tag}]</span>}
            {tooltipContent.mark !== 'none' && <span>mark: {tooltipContent.mark}</span>}
          </div>
        </div>
      )}

      {/* 缩放比例指示器 */}
      <div className="absolute bottom-2 right-2 text-xs text-gray-400 bg-white/80 px-2 py-1 rounded select-none">
        {Math.round(transform.scale * 100)}%
      </div>
    </div>
  )
}
