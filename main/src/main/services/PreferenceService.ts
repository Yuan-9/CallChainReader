import Store from 'electron-store'

/**
 * 偏好设置类型定义
 */
interface Preferences {
  /** 最近打开的项目目录列表 */
  recentDirectories: string[]
  /** 上次打开的目录 */
  lastOpenedDir: string | null
  /** 窗口尺寸和位置 */
  windowBounds: {
    x?: number
    y?: number
    width: number
    height: number
  }
  /** 上次使用的视图 */
  lastActiveView: 'tree' | 'flame'
}

/**
 * 偏好设置存储 — 基于 electron-store
 *
 * 使用 electron-store 持久化用户偏好设置，数据存储在操作系统标准配置目录下：
 *   macOS:   ~/Library/Application Support/{appName}/preferences.json
 *   Windows: %APPDATA%/{appName}/preferences.json
 *   Linux:   ~/.config/{appName}/preferences.json
 *
 * 写入操作是原子性的（先写临时文件再 rename），进程崩溃不会损坏已有数据。
 */
export const preferenceStore = new Store<Preferences>({
  name: 'preferences',
  defaults: {
    recentDirectories: [],
    lastOpenedDir: null,
    windowBounds: { width: 1200, height: 800 },
    lastActiveView: 'tree'
  }
})
