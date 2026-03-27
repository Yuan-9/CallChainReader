/**
 * 即时保存 Hook
 *
 * 监听 TreeStore 的 dirty 标记变化，一旦 dirty=true 立即触发保存。
 * 保存时将内部模型传给主进程，由主进程根据文件扩展名自动选择 Parser 序列化。
 * 渲染进程不感知文件格式。
 *
 * 使用 savingRef 防止并发写盘：如果上一次保存尚未完成，
 * 等完成后再检查是否需要再次保存（处理保存期间的新修改）。
 */

import { useEffect, useRef } from 'react'
import { useTreeStore } from '../stores/useTreeStore'
import { useProjectStore } from '../stores/useProjectStore'
import log from 'electron-log/renderer'

export function useAutoSave(): void {
  const dirty = useTreeStore((s) => s.dirty)
  const selectedFile = useProjectStore((s) => s.selectedFile)
  const savingRef = useRef(false)

  useEffect(() => {
    if (!dirty || !selectedFile) return
    if (savingRef.current) return // 上一次保存尚未完成，等完成后会再次检查

    const doSave = async (): Promise<void> => {
      savingRef.current = true
      try {
        // 传递内部模型对象，不做 JSON.stringify
        // 主进程会根据 selectedFile 的扩展名自动选择 Parser 序列化
        const currentTraces = useTreeStore.getState().traces
        await window.electronAPI.saveFile(selectedFile, currentTraces)
        useTreeStore.getState().markSaved()
      } catch (e) {
        log.error('自动保存失败:', e)
        // 保存失败不重置 dirty，下次操作后会重试
      } finally {
        savingRef.current = false
        // 保存期间如果又有新修改（dirty 又变为 true），再次触发保存
        if (useTreeStore.getState().dirty) {
          doSave()
        }
      }
    }

    doSave()
  }, [dirty, selectedFile])

  // 组件卸载时（如关闭窗口），确保脏数据被保存
  useEffect(() => {
    return () => {
      const { dirty: isDirty, traces: currentTraces } = useTreeStore.getState()
      const file = useProjectStore.getState().selectedFile
      if (isDirty && file) {
        // 同步场景下尽力保存（unload 时无法保证异步完成）
        window.electronAPI.saveFile(file, currentTraces).catch(() => {})
      }
    }
  }, [])
}
