/**
 * 调用链数据状态管理
 *
 * 管理当前打开文件中的所有 CallTrace 数据，提供节点的增删改查操作。
 * 使用 Zustand + Immer 中间件：每次修改操作只需用"可变写法"直接修改 draft 对象，
 * Immer 会自动生成新的不可变引用（仅拷贝修改路径上的对象，不做全量深拷贝）。
 *
 * 即时保存策略：每个修改操作设置 dirty=true 后，由 useAutoSave hook
 * 监听 dirty 变化并立即触发主进程写盘（无延迟）。
 */

import { create } from 'zustand'
import { immer } from 'zustand/middleware/immer'
import type { CallTrace, CallNode, CallTreeFile } from '../../../shared/types'
import {
  findNode,
  removeNodeFromTree,
  moveNodeInTree,
  reorderNodeInTree,
  collectNodeIds
} from '../utils/treeUtils'

interface TreeState {
  // ─── 状态 ───
  /** 当前文件中的所有 trace（格式无关的内部模型） */
  traces: CallTrace[]
  /** 当前激活的 trace 索引 */
  activeTraceIndex: number
  /** 是否有未保存修改 */
  dirty: boolean

  // ─── 只读计算 ───
  /** 获取当前激活的 trace */
  activeTrace: () => CallTrace | null

  // ─── 文件级操作 ───
  /** 加载文件数据到 store */
  loadFile: (data: CallTreeFile) => void
  /** 标记为已保存（由 useAutoSave hook 在写盘成功后调用） */
  markSaved: () => void

  // ─── Trace 级操作 ───
  /** 添加新的 trace */
  addTrace: (trace: CallTrace) => void
  /** 删除指定索引的 trace */
  removeTrace: (index: number) => void
  /** 设置当前激活的 trace 索引 */
  setActiveTrace: (index: number) => void

  // ─── 节点操作 ───
  /** 在指定父节点下添加子节点 */
  addNode: (parentId: string, node: CallNode) => void
  /** 删除指定节点及其子树 */
  removeNode: (nodeId: string) => void
  /** 更新节点的部分字段 */
  updateNode: (
    nodeId: string,
    updates: Partial<Pick<CallNode, 'fullMethod' | 'note' | 'tag' | 'mark'>>
  ) => void
  /** 在同级内移动节点 */
  moveNode: (nodeId: string, direction: 'up' | 'down') => void
  /** 拖拽重排同级节点 */
  reorderNode: (nodeId: string, overNodeId: string) => void

  // ─── 折叠控制 ───
  /** 切换节点的折叠/展开状态 */
  toggleCollapse: (nodeId: string) => void
  /** 判断节点是否处于折叠状态 */
  isCollapsed: (nodeId: string) => boolean
}

export const useTreeStore = create<TreeState>()(
  immer((set, get) => ({
    traces: [],
    activeTraceIndex: 0,
    dirty: false,

    activeTrace: () => {
      const { traces, activeTraceIndex } = get()
      return traces[activeTraceIndex] ?? null
    },

    loadFile: (data) =>
      set({
        traces: data,
        activeTraceIndex: 0,
        dirty: false
      }),

    markSaved: () => set({ dirty: false }),

    addTrace: (trace) =>
      set((draft) => {
        draft.traces.push(trace)
        draft.dirty = true
      }),

    removeTrace: (index) =>
      set((draft) => {
        draft.traces.splice(index, 1)
        // 防止 activeTraceIndex 越界，确保不小于 0
        draft.activeTraceIndex = Math.max(
          0,
          Math.min(draft.activeTraceIndex, draft.traces.length - 1)
        )
        draft.dirty = true
      }),

    setActiveTrace: (index) => set({ activeTraceIndex: index }),

    addNode: (parentId, node) =>
      set((draft) => {
        const trace = draft.traces[draft.activeTraceIndex]
        if (!trace) return

        const parent = findNode(trace.children, parentId)
        if (parent) {
          parent.children.push(node)
          trace.updatedAt = new Date().toISOString().slice(0, 10)
        }
        draft.dirty = true
      }),

    removeNode: (nodeId) =>
      set((draft) => {
        const trace = draft.traces[draft.activeTraceIndex]
        if (!trace) return

        // 删除节点前，收集该节点及其所有子节点的 id，用于清理 collapsed
        const node = findNode(trace.children, nodeId)
        if (node) {
          const removedIds = collectNodeIds(node)
          trace.collapsed = trace.collapsed.filter((id) => !removedIds.has(id))
        }

        removeNodeFromTree(trace.children, nodeId)
        trace.updatedAt = new Date().toISOString().slice(0, 10)
        draft.dirty = true
      }),

    updateNode: (nodeId, updates) =>
      set((draft) => {
        const trace = draft.traces[draft.activeTraceIndex]
        if (!trace) return

        const node = findNode(trace.children, nodeId)
        if (node) {
          Object.assign(node, updates)
          trace.updatedAt = new Date().toISOString().slice(0, 10)
        }
        draft.dirty = true
      }),

    moveNode: (nodeId, direction) =>
      set((draft) => {
        const trace = draft.traces[draft.activeTraceIndex]
        if (!trace) return

        moveNodeInTree(trace.children, nodeId, direction)
        draft.dirty = true
      }),

    reorderNode: (nodeId, overNodeId) =>
      set((draft) => {
        const trace = draft.traces[draft.activeTraceIndex]
        if (!trace) return

        reorderNodeInTree(trace.children, nodeId, overNodeId)
        trace.updatedAt = new Date().toISOString().slice(0, 10)
        draft.dirty = true
      }),

    toggleCollapse: (nodeId) =>
      set((draft) => {
        const trace = draft.traces[draft.activeTraceIndex]
        if (!trace) return

        const idx = trace.collapsed.indexOf(nodeId)
        if (idx >= 0) {
          trace.collapsed.splice(idx, 1)
        } else {
          trace.collapsed.push(nodeId)
        }
        draft.dirty = true
      }),

    isCollapsed: (nodeId) => {
      const trace = get().activeTrace()
      return trace?.collapsed.includes(nodeId) ?? false
    }
  }))
)
