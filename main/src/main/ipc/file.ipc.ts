import { ipcMain, BrowserWindow } from 'electron'
import { IPC_CHANNELS } from '../../shared/constants'
import { FileService } from '../services/FileService'
import { ExportService } from '../services/ExportService'
import { ParserRegistry } from '../parsers/ParserRegistry'
import logger from '../utils/logger'

const fileService = new FileService()
const exportService = new ExportService()

/**
 * IPC 统一错误处理包装器
 *
 * 所有 IPC handler 通过此函数包装，统一捕获异常并返回结构化的错误信息。
 * 渲染进程通过 result.success 判断操作是否成功，失败时从 result.error 获取错误信息做 UI 提示。
 */
function wrapHandler<T>(handler: (...args: any[]) => Promise<T>) {
  return async (...args: any[]) => {
    try {
      const data = await handler(...args)
      return { success: true, data }
    } catch (e) {
      logger.error('IPC handler error:', e)
      return { success: false, error: (e as Error).message }
    }
  }
}

/**
 * 注册文件操作相关的 IPC 处理器
 *
 * 包括文件的增删改查和格式信息查询。
 * 所有文件操作通过 FileService 代理，自动选择对应 Parser 进行格式转换。
 */
export function registerFileIpc(): void {
  // 读取并解析文件 → 返回 CallTreeFile 对象
  ipcMain.handle(
    IPC_CHANNELS.FILE_LOAD,
    wrapHandler(async (_event: any, filePath: string) => fileService.loadFile(filePath))
  )

  // 接收 CallTreeFile 对象 → 序列化并写入文件
  ipcMain.handle(
    IPC_CHANNELS.FILE_SAVE,
    wrapHandler(async (_event: any, filePath: string, data: any) =>
      fileService.saveFile(filePath, data)
    )
  )

  // 列出所有支持格式的文件
  ipcMain.handle(
    IPC_CHANNELS.FILE_LIST,
    wrapHandler(async (_event: any, dirPath: string) => fileService.listFiles(dirPath))
  )

  // 创建新文件（可选格式）
  ipcMain.handle(
    IPC_CHANNELS.FILE_CREATE,
    wrapHandler(
      async (_event: any, dirPath: string, fileName: string, extension: string, initialData: any) =>
        fileService.createFile(dirPath, fileName, extension, initialData)
    )
  )

  // 删除文件
  ipcMain.handle(
    IPC_CHANNELS.FILE_DELETE,
    wrapHandler(async (_event: any, filePath: string) => fileService.deleteFile(filePath))
  )

  // 获取所有可写格式（新建文件时选择用）
  ipcMain.handle(
    IPC_CHANNELS.FORMAT_LIST,
    wrapHandler(async () => ParserRegistry.getWritableExtensions())
  )

  // 开始监听目录变更
  ipcMain.handle(
    IPC_CHANNELS.FILE_WATCH,
    wrapHandler(async (_event: any, dirPath: string) => fileService.watchDirectory(dirPath))
  )

  // 停止监听
  ipcMain.handle(
    IPC_CHANNELS.FILE_UNWATCH,
    wrapHandler(async () => fileService.unwatchDirectory())
  )

  // 导出 Markdown 文件（弹出保存对话框 → 写入文件）
  ipcMain.handle(
    IPC_CHANNELS.EXPORT_MARKDOWN,
    async (_event: any, _filePath: string, content: string) => {
      try {
        const win = BrowserWindow.getFocusedWindow()
        if (!win) {
          return { success: false, error: '无法获取当前窗口' }
        }
        const result = await exportService.exportMarkdown(win, '调用链导出', content)
        if (result === null) {
          // 用户取消了对话框
          return null
        }
        return { success: true, data: result }
      } catch (e) {
        logger.error('Export Markdown error:', e)
        return { success: false, error: (e as Error).message }
      }
    }
  )
}
