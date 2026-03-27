import { ipcMain, dialog } from 'electron'
import { IPC_CHANNELS } from '../../shared/constants'

/**
 * 注册系统对话框相关的 IPC 处理器
 */
export function registerDialogIpc(): void {
  // 打开目录选择对话框
  ipcMain.handle(IPC_CHANNELS.DIALOG_OPEN_DIR, async () => {
    const result = await dialog.showOpenDialog({
      properties: ['openDirectory'],
      title: '选择 Java 项目目录'
    })
    return result.canceled ? null : result.filePaths[0]
  })
}
