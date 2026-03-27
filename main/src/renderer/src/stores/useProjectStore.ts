/**
 * 项目/目录/文件列表状态管理
 *
 * 管理当前打开的项目目录、文件列表和选中文件。
 * 通过 electronAPI 与主进程交互完成目录选择和文件扫描。
 */

import { create } from 'zustand'
import log from 'electron-log/renderer'

interface ProjectState {
  // ─── 状态 ───
  /** 当前打开的项目目录路径 */
  currentDir: string | null
  /** 目录下所有支持格式的调用链文件路径列表 */
  fileList: string[]
  /** 当前选中/打开的文件路径 */
  selectedFile: string | null

  // ─── 动作 ───
  /** 打开目录选择对话框并加载文件列表 */
  openDirectory: () => Promise<void>
  /** 选择并加载指定文件 */
  selectFile: (filePath: string) => void
  /** 刷新当前目录下的文件列表 */
  refreshFileList: () => Promise<void>
  /** 直接设置目录路径（用于恢复上次打开的目录） */
  setCurrentDir: (dirPath: string) => Promise<void>
}

export const useProjectStore = create<ProjectState>()((set, get) => ({
  currentDir: null,
  fileList: [],
  selectedFile: null,

  openDirectory: async () => {
    try {
      const dirPath = await window.electronAPI.openDirectory()
      if (!dirPath) return // 用户取消了对话框

      set({ currentDir: dirPath, selectedFile: null })

      // 加载文件列表
      const result = await window.electronAPI.listFiles(dirPath)
      if (result.success) {
        set({ fileList: result.data })
      } else {
        log.error('加载文件列表失败:', result.error)
        set({ fileList: [] })
      }

      // 开始监听目录变更
      await window.electronAPI.watchDirectory(dirPath)

      // 保存到偏好设置
      await window.electronAPI.setStore('lastOpenedDir', dirPath)
    } catch (e) {
      log.error('打开目录失败:', e)
    }
  },

  selectFile: (filePath: string) => {
    set({ selectedFile: filePath })
  },

  refreshFileList: async () => {
    const { currentDir } = get()
    if (!currentDir) return

    try {
      const result = await window.electronAPI.listFiles(currentDir)
      if (result.success) {
        set({ fileList: result.data })
      } else {
        log.error('刷新文件列表失败:', result.error)
      }
    } catch (e) {
      log.error('刷新文件列表失败:', e)
    }
  },

  setCurrentDir: async (dirPath: string) => {
    set({ currentDir: dirPath, selectedFile: null })

    try {
      const result = await window.electronAPI.listFiles(dirPath)
      if (result.success) {
        set({ fileList: result.data })
      } else {
        log.error('加载文件列表失败:', result.error)
        set({ fileList: [] })
      }

      await window.electronAPI.watchDirectory(dirPath)
    } catch (e) {
      log.error('设置目录失败:', e)
    }
  }
}))
