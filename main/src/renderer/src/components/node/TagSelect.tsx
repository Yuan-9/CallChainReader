/**
 * 标签/标记选择器组件
 *
 * 提供两个选择功能：
 * 1. Tag 选择器：设置节点的标签类型（default / entry / cache / db / rpc / mq）
 * 2. Mark 选择器：设置节点的突出标记（none / important / warning / danger）
 *
 * 使用 Ant Design 的 Modal + Radio.Group 实现，通过弹窗选择后即时应用。
 */

import React, { useState } from 'react'
import { Modal, Radio, Space } from 'antd'
import type { NodeTag, NodeMark } from '../../../../shared/types'

// ─── Tag 选择器 ───

interface TagSelectModalProps {
  /** 弹窗是否可见 */
  open: boolean
  /** 当前选中的 tag 值 */
  currentTag: NodeTag
  /** 关闭弹窗回调 */
  onClose: () => void
  /** 确认选择回调 */
  onConfirm: (tag: NodeTag) => void
}

/** Tag 选项列表 */
const TAG_OPTIONS: { value: NodeTag; label: string; desc: string }[] = [
  { value: 'default', label: '⚪ 默认', desc: '普通调用' },
  { value: 'entry', label: '🟣 入口', desc: 'Controller / API 入口' },
  { value: 'cache', label: '🟢 缓存', desc: 'Redis / 本地缓存' },
  { value: 'db', label: '🔵 数据库', desc: 'DAO / Mapper / SQL' },
  { value: 'rpc', label: '🟡 远程调用', desc: 'RPC / HTTP 调用' },
  { value: 'mq', label: '🟠 消息队列', desc: '消息发送 / 消费' }
]

export const TagSelectModal: React.FC<TagSelectModalProps> = ({
  open,
  currentTag,
  onClose,
  onConfirm
}) => {
  const [selected, setSelected] = useState<NodeTag>(currentTag)

  // 当弹窗打开时重置选中值
  React.useEffect(() => {
    if (open) {
      setSelected(currentTag)
    }
  }, [open, currentTag])

  const handleOk = (): void => {
    onConfirm(selected)
    onClose()
  }

  return (
    <Modal
      title="设置标签"
      open={open}
      onOk={handleOk}
      onCancel={onClose}
      okText="确定"
      cancelText="取消"
      width={360}
    >
      <Radio.Group
        value={selected}
        onChange={(e) => setSelected(e.target.value)}
        className="mt-3"
      >
        <Space direction="vertical" className="w-full">
          {TAG_OPTIONS.map(({ value, label, desc }) => (
            <Radio key={value} value={value} className="w-full">
              <span className="font-medium">{label}</span>
              <span className="text-xs text-gray-400 ml-2">{desc}</span>
            </Radio>
          ))}
        </Space>
      </Radio.Group>
    </Modal>
  )
}

// ─── Mark 选择器 ───

interface MarkSelectModalProps {
  /** 弹窗是否可见 */
  open: boolean
  /** 当前选中的 mark 值 */
  currentMark: NodeMark
  /** 关闭弹窗回调 */
  onClose: () => void
  /** 确认选择回调 */
  onConfirm: (mark: NodeMark) => void
}

/** Mark 选项列表 */
const MARK_OPTIONS: { value: NodeMark; label: string; desc: string }[] = [
  { value: 'none', label: '无标记', desc: '不做特殊标记' },
  { value: 'important', label: '🔴 重要', desc: '需要重点关注' },
  { value: 'warning', label: '⚠️ 警告', desc: '存在潜在问题' },
  { value: 'danger', label: '🚨 危险', desc: '已知缺陷或风险' }
]

export const MarkSelectModal: React.FC<MarkSelectModalProps> = ({
  open,
  currentMark,
  onClose,
  onConfirm
}) => {
  const [selected, setSelected] = useState<NodeMark>(currentMark)

  // 当弹窗打开时重置选中值
  React.useEffect(() => {
    if (open) {
      setSelected(currentMark)
    }
  }, [open, currentMark])

  const handleOk = (): void => {
    onConfirm(selected)
    onClose()
  }

  return (
    <Modal
      title="设置标记"
      open={open}
      onOk={handleOk}
      onCancel={onClose}
      okText="确定"
      cancelText="取消"
      width={360}
    >
      <Radio.Group
        value={selected}
        onChange={(e) => setSelected(e.target.value)}
        className="mt-3"
      >
        <Space direction="vertical" className="w-full">
          {MARK_OPTIONS.map(({ value, label, desc }) => (
            <Radio key={value} value={value} className="w-full">
              <span className="font-medium">{label}</span>
              <span className="text-xs text-gray-400 ml-2">{desc}</span>
            </Radio>
          ))}
        </Space>
      </Radio.Group>
    </Modal>
  )
}
