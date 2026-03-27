import fs from 'fs/promises'
import { dialog, BrowserWindow } from 'electron'
import logger from '../utils/logger'

/**
 * 导出服务 — Markdown 文件导出
 *
 * 接收渲染进程传来的 Markdown 内容字符串，
 * 弹出保存对话框让用户选择保存位置后写入文件。
 */
export class ExportService {
  /**
   * 导出 Markdown 文件
   *
   * 弹出系统保存对话框，让用户选择导出路径，然后将 Markdown 内容写入文件。
   *
   * @param win 主窗口实例，保存对话框的父窗口
   * @param defaultFileName 默认文件名（不含扩展名）
   * @param content Markdown 内容字符串
   * @returns 导出的文件路径，如果用户取消则返回 null
   */
  async exportMarkdown(
    win: BrowserWindow,
    defaultFileName: string,
    content: string
  ): Promise<string | null> {
    const result = await dialog.showSaveDialog(win, {
      title: '导出 Markdown',
      defaultPath: `${defaultFileName}.md`,
      filters: [
        { name: 'Markdown 文件', extensions: ['md'] },
        { name: '所有文件', extensions: ['*'] }
      ]
    })

    if (result.canceled || !result.filePath) {
      return null
    }

    await fs.writeFile(result.filePath, content, 'utf-8')
    logger.info(`Exported Markdown: ${result.filePath}`)

    return result.filePath
  }
}
