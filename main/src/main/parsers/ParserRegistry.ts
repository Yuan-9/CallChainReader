import type { ICallTreeParser } from './ICallTreeParser'
import { JsonParser } from './JsonParser'
// import { MarkdownParser } from './MarkdownParser'

/**
 * Parser 注册表
 *
 * 维护「文件扩展名 → Parser 实例」的映射关系。
 * 新增格式只需：1) 实现 ICallTreeParser  2) 在此注册。
 */
class ParserRegistryImpl {
  private parsers = new Map<string, ICallTreeParser>()

  /** 按扩展名长度从长到短排序的缓存，用于精确匹配 */
  private sortedExtensions: string[] = []

  register(parser: ICallTreeParser): void {
    this.parsers.set(parser.extension, parser)
    // 每次注册后重新排序：扩展名越长越优先匹配
    this.sortedExtensions = Array.from(this.parsers.keys()).sort(
      (a, b) => b.length - a.length
    )
  }

  /**
   * 根据文件路径获取对应的 Parser
   * 按扩展名长度从长到短匹配，确保最精确的扩展名优先命中
   * @param filePath 文件完整路径
   * @returns 匹配的 Parser
   * @throws 如果没有找到匹配的 Parser
   */
  getParser(filePath: string): ICallTreeParser {
    for (const ext of this.sortedExtensions) {
      if (filePath.endsWith(ext)) {
        return this.parsers.get(ext)!
      }
    }
    throw new Error(`不支持的文件格式: ${filePath}`)
  }

  /**
   * 判断文件是否是已注册的调用链文件
   */
  isSupported(filePath: string): boolean {
    return this.sortedExtensions.some((ext) => filePath.endsWith(ext))
  }

  /**
   * 获取所有已注册扩展名（用于文件扫描过滤）
   */
  getSupportedExtensions(): string[] {
    return Array.from(this.parsers.keys())
  }

  /**
   * 获取所有可写格式的扩展名（用于「新建文件」时选择格式）
   */
  getWritableExtensions(): { extension: string; displayName: string }[] {
    return Array.from(this.parsers.values())
      .filter((p) => p.writable)
      .map((p) => ({ extension: p.extension, displayName: p.displayName }))
  }
}

// 单例，启动时注册所有 Parser
export const ParserRegistry = new ParserRegistryImpl()

// ─── 注册内置 Parser ───
ParserRegistry.register(new JsonParser())

// Phase 1 暂不注册 MarkdownParser（parse/serialize 尚未实现，注册会导致打开 .ctree.md 文件时报错）
// Phase 2 实现完整解析逻辑后再启用：
// ParserRegistry.register(new MarkdownParser())

// 未来新增格式只需在此添加一行：
// ParserRegistry.register(new YamlParser())
