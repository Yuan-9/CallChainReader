/**
 * 标签（Tag）和标记（Mark）颜色映射表
 *
 * 定义了 Tailwind CSS 类名映射和 Canvas 原生颜色值两套方案：
 * - Tailwind 类名映射：供树状视图等 React 组件使用
 * - Canvas 颜色值：供火焰视图等 Canvas 渲染使用
 */

import type { NodeTag, NodeMark } from '../../../../shared/types'

// ═══ Tag 背景色映射 ═══

/** tag 背景色 Tailwind 类名映射 — 使用淡色背景，保证文字可读 */
export const TAG_BG_COLORS: Record<NodeTag, { bg: string; text: string }> = {
  default: { bg: 'bg-gray-50', text: 'text-gray-700' },
  entry: { bg: 'bg-purple-50', text: 'text-purple-700' },
  cache: { bg: 'bg-green-50', text: 'text-green-700' },
  db: { bg: 'bg-blue-50', text: 'text-blue-700' },
  rpc: { bg: 'bg-yellow-50', text: 'text-yellow-700' },
  mq: { bg: 'bg-orange-50', text: 'text-orange-700' }
}

/** tag 对应的 Canvas 颜色值（火焰视图用） */
export const TAG_CANVAS_COLORS: Record<NodeTag, { bg: string; text: string; border: string }> = {
  default: { bg: '#F9FAFB', text: '#374151', border: '#E5E7EB' },
  entry: { bg: '#FAF5FF', text: '#7C3AED', border: '#DDD6FE' },
  cache: { bg: '#F0FDF4', text: '#15803D', border: '#BBF7D0' },
  db: { bg: '#EFF6FF', text: '#1D4ED8', border: '#BFDBFE' },
  rpc: { bg: '#FFFBEB', text: '#B45309', border: '#FDE68A' },
  mq: { bg: '#FFF7ED', text: '#C2410C', border: '#FED7AA' }
}

// ═══ Mark 边框色映射 ═══

/** mark 边框 Tailwind 类名映射 */
export const MARK_BORDER_COLORS: Record<NodeMark, string> = {
  none: 'border-transparent',
  important: 'border-red-500 border-2',
  warning: 'border-yellow-500 border-2',
  danger: 'border-red-600 border-[3px]'
}

/** mark 对应的 Canvas 边框颜色值 */
export const MARK_CANVAS_BORDERS: Record<NodeMark, { color: string; width: number }> = {
  none: { color: 'transparent', width: 0 },
  important: { color: '#EF4444', width: 2 },
  warning: { color: '#EAB308', width: 2 },
  danger: { color: '#DC2626', width: 3 }
}
