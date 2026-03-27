// src/shared/constants.ts — 主进程和渲染进程共用的常量定义

/** 支持的调用链文件扩展名（供渲染进程感知，但不做解析） */
export const SUPPORTED_EXTENSIONS = ['.ctree.json', '.ctree.md'] as const;
export type SupportedExtension = (typeof SUPPORTED_EXTENSIONS)[number];

export const IPC_CHANNELS = {
  // ─── 文件操作（格式无关：主进程自动选择 Parser 做解析/序列化）───
  FILE_LOAD: 'file:load', // 读文件 → 主进程 Parser 解析 → 返回 CallTreeFile 对象
  FILE_SAVE: 'file:save', // 接收 CallTreeFile 对象 → 主进程 Parser 序列化 → 写入文件
  FILE_LIST: 'file:list', // 列出目录下所有支持格式的文件
  FILE_CREATE: 'file:create', // 创建新文件（可选格式）
  FILE_DELETE: 'file:delete', // 删除文件
  FILE_WATCH: 'file:watch', // 开始监听目录变更
  FILE_UNWATCH: 'file:unwatch', // 停止监听
  FILE_CHANGED: 'file:changed', // 主进程 → 渲染进程：文件变更通知

  // ─── 格式信息 ───
  FORMAT_LIST: 'format:list', // 获取所有可写格式（新建文件时选择用）

  // ─── 系统对话框 ───
  DIALOG_OPEN_DIR: 'dialog:openDir', // 打开目录选择对话框

  // ─── Shell ───
  SHELL_OPEN_URL: 'shell:openUrl', // 打开外部 URL（jetbrains://）
  SHELL_OPEN_IN_VSCODE: 'shell:openInVSCode', // 用 VSCode 打开文件（调用 code 命令）

  // ─── 导出 ───
  EXPORT_MARKDOWN: 'export:markdown', // 导出 Markdown 文件

  // ─── 应用偏好 ───
  STORE_GET: 'store:get', // 读取偏好设置
  STORE_SET: 'store:set' // 保存偏好设置
} as const;
