import { contextBridge, ipcRenderer } from 'electron'
import { IPC_CHANNELS } from '../shared/constants'

/**
 * 预加载脚本 — 通过 contextBridge 安全地向渲染进程暴露主进程能力
 *
 * 所有文件操作传递的是格式无关的内部模型对象（CallTreeFile），
 * 渲染进程不需要关心底层文件的具体格式（JSON/Markdown 等）。
 */
const electronAPI = {
  // ─── 文件操作（格式无关）───

  /** 读取并解析文件 → 返回 CallTreeFile 对象 */
  loadFile: (filePath: string) => ipcRenderer.invoke(IPC_CHANNELS.FILE_LOAD, filePath),

  /** 保存 CallTreeFile 对象 → 由主进程根据扩展名自动序列化 */
  saveFile: (filePath: string, data: any) =>
    ipcRenderer.invoke(IPC_CHANNELS.FILE_SAVE, filePath, data),

  /** 列出目录下所有支持格式的文件 */
  listFiles: (dirPath: string) => ipcRenderer.invoke(IPC_CHANNELS.FILE_LIST, dirPath),

  /** 创建新文件，extension 为 '.ctree.json' | '.ctree.md' 等 */
  createFile: (dirPath: string, fileName: string, extension: string, initialData: any) =>
    ipcRenderer.invoke(IPC_CHANNELS.FILE_CREATE, dirPath, fileName, extension, initialData),

  /** 删除文件 */
  deleteFile: (filePath: string) => ipcRenderer.invoke(IPC_CHANNELS.FILE_DELETE, filePath),

  // ─── 格式信息 ───

  /** 获取所有可写格式（新建文件时选择用） */
  getWritableFormats: () => ipcRenderer.invoke(IPC_CHANNELS.FORMAT_LIST),

  // ─── 文件监听 ───

  /** 开始监听目录变更 */
  watchDirectory: (dirPath: string) => ipcRenderer.invoke(IPC_CHANNELS.FILE_WATCH, dirPath),

  /** 停止监听 */
  unwatchDirectory: () => ipcRenderer.invoke(IPC_CHANNELS.FILE_UNWATCH),

  /** 监听文件变更事件（主进程 → 渲染进程） */
  onFileChanged: (callback: (_event: any, data: any) => void) => {
    ipcRenderer.on(IPC_CHANNELS.FILE_CHANGED, callback)
    return () => ipcRenderer.removeListener(IPC_CHANNELS.FILE_CHANGED, callback)
  },

  // ─── 系统对话框 ───

  /** 打开目录选择对话框 */
  openDirectory: () => ipcRenderer.invoke(IPC_CHANNELS.DIALOG_OPEN_DIR),

  // ─── Shell ───

  /** 打开外部 URL（如 jetbrains:// 协议链接） */
  openExternal: (url: string) => ipcRenderer.invoke(IPC_CHANNELS.SHELL_OPEN_URL, url),

  /** 用 VSCode 打开指定文件 */
  openInVSCode: (filePath: string) =>
    ipcRenderer.invoke(IPC_CHANNELS.SHELL_OPEN_IN_VSCODE, filePath),

  // ─── 导出 ───

  /** 导出 Markdown 文件 */
  exportMarkdown: (filePath: string, content: string) =>
    ipcRenderer.invoke(IPC_CHANNELS.EXPORT_MARKDOWN, filePath, content),

  // ─── 偏好设置 ───

  /** 读取偏好设置 */
  getStore: (key: string) => ipcRenderer.invoke(IPC_CHANNELS.STORE_GET, key),

  /** 保存偏好设置 */
  setStore: (key: string, value: any) => ipcRenderer.invoke(IPC_CHANNELS.STORE_SET, key, value)
}

contextBridge.exposeInMainWorld('electronAPI', electronAPI)

export type ElectronAPI = typeof electronAPI
