// src/shared/types.ts — 主进程和渲染进程共用的核心类型定义

/** 标签类型 — 决定节点背景色 */
export type NodeTag = 'default' | 'entry' | 'cache' | 'db' | 'rpc' | 'mq';

/** 突出标记 — 决定节点边框色 */
export type NodeMark = 'none' | 'important' | 'warning' | 'danger';

/** 调用节点 */
export interface CallNode {
  id: string;
  fullMethod: string; // e.g. "com.example.service.UserService#findById"
  note?: string; // 一句话批注
  tag?: NodeTag; // 默认 'default'
  mark?: NodeMark; // 默认 'none'
  children: CallNode[];
}

/** 一条调用链追踪记录 */
export interface CallTrace {
  name: string; // 文档名称 e.g. "用户信息查询"
  createdAt: string; // ISO 日期 e.g. "2026-03-24"
  updatedAt: string; // ISO 日期
  projectName: string; // IntelliJ 项目名
  collapsed: string[]; // 被折叠节点的 id 数组
  children: CallNode[]; // 根节点列表（通常只有一个入口）
}

/** 内部统一模型：一个文件 = CallTrace[] */
export type CallTreeFile = CallTrace[];
