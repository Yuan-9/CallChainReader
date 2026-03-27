/**
 * 树节点组件
 *
 * 渲染单个调用链节点行，支持以下功能：
 * - 缩进渲染：通过 depth 控制左边距，体现调用层级
 * - 折叠/展开：有子节点时显示 ▶/▼ 箭头
 * - 方法短名：从 fullMethod 解析出 ClassName.methodName() 格式展示
 * - 批注：显示 note 内容
 * - Tag 背景色：根据 tag 类型设置节点背景色
 * - Mark 边框色：根据 mark 类型设置边框样式
 * - 选中高亮：当前选中节点显示蓝色外框
 * - 单击选中节点（更新 UIStore.selectedNodeId 和面包屑）
 * - 双击跳转 IntelliJ（通过 jetbrains:// 协议）
 * - 右键菜单：集成 NodeContextMenu，提供增删改查操作
 * - 拖拽手柄：通过 dragHandleProps 支持拖拽排序
 *
 * 递归渲染子节点列表（通过 SortableTreeNode 实现拖拽排序）。
 */

import React, { useCallback, useState, useMemo } from 'react'
import { message, Modal } from 'antd'
import {
  SortableContext,
  verticalListSortingStrategy
} from '@dnd-kit/sortable'
import type { CallNode } from '../../../../shared/types'
import { parseFullMethod } from '../../utils/methodParser'
import { buildJetBrainsUrl } from '../../utils/jetbrainsUrl'
import { TAG_BG_COLORS, MARK_BORDER_COLORS } from '../../assets/themes/tag-colors'
import { useTreeStore } from '../../stores/useTreeStore'
import { useUIStore } from '../../stores/useUIStore'
import { NodeContextMenu } from '../../components/node/NodeContextMenu'
import { AddNodeModal } from '../../components/node/AddNodeModal'
import { NodeEditModal } from '../../components/node/NodeEditModal'
import { TagSelectModal, MarkSelectModal } from '../../components/node/TagSelect'
import { findNode } from '../../utils/treeUtils'
import { SortableTreeNode } from './SortableTreeNode'
import styles from './TreeView.module.css'

interface TreeNodeProps {
  /** 当前节点数据 */
  node: CallNode
  /** 缩进层级（0 = 根节点） */
  depth: number
  /** IntelliJ 项目名，用于拼接 jetbrains:// 跳转链接 */
  projectName: string
  /** 拖拽手柄的事件绑定属性（来自 useSortable） */
  dragHandleProps?: Record<string, Function>
}

export const TreeNode: React.FC<TreeNodeProps> = ({
  node,
  depth,
  projectName,
  dragHandleProps
}) => {
  const { toggleCollapse, isCollapsed, addNode, removeNode, updateNode, moveNode } = useTreeStore()
  const { selectedNodeId, selectNode } = useUIStore()
  const activeTrace = useTreeStore((s) => s.activeTrace)

  const collapsed = isCollapsed(node.id)
  const parsed = parseFullMethod(node.fullMethod)
  const tag = node.tag || 'default'
  const mark = node.mark || 'none'
  const hasChildren = node.children.length > 0
  const isSelected = selectedNodeId === node.id

  // 子节点 ID 列表（SortableContext 需要）
  const childIds = useMemo(
    () => node.children.map((child) => child.id),
    [node.children]
  )

  // ─── 弹窗状态 ───
  const [showAddModal, setShowAddModal] = useState(false)
  const [showEditModal, setShowEditModal] = useState(false)
  const [showTagModal, setShowTagModal] = useState(false)
  const [showMarkModal, setShowMarkModal] = useState(false)

  // ─── 单击 = 选中节点（更新面包屑、高亮等） ───
  const handleClick = useCallback(() => {
    selectNode(node.id)
  }, [node.id, selectNode])

  // ─── 双击 = 跳转到 IntelliJ 对应代码位置 ───
  const handleDoubleClick = useCallback(() => {
    const url = buildJetBrainsUrl(projectName, node.fullMethod)
    window.electronAPI.openExternal(url)
  }, [node.fullMethod, projectName])

  // ─── 折叠/展开箭头点击 ───
  const handleToggleCollapse = useCallback(
    (e: React.MouseEvent) => {
      e.stopPropagation()
      if (hasChildren) {
        toggleCollapse(node.id)
      }
    },
    [hasChildren, node.id, toggleCollapse]
  )

  // ─── 右键菜单回调 ───
  const handleAddChild = useCallback(() => {
    setShowAddModal(true)
  }, [])

  const handleEdit = useCallback(() => {
    setShowEditModal(true)
  }, [])

  const handleSetTag = useCallback(() => {
    setShowTagModal(true)
  }, [])

  const handleSetMark = useCallback(() => {
    setShowMarkModal(true)
  }, [])

  const handleDelete = useCallback(() => {
    Modal.confirm({
      title: '确认删除',
      content: `确定要删除 "${parsed.shortName}" 及其所有子节点吗？`,
      okText: '删除',
      cancelText: '取消',
      okButtonProps: { danger: true },
      onOk: () => {
        removeNode(node.id)
        // 如果删除的是当前选中节点，取消选中
        if (selectedNodeId === node.id) {
          selectNode(null)
        }
        message.success('已删除')
      }
    })
  }, [node.id, parsed.shortName, removeNode, selectedNodeId, selectNode])

  const handleMoveUp = useCallback(() => {
    moveNode(node.id, 'up')
  }, [node.id, moveNode])

  const handleMoveDown = useCallback(() => {
    moveNode(node.id, 'down')
  }, [node.id, moveNode])

  // ─── 弹窗确认回调 ───
  const handleAddConfirm = useCallback(
    (newNode: CallNode) => {
      addNode(node.id, newNode)
    },
    [node.id, addNode]
  )

  const handleEditConfirm = useCallback(
    (updates: { fullMethod: string; note: string }) => {
      updateNode(node.id, updates)
    },
    [node.id, updateNode]
  )

  const handleTagConfirm = useCallback(
    (newTag: CallNode['tag']) => {
      updateNode(node.id, { tag: newTag })
    },
    [node.id, updateNode]
  )

  const handleMarkConfirm = useCallback(
    (newMark: CallNode['mark']) => {
      updateNode(node.id, { mark: newMark })
    },
    [node.id, updateNode]
  )

  // 获取编辑弹窗需要的当前节点数据
  const currentNode = activeTrace()
    ? findNode(activeTrace()!.children, node.id) || node
    : node

  return (
    <div>
      {/* 节点行 — 被 NodeContextMenu 包裹以支持右键菜单 */}
      <NodeContextMenu
        nodeId={node.id}
        onAddChild={handleAddChild}
        onEdit={handleEdit}
        onSetTag={handleSetTag}
        onSetMark={handleSetMark}
        onDelete={handleDelete}
        onMoveUp={handleMoveUp}
        onMoveDown={handleMoveDown}
      >
        <div
          className={`
            ${styles.nodeRow}
            ${TAG_BG_COLORS[tag].bg} ${TAG_BG_COLORS[tag].text}
            ${MARK_BORDER_COLORS[mark]}
            ${isSelected ? styles.selected : ''}
          `}
          style={{ paddingLeft: `${depth * 24 + 8}px` }}
          onClick={handleClick}
          onDoubleClick={handleDoubleClick}
        >
          {/* 拖拽手柄 */}
          {dragHandleProps && (
            <span
              className={styles.dragHandle}
              {...dragHandleProps}
              onClick={(e) => e.stopPropagation()}
            >
              ⠿
            </span>
          )}

          {/* 折叠箭头 */}
          <span className={styles.collapseArrow} onClick={handleToggleCollapse}>
            {hasChildren ? (collapsed ? '▶' : '▼') : ''}
          </span>

          {/* 方法短名 */}
          <span className={styles.methodName}>{parsed.shortName}</span>

          {/* 批注 */}
          {node.note && <span className={styles.noteText}>— {node.note}</span>}

          {/* 非默认的 tag 显示标签徽标 */}
          {tag !== 'default' && <span className={styles.tagBadge}>[{tag}]</span>}
        </div>
      </NodeContextMenu>

      {/* 子节点（递归渲染，通过 SortableContext 支持拖拽排序） */}
      {hasChildren && !collapsed && (
        <SortableContext items={childIds} strategy={verticalListSortingStrategy}>
          <div className={styles.childrenContainer}>
            {node.children.map((child) => (
              <SortableTreeNode
                key={child.id}
                node={child}
                depth={depth + 1}
                projectName={projectName}
              />
            ))}
          </div>
        </SortableContext>
      )}

      {/* ─── 弹窗组件 ─── */}
      <AddNodeModal
        open={showAddModal}
        onClose={() => setShowAddModal(false)}
        onConfirm={handleAddConfirm}
      />

      <NodeEditModal
        open={showEditModal}
        node={currentNode}
        onClose={() => setShowEditModal(false)}
        onConfirm={handleEditConfirm}
      />

      <TagSelectModal
        open={showTagModal}
        currentTag={tag}
        onClose={() => setShowTagModal(false)}
        onConfirm={handleTagConfirm}
      />

      <MarkSelectModal
        open={showMarkModal}
        currentMark={mark}
        onClose={() => setShowMarkModal(false)}
        onConfirm={handleMarkConfirm}
      />
    </div>
  )
}
