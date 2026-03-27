/**
 * 节点 ID 生成器
 *
 * 生成唯一的节点 ID，格式为 "node_时间戳_随机串"。
 * 使用时间戳 + 随机字符串的组合确保唯一性，
 * 同时保持可读性便于调试。
 */

/**
 * 生成唯一的节点 ID
 *
 * @returns 格式为 "node_{timestamp}_{randomStr}" 的唯一 ID
 *
 * @example
 * generateNodeId() → "node_1711267200000_a3f8k2"
 */
export function generateNodeId(): string {
  return `node_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`
}
