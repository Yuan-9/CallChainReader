import { watch, type FSWatcher } from 'chokidar'
import { BrowserWindow } from 'electron'
import { IPC_CHANNELS } from '../../shared/constants'
import { ParserRegistry } from '../parsers/ParserRegistry'
import logger from '../utils/logger'

/**
 * 文件监听服务 — 多格式感知
 *
 * 使用 chokidar 监听指定目录的 .callchain/ 子目录中的文件变更，
 * 自动过滤出所有已注册格式的文件变更事件，并通过 IPC 通知渲染进程。
 *
 * 当 ParserRegistry 中注册了新格式时，WatcherService 自动感知，
 * 无需修改任何监听逻辑。
 */
export class WatcherService {
  private watcher: FSWatcher | null = null

  /**
   * 开始监听指定目录的 .callchain/ 子目录
   *
   * 自动过滤出所有已注册格式的文件变更，并通过 IPC_CHANNELS.FILE_CHANGED
   * 将变更事件发送给渲染进程。
   *
   * @param dirPath 项目根目录路径
   * @param win 主窗口实例，用于发送 IPC 消息
   */
  watch(dirPath: string, win: BrowserWindow): void {
    this.unwatch()

    const watchPath = `${dirPath}/.callchain`

    this.watcher = watch(watchPath, {
      ignoreInitial: true,
      depth: 0
    })

    this.watcher.on('all', (event, filePath) => {
      // 使用 ParserRegistry 判断是否是支持的文件格式
      if (ParserRegistry.isSupported(filePath)) {
        logger.info(`File ${event}: ${filePath}`)
        win.webContents.send(IPC_CHANNELS.FILE_CHANGED, { event, filePath })
      }
    })

    logger.info(`Watching directory: ${watchPath}`)
  }

  /**
   * 停止监听
   *
   * 关闭当前 watcher 实例并释放资源。
   */
  unwatch(): void {
    if (this.watcher) {
      this.watcher.close()
      this.watcher = null
      logger.info('File watcher closed')
    }
  }
}
