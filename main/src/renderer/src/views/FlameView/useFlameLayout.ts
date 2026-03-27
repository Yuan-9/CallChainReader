/**
 * 火焰视图布局算法 Hook
 *
 * 将 CallNode 树结构转换为扁平的 FlameRect 数组，
 * 每个 FlameRect 包含节点的位置和尺寸信息，供 Canvas 渲染使用。
 *
 * 布局策略：
 * - 每个节点占一行（从上到下按层级排列）
 * - 同级节点从左到右排列
 * - 父节点的宽度 >= 子节点宽度之和
 * - 叶子节点宽度由文字长度决定（有最小宽度保底）
 *
 * 性能优化：
 * - 使用 widthCache 缓存每个节点的计算宽度，避免重复递归（线性时间复杂度）
 * - 使用 useMemo 根据 roots 引用变化决定是否重新布局
 */

import { useMemo } from 'react'
import type { CallNode } from '../../../../shared/types'

/** 矩形布局信息 */
export interface FlameRect {
  /** 关联的调用节点 */
  node: CallNode
  /** 起始 x 坐标（像素） */
  x: number
  /** 起始 y 坐标（像素） */
  y: number
  /** 矩形宽度（像素） */
  width: number
  /** 矩形高度（像素，固定值） */
  height: number
  /** 层级深度 */
  depth: number
}

/** 矩形高度（两行文字：方法名 + 批注） */
export const RECT_HEIGHT = 52
/** 矩形间水平间距 */
export const RECT_GAP = 4
/** 行间距（上下层之间） */
export const ROW_GAP = 2
/** 等宽字体每字符近似宽度 */
const CHAR_WIDTH = 8
/** 矩形内左右 padding */
export const PADDING_X = 24
/** 叶子节点最小宽度 */
const MIN_WIDTH = 120

/**
 * 计算节点的「叶子宽度」（最大子树展开宽度），并将结果缓存到 widthCache 中。
 *
 * 使用缓存避免重复递归计算：layoutNode 在排列子节点时需要读取子节点宽度，
 * 通过 widthCache 将每个节点的宽度缓存下来，后续直接查表，确保线性时间复杂度。
 *
 * 叶子节点宽度 = 文字宽度 + padding
 * 非叶子节点宽度 = max(自身文字宽度, 子节点宽度之和 + 间距)
 */
function calcWidth(node: CallNode, widthCache: Map<string, number>): number {
  const cached = widthCache.get(node.id)
  if (cached !== undefined) return cached

  // 方法短名长度估算（取 # 后的部分，若无 # 则取最后一段类名）
  const methodPart = node.fullMethod.split('#').pop()!
  const textWidth = methodPart.length * CHAR_WIDTH + PADDING_X * 2

  let width: number
  if (node.children.length === 0) {
    width = Math.max(textWidth, MIN_WIDTH)
  } else {
    const childrenWidth = node.children.reduce(
      (sum, child) => sum + calcWidth(child, widthCache) + RECT_GAP,
      -RECT_GAP
    )
    width = Math.max(textWidth, childrenWidth)
  }

  widthCache.set(node.id, width)
  return width
}

/**
 * 递归计算布局，使用预先计算好的 widthCache 避免重复递归
 *
 * @param node 当前节点
 * @param x 当前节点的起始 x 坐标
 * @param depth 当前节点的层级深度
 * @param result 布局结果数组（原地追加）
 * @param widthCache 节点宽度缓存
 */
function layoutNode(
  node: CallNode,
  x: number,
  depth: number,
  result: FlameRect[],
  widthCache: Map<string, number>
): void {
  const width = widthCache.get(node.id)!
  const y = depth * (RECT_HEIGHT + ROW_GAP)

  result.push({ node, x, y, width, height: RECT_HEIGHT, depth })

  // 子节点在下一层从左到右排列
  let childX = x
  for (const child of node.children) {
    layoutNode(child, childX, depth + 1, result, widthCache)
    childX += widthCache.get(child.id)! + RECT_GAP
  }
}

/**
 * 火焰视图布局 Hook
 *
 * 对根节点列表计算火焰视图的矩形布局。
 * 返回扁平的 FlameRect 数组，供 Canvas 逐个绘制。
 *
 * @param roots 根节点列表（通常只有一个入口节点）
 * @returns FlameRect[] 布局后的矩形数组
 */
export function useFlameLayout(roots: CallNode[]): FlameRect[] {
  return useMemo(() => {
    if (roots.length === 0) return []

    const widthCache = new Map<string, number>()

    // 第一遍：自底向上计算所有节点宽度并缓存
    for (const root of roots) {
      calcWidth(root, widthCache)
    }

    // 第二遍：使用缓存的宽度进行布局
    const result: FlameRect[] = []
    let startX = 0
    for (const root of roots) {
      layoutNode(root, startX, 0, result, widthCache)
      startX += widthCache.get(root.id)! + RECT_GAP
    }

    return result
  }, [roots])
}
