import { app, BrowserWindow } from 'electron'
import { join } from 'path'
import { electronApp, optimizer, is } from '@electron-toolkit/utils'
import logger from './utils/logger'
import { registerAllIpc } from './ipc'
import { preferenceStore } from './services/PreferenceService'

// 初始化 electron-log（确保在所有模块之前初始化）
logger.initialize()

/**
 * 创建主窗口
 *
 * 从偏好设置中读取上次的窗口尺寸和位置，创建 BrowserWindow。
 * 窗口大小变化和移动时自动持久化到 electron-store。
 */
function createWindow(): BrowserWindow {
  const bounds = preferenceStore.get('windowBounds')

  const mainWindow = new BrowserWindow({
    width: bounds.width,
    height: bounds.height,
    x: bounds.x,
    y: bounds.y,
    title: 'CallChainReader',
    show: false,
    autoHideMenuBar: true,
    webPreferences: {
      preload: join(__dirname, '../preload/index.js'),
      sandbox: false
    }
  })

  mainWindow.on('ready-to-show', () => {
    mainWindow.show()
  })

  // 窗口尺寸/位置变化时持久化
  mainWindow.on('resized', () => {
    saveWindowBounds(mainWindow)
  })

  mainWindow.on('moved', () => {
    saveWindowBounds(mainWindow)
  })

  // 加载页面
  if (is.dev && process.env['ELECTRON_RENDERER_URL']) {
    mainWindow.loadURL(process.env['ELECTRON_RENDERER_URL'])
  } else {
    mainWindow.loadFile(join(__dirname, '../renderer/index.html'))
  }

  return mainWindow
}

/**
 * 保存窗口尺寸和位置到偏好设置
 */
function saveWindowBounds(win: BrowserWindow): void {
  const [width, height] = win.getSize()
  const [x, y] = win.getPosition()
  preferenceStore.set('windowBounds', { x, y, width, height })
}

// ─── 应用生命周期 ───

app.whenReady().then(() => {
  electronApp.setAppUserModelId('com.callchainreader.app')

  // 开发模式下自动打开 DevTools 快捷键
  app.on('browser-window-created', (_, window) => {
    optimizer.watchWindowShortcuts(window)
  })

  // 注册所有 IPC 处理器（必须在创建窗口之前）
  registerAllIpc()

  createWindow()

  // macOS：点击 dock 图标时如果没有窗口则创建新窗口
  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow()
    }
  })
})

// 非 macOS 平台：所有窗口关闭时退出应用
app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit()
  }
})
