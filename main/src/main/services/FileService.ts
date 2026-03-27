import fs from 'fs/promises'
import fsSync from 'fs'
import path from 'path'
import { BrowserWindow } from 'electron'
import { ParserRegistry } from '../parsers/ParserRegistry'
import type { CallTreeFile } from '../../shared/types'
import { IPC_CHANNELS } from '../../shared/constants'
import logger from '../utils/logger'

/**
 * 文件服务 — 格式无关的文件读写操作
 *
 * 所有文件格式的解析/序列化都委托给 ParserRegistry 查找对应 Parser 完成。
 * FileService 本身不关心文件具体格式，只负责文件 I/O 和目录管理。
 */
export class FileService {
  /** 当前活跃的文件系统监听器 */
  private watcher: fsSync.FSWatcher | null = null

  /**
   * 扫描指定目录下的 .callchain/ 文件夹，列出所有支持格式的文件
   *
   * 通过 ParserRegistry.getSupportedExtensions() 动态获取支持的扩展名，
   * 当新增 Parser 并注册后，无需修改此处代码即可自动发现新格式文件。
   *
   * @param dirPath 项目根目录路径
   * @returns 支持格式的文件完整路径数组
   */
  async listFiles(dirPath: string): Promise<string[]> {
    const callchainDir = path.join(dirPath, '.callchain')

    try {
      await fs.access(callchainDir)
    } catch {
      // .callchain 目录不存在时自动创建并返回空列表
      await fs.mkdir(callchainDir, { recursive: true })
      logger.info(`Created .callchain directory: ${callchainDir}`)
      return []
    }

    const files = await fs.readdir(callchainDir)
    const supportedExts = ParserRegistry.getSupportedExtensions()

    return files
      .filter((f) => supportedExts.some((ext) => f.endsWith(ext)))
      .map((f) => path.join(callchainDir, f))
  }

  /**
   * 读取并解析文件 → 返回格式无关的 CallTreeFile
   *
   * 自动根据文件扩展名选择对应的 Parser 进行解析。
   *
   * @param filePath 文件完整路径
   * @returns 解析后的 CallTreeFile 内部模型
   * @throws 文件不存在或解析失败时抛出错误
   */
  async loadFile(filePath: string): Promise<CallTreeFile> {
    const raw = await fs.readFile(filePath, 'utf-8')
    const parser = ParserRegistry.getParser(filePath)
    logger.info(`Load file [${parser.displayName}]: ${filePath}`)
    return parser.parse(raw)
  }

  /**
   * 序列化并写入文件
   *
   * 自动根据文件扩展名选择对应的 Parser 序列化。
   * 使用原子写入策略：先写临时文件再 rename，避免写入过程中崩溃导致文件损坏。
   *
   * @param filePath 文件完整路径
   * @param data 内部模型数据
   * @throws 格式不支持写入或文件写入失败时抛出错误
   */
  async saveFile(filePath: string, data: CallTreeFile): Promise<void> {
    const parser = ParserRegistry.getParser(filePath)

    if (!parser.writable) {
      throw new Error(`${parser.displayName} 格式不支持写入`)
    }

    const content = parser.serialize(data)
    const tmpPath = filePath + '.tmp'

    await fs.writeFile(tmpPath, content, 'utf-8')
    await fs.rename(tmpPath, filePath)

    logger.info(`Save file [${parser.displayName}]: ${filePath}`)
  }

  /**
   * 创建新文件，可指定格式
   *
   * 自动在目标目录下创建 .callchain/ 子目录（如不存在），
   * 并根据指定扩展名选择 Parser 序列化初始数据后写入。
   *
   * @param dirPath 项目根目录路径
   * @param fileName 文件名（不含扩展名）
   * @param extension 文件扩展名，如 '.ctree.json'、'.ctree.md'
   * @param initialData 初始数据
   * @returns 创建的文件完整路径
   */
  async createFile(
    dirPath: string,
    fileName: string,
    extension: string,
    initialData: CallTreeFile
  ): Promise<string> {
    const callchainDir = path.join(dirPath, '.callchain')
    await fs.mkdir(callchainDir, { recursive: true })

    const filePath = path.join(callchainDir, `${fileName}${extension}`)
    const parser = ParserRegistry.getParser(filePath)
    const content = parser.serialize(initialData)

    await fs.writeFile(filePath, content, 'utf-8')
    logger.info(`Created file [${parser.displayName}]: ${filePath}`)

    return filePath
  }

  /**
   * 删除文件
   *
   * @param filePath 文件完整路径
   * @throws 文件不存在时抛出错误
   */
  async deleteFile(filePath: string): Promise<void> {
    await fs.unlink(filePath)
    logger.info(`Deleted file: ${filePath}`)
  }

  /**
   * 开始监听指定目录下 .callchain/ 的文件变更
   *
   * 使用 fs.watch 监听目录，当文件新增/删除/修改时
   * 向所有渲染进程窗口发送 FILE_CHANGED 事件。
   * 调用前会自动停止之前的监听。
   *
   * @param dirPath 项目根目录路径
   */
  async watchDirectory(dirPath: string): Promise<void> {
    // 先停止之前的监听
    this.unwatchDirectory()

    const callchainDir = path.join(dirPath, '.callchain')

    try {
      await fs.access(callchainDir)
    } catch {
      // 目录不存在时先创建
      await fs.mkdir(callchainDir, { recursive: true })
    }

    this.watcher = fsSync.watch(callchainDir, { persistent: false }, (eventType, filename) => {
      if (!filename) return

      // 只关注支持的文件格式
      const supportedExts = ParserRegistry.getSupportedExtensions()
      if (!supportedExts.some((ext) => filename.endsWith(ext))) return

      logger.info(`File ${eventType}: ${filename}`)

      // 向所有窗口发送变更通知
      for (const win of BrowserWindow.getAllWindows()) {
        win.webContents.send(IPC_CHANNELS.FILE_CHANGED, {
          type: eventType,
          filename,
          dirPath
        })
      }
    })

    this.watcher.on('error', (err) => {
      logger.error('File watcher error:', err)
    })

    logger.info(`Watching directory: ${callchainDir}`)
  }

  /**
   * 停止文件监听
   */
  unwatchDirectory(): void {
    if (this.watcher) {
      this.watcher.close()
      this.watcher = null
      logger.info('Stopped watching directory')
    }
  }
}
