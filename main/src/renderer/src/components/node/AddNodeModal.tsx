/**
 * 添加子调用弹窗组件
 *
 * 在指定父节点下添加新的子调用节点。
 * 支持以下输入：
 * - 方法引用（fullMethod）：支持粘贴 IntelliJ Copy Reference 格式
 * - 批注（note）：一句话说明该调用的作用
 * - 标签（tag）：节点类型标签（entry / cache / db / rpc / mq）
 *
 * 提交时自动生成唯一节点 ID，并校验方法引用的合法性。
 */

import React from 'react'
import { Modal, Input, Select, Form, message } from 'antd'
import { parseReference, isValidReference } from '../../utils/methodParser'
import { generateNodeId } from '../../utils/idGenerator'
import type { CallNode, NodeTag } from '../../../../shared/types'

interface AddNodeModalProps {
  /** 弹窗是否可见 */
  open: boolean
  /** 关闭弹窗回调 */
  onClose: () => void
  /** 确认添加回调，传递新创建的节点 */
  onConfirm: (node: CallNode) => void
}

/** 标签选项列表 */
const TAG_OPTIONS: { value: NodeTag; label: string }[] = [
  { value: 'default', label: '⚪ 默认' },
  { value: 'entry', label: '🟣 入口 (entry)' },
  { value: 'cache', label: '🟢 缓存 (cache)' },
  { value: 'db', label: '🔵 数据库 (db)' },
  { value: 'rpc', label: '🟡 远程调用 (rpc)' },
  { value: 'mq', label: '🟠 消息队列 (mq)' }
]

export const AddNodeModal: React.FC<AddNodeModalProps> = ({ open, onClose, onConfirm }) => {
  const [form] = Form.useForm()

  const handleOk = async (): Promise<void> => {
    try {
      const values = await form.validateFields()
      const fullMethod = parseReference(values.fullMethod)

      if (!isValidReference(fullMethod)) {
        message.error('请输入合法的 Java 方法引用')
        return
      }

      const newNode: CallNode = {
        id: generateNodeId(),
        fullMethod,
        note: values.note || '',
        tag: values.tag || 'default',
        children: []
      }

      onConfirm(newNode)
      form.resetFields()
      onClose()
    } catch {
      // 表单校验失败，不做额外处理
    }
  }

  const handleCancel = (): void => {
    form.resetFields()
    onClose()
  }

  return (
    <Modal
      title="添加子调用"
      open={open}
      onOk={handleOk}
      onCancel={handleCancel}
      okText="添加"
      cancelText="取消"
      destroyOnClose
    >
      <Form form={form} layout="vertical" className="mt-4">
        <Form.Item
          name="fullMethod"
          label="方法引用"
          rules={[{ required: true, message: '请粘贴 IntelliJ Copy Reference 内容' }]}
          extra="支持粘贴 IntelliJ 的 Copy Reference（Cmd+Shift+Alt+C）内容"
        >
          <Input.TextArea
            placeholder="com.example.service.UserService#findById"
            autoSize={{ minRows: 1, maxRows: 3 }}
          />
        </Form.Item>

        <Form.Item name="note" label="批注（一句话说明）">
          <Input placeholder="先走缓存再走DB" />
        </Form.Item>

        <Form.Item name="tag" label="标签" initialValue="default">
          <Select options={TAG_OPTIONS} />
        </Form.Item>
      </Form>
    </Modal>
  )
}
