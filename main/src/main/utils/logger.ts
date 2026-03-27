import log from 'electron-log'

// 配置 electron-log
// 日志文件默认路径：
//   macOS: ~/Library/Logs/{appName}/main.log
//   Windows: %USERPROFILE%\AppData\Roaming\{appName}\logs\main.log
//   Linux: ~/.config/{appName}/logs/main.log

// 设置日志格式
log.transports.file.format = '[{y}-{m}-{d} {h}:{i}:{s}.{ms}] [{level}] {text}'
log.transports.console.format = '[{h}:{i}:{s}.{ms}] [{level}] {text}'

// 设置日志文件大小上限（5MB），超出后自动轮转
log.transports.file.maxSize = 5 * 1024 * 1024

/**
 * 主进程日志工具
 *
 * 基于 electron-log 封装，提供统一的日志接口。
 * 自动同时输出到控制台和日志文件。
 *
 * @example
 * import { logger } from '../utils/logger'
 * logger.info('文件加载成功', filePath)
 * logger.error('解析失败', error)
 */
export const logger = log

export default logger
