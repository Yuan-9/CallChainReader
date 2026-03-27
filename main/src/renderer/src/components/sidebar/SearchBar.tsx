/**
 * 快速搜索组件（预留骨架）
 *
 * Phase 2 第 25 步将实现完整的跨文件方法名搜索功能。
 * 当前仅展示搜索输入框 UI 骨架，不具备实际搜索逻辑。
 */

import React from 'react'
import { Input } from 'antd'
import { SearchOutlined } from '@ant-design/icons'

export const SearchBar: React.FC = () => {
  return (
    <div className="px-3 pb-2">
      <Input
        prefix={<SearchOutlined className="text-gray-300" />}
        placeholder="搜索方法名..."
        size="small"
        allowClear
        disabled
        className="!text-xs"
      />
    </div>
  )
}
