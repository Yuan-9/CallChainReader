/**
 * 文件列表组件
 *
 * 展示当前项目目录下所有支持格式的调用链文件（.ctree.json, .ctree.md 等）。
 * 点击文件项时通过 IPC 加载文件内容到 TreeStore。
 * 文件变更时自动刷新列表（通过 onFileChanged 监听）。
 */

import React, { useEffect, useCallback } from 'react'
import { FileTextOutlined, ReloadOutlined } from '@ant-design/icons'
import { Button, Tooltip } from 'antd'
import { useProjectStore } from '../../stores/useProjectStore'
import { useTreeStore } from '../../stores/useTreeStore'
import { useUIStore } from '../../stores/useUIStore'
import log from 'electron-log/renderer'

/** 从文件路径中提取文件名 */
function getFileName(filePath: string): string {
  return filePath.split('/').pop() || filePath
}

/** 根据文件扩展名返回对应的格式标签 */
function getFormatBadge(fileName: string): { label: string; color: string } {
  if (fileName.endsWith('.ctree.json')) {
    return { label: 'JSON', color: 'bg-blue-100 text-blue-600' }
  }
  if (fileName.endsWith('.ctree.md')) {
    return { label: 'MD', color: 'bg-green-100 text-green-600' }
  }
  return { label: '?', color: 'bg-gray-100 text-gray-500' }
}

export const FileList: React.FC = () => {
  const { fileList, selectedFile, selectFile, refreshFileList } = useProjectStore()
  const loadFile = useTreeStore((s) => s.loadFile)
  const selectNode = useUIStore((s) => s.selectNode)

  /** 点击文件项：选中文件 → 加载文件内容到 TreeStore */
  const handleFileClick = useCallback(
    async (filePath: string) => {
      if (filePath === selectedFile) return // 已选中，不重复加载

      selectFile(filePath)
      selectNode(null) // 切换文件时清除节点选中状态

      try {
        const result = await window.electronAPI.loadFile(filePath)
        if (result.success) {
          loadFile(result.data)
        } else {
          log.error('加载文件失败:', result.error)
        }
      } catch (e) {
        log.error('加载文件失败:', e)
      }
    },
    [selectedFile, selectFile, selectNode, loadFile]
  )

  /** 监听文件变更通知，自动刷新文件列表 */
  useEffect(() => {
    const unsubscribe = window.electronAPI.onFileChanged((_event, _data) => {
      refreshFileList()
    })
    return (): void => {
      unsubscribe()
    }
  }, [refreshFileList])

  if (fileList.length === 0) {
    return (
      <div className="px-4 py-6 text-center">
        <p className="text-sm text-gray-400">
          暂无调用链文件
        </p>
        <p className="text-xs text-gray-300 mt-1">
          请在 <code className="bg-gray-100 px-1 py-0.5 rounded">.callchain/</code> 目录下创建 .ctree.json 文件
        </p>
      </div>
    )
  }

  return (
    <div className="flex flex-col">
      {/* 列表标题栏 */}
      <div className="flex items-center justify-between px-3 py-2 border-b border-gray-100">
        <span className="text-xs font-medium text-gray-500 uppercase tracking-wider">
          文件列表 ({fileList.length})
        </span>
        <Tooltip title="刷新文件列表">
          <Button
            type="text"
            size="small"
            icon={<ReloadOutlined />}
            onClick={refreshFileList}
            className="!text-gray-400 hover:!text-gray-600"
          />
        </Tooltip>
      </div>

      {/* 文件列表 */}
      <div className="py-1">
        {fileList.map((filePath) => {
          const fileName = getFileName(filePath)
          const badge = getFormatBadge(fileName)
          const isActive = filePath === selectedFile

          return (
            <div
              key={filePath}
              className={`
                flex items-center gap-2 px-3 py-2 mx-1 rounded-md cursor-pointer
                transition-colors duration-100
                ${
                  isActive
                    ? 'bg-blue-50 text-blue-700'
                    : 'text-gray-700 hover:bg-gray-50'
                }
              `}
              onClick={() => handleFileClick(filePath)}
              title={filePath}
            >
              <FileTextOutlined
                className={`flex-shrink-0 ${isActive ? 'text-blue-500' : 'text-gray-400'}`}
              />
              <span className="flex-1 text-sm truncate font-mono">
                {fileName}
              </span>
              <span
                className={`flex-shrink-0 text-[10px] font-medium px-1.5 py-0.5 rounded ${badge.color}`}
              >
                {badge.label}
              </span>
            </div>
          )
        })}
      </div>
    </div>
  )
}
