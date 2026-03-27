/**
 * 调用链树操作工具函数
 *
 * 提供对 CallNode 树结构的增删改查操作，
 * 被 Zustand Store 和各视图组件共同使用。
 */

import type { CallNode } from '../../../shared/types'

/**
 * 在树中递归查找指定 id 的节点
 *
 * @param nodes 节点数组（树的某一层级）
 * @param id 目标节点 ID
 * @returns 找到的节点，未找到返回 null
 */
export function findNode(nodes: CallNode[], id: string): CallNode | null {
  for (const node of nodes) {
    if (node.id === id) return node
    const found = findNode(node.children, id)
    if (found) return found
  }
  return null
}

/**
 * 查找节点的父节点及其在父节点 children 中的索引
 *
 * @param nodes 节点数组（树的某一层级）
 * @param id 目标节点 ID
 * @returns [parentNode, indexInParent] 或 null（未找到时）
 */
export function findParent(nodes: CallNode[], id: string): [CallNode, number] | null {
  for (const node of nodes) {
    const idx = node.children.findIndex((c) => c.id === id)
    if (idx >= 0) return [node, idx]
    const found = findParent(node.children, id)
    if (found) return found
  }
  return null
}

/**
 * 从树中递归删除指定 id 的节点
 *
 * @param nodes 节点数组（会被原地修改）
 * @param id 待删除节点的 ID
 * @returns 是否成功删除
 */
export function removeNodeFromTree(nodes: CallNode[], id: string): boolean {
  const idx = nodes.findIndex((n) => n.id === id)
  if (idx >= 0) {
    nodes.splice(idx, 1)
    return true
  }
  for (const node of nodes) {
    if (removeNodeFromTree(node.children, id)) return true
  }
  return false
}

/**
 * 在同级节点列表中上下移动指定节点
 *
 * @param nodes 节点数组（会被原地修改）
 * @param id 待移动节点的 ID
 * @param direction 移动方向：'up' 上移、'down' 下移
 * @returns 是否成功移动
 */
export function moveNodeInTree(
  nodes: CallNode[],
  id: string,
  direction: 'up' | 'down'
): boolean {
  const idx = nodes.findIndex((n) => n.id === id)
  if (idx >= 0) {
    const targetIdx = direction === 'up' ? idx - 1 : idx + 1
    if (targetIdx < 0 || targetIdx >= nodes.length) return false
    ;[nodes[idx], nodes[targetIdx]] = [nodes[targetIdx], nodes[idx]]
    return true
  }
  for (const node of nodes) {
    if (moveNodeInTree(node.children, id, direction)) return true
  }
  return false
}

/**
 * 在同级节点列表中将节点从一个位置移动到另一个位置（拖拽排序用）
 *
 * @param nodes 节点数组（会被原地修改）
 * @param nodeId 被拖拽节点的 ID
 * @param overNodeId 目标位置节点的 ID（放下位置）
 * @returns 是否成功重排
 */
export function reorderNodeInTree(
  nodes: CallNode[],
  nodeId: string,
  overNodeId: string
): boolean {
  // 在当前层级查找两个节点
  const fromIdx = nodes.findIndex((n) => n.id === nodeId)
  const toIdx = nodes.findIndex((n) => n.id === overNodeId)

  if (fromIdx >= 0 && toIdx >= 0) {
    // 两个节点在同一层级，执行重排
    const [moved] = nodes.splice(fromIdx, 1)
    nodes.splice(toIdx, 0, moved)
    return true
  }

  // 递归搜索子节点
  for (const node of nodes) {
    if (reorderNodeInTree(node.children, nodeId, overNodeId)) return true
  }
  return false
}

/**
 * 查找节点所在的同级列表及其索引
 *
 * @param nodes 节点数组（树的某一层级）
 * @param id 目标节点 ID
 * @returns [siblingsList, index] 或 null
 */
export function findNodeSiblings(
  nodes: CallNode[],
  id: string
): [CallNode[], number] | null {
  const idx = nodes.findIndex((n) => n.id === id)
  if (idx >= 0) return [nodes, idx]
  for (const node of nodes) {
    const found = findNodeSiblings(node.children, id)
    if (found) return found
  }
  return null
}

/**
 * 收集一个节点及其所有子孙节点的 id 集合
 *
 * 主要用于删除节点时清理 collapsed 数组中的脏数据，
 * 避免已删除节点的 id 残留在折叠状态中。
 *
 * @param node 目标节点
 * @returns 包含该节点及所有子孙节点 id 的 Set
 */
export function collectNodeIds(node: CallNode): Set<string> {
  const ids = new Set<string>()
  const stack = [node]
  while (stack.length > 0) {
    const current = stack.pop()!
    ids.add(current.id)
    for (const child of current.children) {
      stack.push(child)
    }
  }
  return ids
}

/**
 * 获取从根到指定节点的路径（面包屑导航用）
 *
 * @param nodes 节点数组（树的某一层级）
 * @param id 目标节点 ID
 * @returns 从根到目标节点的路径数组，未找到返回空数组
 *
 * @example
 * // 假设树结构为 A -> B -> C
 * getNodePath(roots, 'c_id')
 * → [nodeA, nodeB, nodeC]
 */
export function getNodePath(nodes: CallNode[], id: string): CallNode[] {
  for (const node of nodes) {
    if (node.id === id) return [node]
    const childPath = getNodePath(node.children, id)
    if (childPath.length > 0) return [node, ...childPath]
  }
  return []
}
