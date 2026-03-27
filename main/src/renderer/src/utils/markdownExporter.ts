/**
 * 调用链 → Markdown 格式导出工具
 *
 * 将内部模型 CallTrace / CallTreeFile 导出为人类可读的 Markdown 文本，
 * 用于文档分享、代码评审等场景。
 */

import type { CallTrace, CallNode, NodeMark } from '../../../shared/types'
import { parseFullMethod } from './methodParser'

/** mark 类型对应的 Markdown emoji 符号 */
const MARK_SYMBOLS: Record<NodeMark, string> = {
  none: '',
  important: ' 🔴',
  warning: ' ⚠️',
  danger: ' 🚨'
}

/**
 * 递归渲染单个节点为 Markdown 列表项
 *
 * @param node 调用节点
 * @param indent 当前缩进层级
 * @returns 格式化后的 Markdown 字符串（含子节点）
 */
function renderNode(node: CallNode, indent: number): string {
  const parsed = parseFullMethod(node.fullMethod)
  const prefix = '  '.repeat(indent) + '- '
  const methodStr = `\`${parsed.shortName}\``
  const noteStr = node.note ? ` — ${node.note}` : ''
  const tag = node.tag || 'default'
  const tagStr = tag !== 'default' ? ` [${tag}]` : ''
  const mark = node.mark || 'none'
  const markStr = MARK_SYMBOLS[mark]

  let line = `${prefix}${methodStr}${noteStr}${tagStr}${markStr}`

  for (const child of node.children) {
    line += '\n' + renderNode(child, indent + 1)
  }

  return line
}

/**
 * 将一个 CallTrace 导出为 Markdown 字符串
 *
 * 输出格式：
 * ```markdown
 * # 用户信息查询
 *
 * > 创建时间: 2026-03-24
 *
 * - `UserController.getUser()` — 用户查询入口 [entry]
 *   - `UserService.findById()` — 查用户
 *     - `CacheManager.get()` — Redis 缓存读取 [cache]
 * ```
 *
 * @param trace 调用链追踪记录
 * @returns 格式化后的 Markdown 字符串
 */
export function traceToMarkdown(trace: CallTrace): string {
  const lines: string[] = []
  lines.push(`# ${trace.name}`)
  lines.push('')
  lines.push(`> 创建时间: ${trace.createdAt}`)
  lines.push('')

  for (const root of trace.children) {
    lines.push(renderNode(root, 0))
  }

  return lines.join('\n') + '\n'
}

/**
 * 将整个文件（多个 trace）导出为 Markdown
 *
 * 多个 trace 之间使用 --- 分隔线分隔。
 *
 * @param traces 调用链追踪记录数组
 * @returns 格式化后的完整 Markdown 字符串
 */
export function fileToMarkdown(traces: CallTrace[]): string {
  return traces.map(traceToMarkdown).join('\n---\n\n')
}
