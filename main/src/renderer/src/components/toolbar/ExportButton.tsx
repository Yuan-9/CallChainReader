/**
 * 导出 Markdown 按钮组件
 *
 * 将当前打开的调用链数据导出为 Markdown 格式文件。
 * 通过 markdownExporter 工具函数将 traces 转换为 Markdown 文本，
 * 再通过 electronAPI.exportMarkdown 调用主进程写入文件。
 * 当没有加载 trace 数据时按钮禁用。
 */

import React, { useCallback } from 'react'
import { Button, message } from 'antd'
import { ExportOutlined } from '@ant-design/icons'
import { useTreeStore } from '../../stores/useTreeStore'
import { fileToMarkdown } from '../../utils/markdownExporter'

export const ExportButton: React.FC = () => {
  const traces = useTreeStore((s) => s.traces)
  const hasData = traces.length > 0

  const handleExport = useCallback(async () => {
    if (!hasData) return

    try {
      const markdownContent = fileToMarkdown(traces)
      const result = await window.electronAPI.exportMarkdown('', markdownContent)
      if (result?.success) {
        message.success('导出成功')
      } else if (result?.error) {
        message.error(`导出失败: ${result.error}`)
      }
      // result 为 null 表示用户取消了对话框，不做提示
    } catch {
      message.error('导出失败')
    }
  }, [traces, hasData])

  return (
    <Button
      type="text"
      size="small"
      icon={<ExportOutlined />}
      disabled={!hasData}
      onClick={handleExport}
      title="导出为 Markdown"
    >
      导出
    </Button>
  )
}
