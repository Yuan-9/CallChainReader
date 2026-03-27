import type { ICallTreeParser } from './ICallTreeParser'
import type { CallTreeFile } from '../../shared/types'

/**
 * Markdown 格式 Parser（.ctree.md — 预留）
 *
 * 将 .ctree.md 格式的 Markdown 文本解析为内部模型。
 * Markdown 格式同时支持读写，方便纯文本编辑和 Git 友好的 diff 查看。
 *
 * 格式约定：
 * ```markdown
 * # 用户信息查询
 * > project: my-java-project
 * > created: 2026-03-24
 * > updated: 2026-03-24
 *
 * - `UserController.getUser()` — 用户查询入口 [entry] {#node_1}
 *   - `UserService.findById()` — 查用户 {#node_2, collapsed}
 *     - `CacheManager.get()` — Redis 缓存读取 [cache] {#node_3}
 *     - `UserDao.selectById()` — 缓存miss走DB [db] 🔴 {#node_4}
 *       - `UserMapper.selectById()` — MyBatis [db] {#node_5}
 *   - `UserConverter.toVO()` — DO 转 VO {#node_6}
 * ```
 *
 * 解析/序列化规则：
 * - `#` 标题行 → trace.name
 * - `> project:` → trace.projectName
 * - `> created:` / `> updated:` → trace.createdAt / updatedAt
 * - 缩进层级的列表项 → 调用节点树
 * - 反引号内的 `ClassName.method()` → 运行时短名
 * - `[tag]` → node.tag
 * - 🔴 / ⚠️ / 🚨 → node.mark
 * - `{#node_id}` → node.id（可选元数据，不存在时自动生成）
 * - `{collapsed}` → 加入 trace.collapsed
 */
export class MarkdownParser implements ICallTreeParser {
  readonly extension = '.ctree.md'
  readonly displayName = 'Markdown 格式'
  readonly writable = true

  parse(_raw: string): CallTreeFile {
    // TODO: 实现 Markdown → CallTreeFile 的解析
    // 这里先提供基础骨架，后续实现完整解析逻辑
    throw new Error('Markdown Parser 尚未实现，将在后续版本中支持')
  }

  serialize(_data: CallTreeFile): string {
    // TODO: 实现 CallTreeFile → Markdown 的序列化
    // 可复用 renderer 的 markdownExporter 逻辑，并增加 metadata 输出
    throw new Error('Markdown Parser 尚未实现，将在后续版本中支持')
  }
}
