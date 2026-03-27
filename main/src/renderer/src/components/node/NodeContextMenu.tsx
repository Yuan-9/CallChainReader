/**
 * 节点右键上下文菜单组件
 *
 * 使用 Ant Design 的 Dropdown 组件实现右键菜单，提供以下操作：
 * - 添加子调用
 * - 编辑节点
 * - 设置标签 (tag)
 * - 设置标记 (mark)
 * - 上移 / 下移（同级排序）
 * - 删除节点
 *
 * 通过 props 回调将具体操作委托给父组件处理。
 */

import React from 'react'
import { Dropdown } from 'antd'
import type { MenuProps } from 'antd'
import {
  PlusOutlined,
  EditOutlined,
  TagOutlined,
  FlagOutlined,
  DeleteOutlined,
  ArrowUpOutlined,
  ArrowDownOutlined
} from '@ant-design/icons'

interface NodeContextMenuProps {
  /** 包裹的子元素（通常是节点行） */
  children: React.ReactNode
  /** 节点 ID */
  nodeId: string
  /** 添加子调用回调 */
  onAddChild: () => void
  /** 编辑节点回调 */
  onEdit: () => void
  /** 设置标签回调 */
  onSetTag: () => void
  /** 设置标记回调 */
  onSetMark: () => void
  /** 删除节点回调 */
  onDelete: () => void
  /** 上移回调 */
  onMoveUp: () => void
  /** 下移回调 */
  onMoveDown: () => void
}

export const NodeContextMenu: React.FC<NodeContextMenuProps> = ({
  children,
  onAddChild,
  onEdit,
  onSetTag,
  onSetMark,
  onDelete,
  onMoveUp,
  onMoveDown
}) => {
  const items: MenuProps['items'] = [
    {
      key: 'add',
      icon: <PlusOutlined />,
      label: '添加子调用',
      onClick: onAddChild
    },
    {
      key: 'edit',
      icon: <EditOutlined />,
      label: '编辑',
      onClick: onEdit
    },
    { type: 'divider' },
    {
      key: 'tag',
      icon: <TagOutlined />,
      label: '设置标签',
      onClick: onSetTag
    },
    {
      key: 'mark',
      icon: <FlagOutlined />,
      label: '设置标记',
      onClick: onSetMark
    },
    { type: 'divider' },
    {
      key: 'up',
      icon: <ArrowUpOutlined />,
      label: '上移',
      onClick: onMoveUp
    },
    {
      key: 'down',
      icon: <ArrowDownOutlined />,
      label: '下移',
      onClick: onMoveDown
    },
    { type: 'divider' },
    {
      key: 'del',
      icon: <DeleteOutlined />,
      label: '删除',
      onClick: onDelete,
      danger: true
    }
  ]

  return (
    <Dropdown menu={{ items }} trigger={['contextMenu']}>
      {children}
    </Dropdown>
  )
}
