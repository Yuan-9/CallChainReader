import { ipcMain, shell } from 'electron'
import { execFile } from 'child_process'
import { IPC_CHANNELS } from '../../shared/constants'
import logger from '../utils/logger'

/**
 * 注册 Shell 操作相关的 IPC 处理器
 *
 * 包括打开外部链接（jetbrains:// 协议跳转）和用 VSCode 打开文件。
 */
export function registerShellIpc(): void {
  // 打开外部 URL（如 jetbrains:// 协议链接）
  ipcMain.handle(IPC_CHANNELS.SHELL_OPEN_URL, async (_event, url: string) => {
    return shell.openExternal(url)
  })

  // 用 VSCode 打开指定文件
  ipcMain.handle(IPC_CHANNELS.SHELL_OPEN_IN_VSCODE, async (_event, filePath: string) => {
    return new Promise<void>((resolve, reject) => {
      execFile('code', [filePath], (error) => {
        if (error) {
          logger.error(`Failed to open in VSCode: ${error.message}`)
          reject(error)
        } else {
          logger.info(`Opened in VSCode: ${filePath}`)
          resolve()
        }
      })
    })
  })
}
