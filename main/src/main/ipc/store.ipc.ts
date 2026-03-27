import { ipcMain } from 'electron'
import Store from 'electron-store'
import { IPC_CHANNELS } from '../../shared/constants'

const store = new Store()

/**
 * 注册应用偏好设置相关的 IPC 处理器
 *
 * 使用 electron-store 持久化存储用户偏好（如上次打开的目录等）。
 */
export function registerStoreIpc(): void {
  // 读取偏好设置
  ipcMain.handle(IPC_CHANNELS.STORE_GET, (_event, key: string) => {
    return store.get(key)
  })

  // 保存偏好设置
  ipcMain.handle(IPC_CHANNELS.STORE_SET, (_event, key: string, value: unknown) => {
    store.set(key, value)
  })
}
