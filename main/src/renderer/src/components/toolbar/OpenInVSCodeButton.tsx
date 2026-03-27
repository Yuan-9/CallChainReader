/**
 * "用 VSCode 打开" 按钮组件
 *
 * 将当前选中的文件在 VSCode 中打开。
 * 通过 electronAPI.openInVSCode 调用主进程的 shell IPC 执行 code 命令。
 * 当没有选中文件时按钮禁用。
 */

import React, { useCallback } from 'react'
import { Button, message } from 'antd'
import { CodeOutlined } from '@ant-design/icons'
import { useProjectStore } from '../../stores/useProjectStore'

export const OpenInVSCodeButton: React.FC = () => {
  const selectedFile = useProjectStore((s) => s.selectedFile)

  const handleClick = useCallback(async () => {
    if (!selectedFile) return

    try {
      await window.electronAPI.openInVSCode(selectedFile)
    } catch {
      message.error('无法打开 VSCode，请确保已安装 code 命令')
    }
  }, [selectedFile])

  return (
    <Button
      type="text"
      size="small"
      icon={<CodeOutlined />}
      disabled={!selectedFile}
      onClick={handleClick}
      title="在 VSCode 中打开"
    >
      VSCode
    </Button>
  )
}
