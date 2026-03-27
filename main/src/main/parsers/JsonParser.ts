import type { ICallTreeParser } from './ICallTreeParser'
import type { CallTreeFile } from '../../shared/types'

/**
 * JSON 格式 Parser（.ctree.json）
 *
 * 最基础的存储格式，直接将内部模型序列化为 JSON。
 * 支持读写。
 */
export class JsonParser implements ICallTreeParser {
  readonly extension = '.ctree.json'
  readonly displayName = 'JSON 格式'
  readonly writable = true

  parse(raw: string): CallTreeFile {
    try {
      const data = JSON.parse(raw)
      // 基本校验：顶层应是数组
      if (!Array.isArray(data)) {
        throw new Error('JSON 顶层应为数组')
      }
      return data as CallTreeFile
    } catch (e) {
      throw new Error(`JSON 解析失败: ${(e as Error).message}`)
    }
  }

  serialize(data: CallTreeFile): string {
    return JSON.stringify(data, null, 2)
  }
}
