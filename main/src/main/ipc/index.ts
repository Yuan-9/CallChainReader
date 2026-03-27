import { registerFileIpc } from './file.ipc'
import { registerDialogIpc } from './dialog.ipc'
import { registerShellIpc } from './shell.ipc'
import { registerStoreIpc } from './store.ipc'

/**
 * 统一注册所有 IPC 处理器
 *
 * 在主进程启动时调用一次即可。
 * 新增 IPC 模块时只需在此处添加对应的注册调用。
 */
export function registerAllIpc(): void {
  registerFileIpc()
  registerDialogIpc()
  registerShellIpc()
  registerStoreIpc()
}

export { registerFileIpc, registerDialogIpc, registerShellIpc, registerStoreIpc }
