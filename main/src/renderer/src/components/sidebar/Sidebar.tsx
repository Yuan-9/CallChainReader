/**
 * 左侧栏容器组件
 *
 * 包含：
 * - 应用标题 / Logo
 * - "打开目录"按钮
 * - 当前项目路径显示
 * - 文件列表（FileList）
 * - 快速搜索（SearchBar，预留）
 */

import React from 'react'
import { Button } from 'antd'
import { FolderOpenOutlined } from '@ant-design/icons'
import { useProjectStore } from '../../stores/useProjectStore'
import { FileList } from './FileList'
import { SearchBar } from './SearchBar'

export const Sidebar: React.FC = () => {
  const { currentDir, openDirectory } = useProjectStore()

  /** 从完整路径中提取目录名用于展示 */
  const dirDisplayName = currentDir ? currentDir.split('/').pop() || currentDir : null

  return (
    <div className="flex flex-col h-full">
      {/* 标题区域 */}
      <div className="px-4 py-3 border-b border-gray-200">
        <h1 className="text-base font-bold text-gray-800 tracking-tight">CallChainReader</h1>
      </div>

      {/* 打开目录按钮 */}
      <div className="px-3 py-3">
        <Button
          type="primary"
          icon={<FolderOpenOutlined />}
          onClick={openDirectory}
          block
          size="middle"
        >
          打开项目目录
        </Button>
      </div>

      {/* 当前目录信息 */}
      {currentDir && (
        <div className="px-3 pb-2">
          <div className="text-xs text-gray-400 mb-1">当前目录</div>
          <div
            className="text-xs text-gray-600 font-mono truncate"
            title={currentDir}
          >
            {dirDisplayName}
          </div>
        </div>
      )}

      {/* 搜索栏（预留） */}
      {currentDir && <SearchBar />}

      {/* 文件列表 */}
      <div className="flex-1 overflow-y-auto">
        {currentDir ? (
          <FileList />
        ) : (
          <div className="flex items-center justify-center h-full px-4">
            <p className="text-sm text-gray-400 text-center">
              点击上方按钮选择一个包含 <code className="text-xs bg-gray-100 px-1 py-0.5 rounded">.callchain/</code> 目录的 Java 项目
            </p>
          </div>
        )}
      </div>
    </div>
  )
}
