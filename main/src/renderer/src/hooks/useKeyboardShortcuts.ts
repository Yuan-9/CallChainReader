/**
 * 键盘快捷键 Hook（预留骨架）
 *
 * 用于注册全局键盘快捷键绑定，后续可扩展支持：
 * - Cmd/Ctrl + S：手动保存
 * - Delete/Backspace：删除选中节点
 * - Cmd/Ctrl + Z：撤销（未来）
 * - 方向键导航等
 */

import { useEffect } from 'react'

/**
 * 注册键盘快捷键
 *
 * 在组件挂载时注册事件监听器，卸载时自动清理。
 * 后续在此 hook 中添加具体的快捷键处理逻辑。
 */
export function useKeyboardShortcuts(): void {
  useEffect(() => {
    const handleKeyDown = (_e: KeyboardEvent): void => {
      // TODO: 后续实现具体的快捷键绑定
      // 示例：
      // const isMod = e.metaKey || e.ctrlKey
      //
      // if (isMod && e.key === 's') {
      //   e.preventDefault()
      //   // 手动触发保存
      // }
      //
      // if (e.key === 'Delete' || e.key === 'Backspace') {
      //   // 删除选中节点
      // }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => {
      window.removeEventListener('keydown', handleKeyDown)
    }
  }, [])
}
