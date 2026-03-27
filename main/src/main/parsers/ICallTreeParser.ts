import type { CallTreeFile } from '../../shared/types'

/**
 * 调用链文件解析器接口
 *
 * 每种文件格式（.ctree.json、.ctree.md 等）需要实现此接口，
 * 负责在「文件原始文本」和「内部统一模型 CallTreeFile」之间做双向转换。
 */
export interface ICallTreeParser {
  /** 该 Parser 支持的文件扩展名（含 .ctree 前缀），如 '.ctree.json' */
  readonly extension: string

  /** 该格式的人类可读名称，用于 UI 展示 */
  readonly displayName: string

  /** 该格式是否支持写入（有些格式可能是只读导入的） */
  readonly writable: boolean

  /**
   * 将文件原始文本解析为内部模型
   * @param raw 文件原始内容字符串
   * @returns 解析后的 CallTreeFile
   * @throws 解析失败时抛出错误
   */
  parse(raw: string): CallTreeFile

  /**
   * 将内部模型序列化为文件文本
   * @param data 内部模型
   * @returns 序列化后的文件文本
   * @throws 如果该格式不支持写入（writable=false），抛出错误
   */
  serialize(data: CallTreeFile): string
}
