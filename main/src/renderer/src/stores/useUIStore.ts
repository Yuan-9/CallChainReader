/**
 * UI 状态管理
 *
 * 管理纯 UI 相关的状态：当前视图模式、选中的节点、面包屑路径等。
 * 与业务数据无关，仅影响界面展示。
 */

import { create } from 'zustand'
import type { CallNode } from '../../../shared/types'
import { getNodePath } from '../utils/treeUtils'
import { useTreeStore } from './useTreeStore'

/** 视图类型 */
export type ViewType = 'tree' | 'flame'

interface UIState {
  // ─── 状态 ───
  /** 当前激活的视图类型 */
  activeView: ViewType
  /** 当前选中的节点 ID */
  selectedNodeId: string | null
  /** 面包屑路径（从根到选中节点的路径） */
  breadcrumbPath: CallNode[]

  // ─── 动作 ───
  /** 切换视图 */
  switchView: (view: ViewType) => void
  /** 选中节点（同时更新面包屑路径） */
  selectNode: (nodeId: string | null) => void
}

export const useUIStore = create<UIState>()((set) => ({
  activeView: 'tree',
  selectedNodeId: null,
  breadcrumbPath: [],

  switchView: (view) => set({ activeView: view }),

  selectNode: (nodeId) => {
    if (!nodeId) {
      set({ selectedNodeId: null, breadcrumbPath: [] })
      return
    }

    // 从 TreeStore 获取当前激活的 trace，计算面包屑路径
    const trace = useTreeStore.getState().activeTrace()
    const path = trace ? getNodePath(trace.children, nodeId) : []

    set({
      selectedNodeId: nodeId,
      breadcrumbPath: path
    })
  }
}))
