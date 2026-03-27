/**
 * 编辑节点弹窗组件
 *
 * 编辑已有节点的 fullMethod 和 note 字段。
 * 打开时自动填入节点的当前值，提交时校验并返回更新内容。
 */

import React, { useEffect } from 'react'
import { Modal, Input, Form, message } from 'antd'
import { parseReference, isValidReference } from '../../utils/methodParser'
import type { CallNode } from '../../../../shared/types'

interface NodeEditModalProps {
  /** 弹窗是否可见 */
  open: boolean
  /** 待编辑的节点（null 时不显示） */
  node: CallNode | null
  /** 关闭弹窗回调 */
  onClose: () => void
  /** 确认编辑回调，传递更新后的字段 */
  onConfirm: (updates: { fullMethod: string; note: string }) => void
}

export const NodeEditModal: React.FC<NodeEditModalProps> = ({
  open,
  node,
  onClose,
  onConfirm
}) => {
  const [form] = Form.useForm()

  // 打开弹窗时，用当前节点的值填充表单
  useEffect(() => {
    if (open && node) {
      form.setFieldsValue({
        fullMethod: node.fullMethod,
        note: node.note || ''
      })
    }
  }, [open, node, form])

  const handleOk = async (): Promise<void> => {
    try {
      const values = await form.validateFields()
      const fullMethod = parseReference(values.fullMethod)

      if (!isValidReference(fullMethod)) {
        message.error('请输入合法的 Java 方法引用')
        return
      }

      onConfirm({
        fullMethod,
        note: values.note || ''
      })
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
      title="编辑节点"
      open={open}
      onOk={handleOk}
      onCancel={handleCancel}
      okText="保存"
      cancelText="取消"
      destroyOnClose
    >
      <Form form={form} layout="vertical" className="mt-4">
        <Form.Item
          name="fullMethod"
          label="方法引用"
          rules={[{ required: true, message: '请输入方法引用' }]}
        >
          <Input.TextArea
            placeholder="com.example.service.UserService#findById"
            autoSize={{ minRows: 1, maxRows: 3 }}
          />
        </Form.Item>

        <Form.Item name="note" label="批注（一句话说明）">
          <Input placeholder="先走缓存再走DB" />
        </Form.Item>
      </Form>
    </Modal>
  )
}
