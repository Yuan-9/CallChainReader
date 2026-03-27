/**
 * 空状态占位组件
 *
 * 当没有打开目录、没有选择文件或没有数据时展示的占位提示。
 * 支持自定义图标、标题、描述和操作按钮。
 */

import React from 'react'
import { Empty, Button } from 'antd'
import { FolderOpenOutlined } from '@ant-design/icons'

interface EmptyStateProps {
  /** 标题文字 */
  title?: string
  /** 描述文字 */
  description?: string
  /** 自定义图标（ReactNode） */
  icon?: React.ReactNode
  /** 操作按钮文字（不传则不显示按钮） */
  actionText?: string
  /** 操作按钮点击回调 */
  onAction?: () => void
}

export const EmptyState: React.FC<EmptyStateProps> = ({
  title = '暂无数据',
  description,
  icon,
  actionText,
  onAction
}) => {
  return (
    <div className="flex flex-col items-center justify-center h-full py-16">
      <Empty
        image={
          icon || (
            <FolderOpenOutlined className="text-5xl text-gray-300" />
          )
        }
        imageStyle={{ height: 'auto' }}
        description={
          <div className="mt-2">
            <p className="text-gray-500 font-medium">{title}</p>
            {description && <p className="text-gray-400 text-sm mt-1">{description}</p>}
          </div>
        }
      >
        {actionText && onAction && (
          <Button type="primary" onClick={onAction}>
            {actionText}
          </Button>
        )}
      </Empty>
    </div>
  )
}
