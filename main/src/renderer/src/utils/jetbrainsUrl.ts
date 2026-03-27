/**
 * JetBrains IDE 跳转链接构建工具
 *
 * 构建 jetbrains:// 协议的 URL，用于从 CallChainReader 跳转到
 * IntelliJ IDEA 中对应的代码位置。
 */

/**
 * 构建 JetBrains IDE 的跳转 URL
 *
 * 使用 jetbrains:// 协议通过 Navigate to Reference 功能跳转到指定的类或方法。
 *
 * @param projectName IntelliJ 项目名（对应 CallTrace.projectName）
 * @param fullMethod 全限定方法名（对应 CallNode.fullMethod）
 * @returns jetbrains:// 协议的完整 URL
 *
 * @example
 * buildJetBrainsUrl("my-project", "com.example.UserService#findById")
 * → "jetbrains://idea/navigate/reference?project=my-project&fqn=com.example.UserService%23findById"
 */
export function buildJetBrainsUrl(projectName: string, fullMethod: string): string {
  const params = new URLSearchParams({
    project: projectName,
    fqn: fullMethod
  })
  return `jetbrains://idea/navigate/reference?${params.toString()}`
}
