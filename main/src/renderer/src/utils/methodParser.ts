/**
 * Java 方法引用解析工具
 *
 * 负责将 fullMethod 字符串解析为结构化的 ParsedMethod 对象，
 * 以及处理 IntelliJ Copy Reference 格式的输入。
 */

/** 解析后的方法信息 */
export interface ParsedMethod {
  /** 包名，如 "com.example.service" */
  packageName: string
  /** 类名，如 "UserService" */
  className: string
  /** 方法名，如 "findById" */
  methodName: string
  /** 短名，用于 UI 展示，如 "UserService.findById()" */
  shortName: string
}

/**
 * 从 fullMethod 解析出各字段
 *
 * @param fullMethod 全限定方法名，格式为 "包名.类名#方法名"
 * @returns 解析后的 ParsedMethod 对象
 *
 * @example
 * parseFullMethod("com.example.service.UserService#findById")
 * → { packageName: "com.example.service", className: "UserService",
 *     methodName: "findById", shortName: "UserService.findById()" }
 *
 * @example
 * parseFullMethod("com.example.service.UserService")
 * → { packageName: "com.example.service", className: "UserService",
 *     methodName: "", shortName: "UserService" }
 */
export function parseFullMethod(fullMethod: string): ParsedMethod {
  const [classFqn, methodName] = fullMethod.split('#')
  const parts = classFqn.split('.')
  const className = parts[parts.length - 1]
  const packageName = parts.slice(0, -1).join('.')

  return {
    packageName,
    className,
    methodName: methodName || '',
    shortName: methodName ? `${className}.${methodName}()` : `${className}`
  }
}

/**
 * 解析 IntelliJ Copy Reference 的多种格式
 *
 * 支持的格式：
 * 1. com.example.service.UserService#findById
 * 2. com.example.service.UserService#findById(Long)
 * 3. com.example.service.UserService              （类级别）
 *
 * @param input IntelliJ Copy Reference 的原始输入
 * @returns fullMethod 标准化格式（不含参数列表）
 */
export function parseReference(input: string): string {
  let cleaned = input.trim()

  // 移除参数列表 (Long, String) → 空
  cleaned = cleaned.replace(/\(.*\)$/, '')

  return cleaned
}

/**
 * 判断输入是否是合法的 Java 引用格式
 *
 * 支持以下格式：
 * - 类级别：com.example.UserService
 * - 方法级别：com.example.UserService#findById
 * - 带参数：com.example.UserService#findById(Long, String)
 *
 * @param input 待校验的输入字符串
 * @returns 是否合法
 */
export function isValidReference(input: string): boolean {
  const pattern = /^[a-zA-Z_$][\w$]*(\.[a-zA-Z_$][\w$]*)*(#[a-zA-Z_$][\w$]*(\(.*\))?)?$/
  return pattern.test(input.trim())
}
