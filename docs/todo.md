# CallChainReader 开发 TODO

## Phase 1 — MVP（P0 功能）

### 1. 项目初始化与骨架搭建

- [x] 1.1 使用 `npm create @quick-start/electron` 初始化 electron-vite 项目（选择 React + TypeScript 模板）
- [x] 1.2 清理模板默认代码，保留最小骨架
- [x] 1.3 安装核心依赖：antd, zustand, immer, react-router-dom, @ant-design/icons
- [x] 1.4 安装主进程依赖：electron-log, electron-store, chokidar
- [x] 1.5 安装 CSS 依赖：tailwindcss, postcss, autoprefixer
- [x] 1.6 配置 `tailwind.config.js`，指定 content 路径
- [x] 1.7 配置 `postcss.config.js`
- [x] 1.8 在 `src/renderer/src/assets/main.css` 中添加 Tailwind 指令（@tailwind base/components/utilities）
- [x] 1.9 配置 `electron.vite.config.ts`（含 PostCSS/Tailwind、路径别名 `@`、externalizeDepsPlugin）
- [x] 1.10 配置 `electron-builder.yml` 打包配置
- [x] 1.11 配置 `tsconfig.json` / `tsconfig.node.json` / `tsconfig.web.json`（含 shared 目录）
- [x] 1.12 验证 `npm run dev` 能正常启动 Electron 窗口

### 2. 共享层（shared）

- [x] 2.1 创建 `src/shared/types.ts`，定义 NodeTag、NodeMark、CallNode、CallTrace、CallTreeFile 类型
- [x] 2.2 创建 `src/shared/constants.ts`，定义 SUPPORTED_EXTENSIONS 和 IPC_CHANNELS 常量

### 3. 主进程 — Parser 层

- [x] 3.1 创建 `src/main/parsers/ICallTreeParser.ts`，定义 Parser 接口（extension, displayName, writable, parse, serialize）
- [x] 3.2 创建 `src/main/parsers/JsonParser.ts`，实现 .ctree.json 格式的解析和序列化
- [x] 3.3 创建 `src/main/parsers/MarkdownParser.ts`（预留骨架，parse/serialize 抛出"未实现"错误）
- [x] 3.4 创建 `src/main/parsers/ParserRegistry.ts`，实现 Parser 注册表（register, getParser, isSupported, getSupportedExtensions, getWritableExtensions）
- [x] 3.5 在 ParserRegistry 中注册 JsonParser（MarkdownParser 暂不注册）

### 4. 主进程 — 工具与日志

- [x] 4.1 创建 `src/main/utils/logger.ts`，封装 electron-log

### 5. 主进程 — 服务层

- [x] 5.1 创建 `src/main/services/FileService.ts`，实现 listFiles（扫描 .callchain/ 目录）
- [x] 5.2 在 FileService 中实现 loadFile（读取文件 → ParserRegistry 获取 Parser → parse）
- [x] 5.3 在 FileService 中实现 saveFile（ParserRegistry 获取 Parser → serialize → 原子写入）
- [x] 5.4 在 FileService 中实现 createFile（创建 .callchain/ 目录 → 选择格式 → 写入初始数据）
- [x] 5.5 在 FileService 中实现 deleteFile
- [x] 5.6 创建 `src/main/services/WatcherService.ts`，实现 watch/unwatch（chokidar 监听 .callchain/ 目录，过滤支持的格式）
- [x] 5.7 创建 `src/main/services/ExportService.ts`，实现 Markdown 文件导出（接收内容字符串 → 写入文件）
- [x] 5.8 创建 `src/main/services/PreferenceService.ts`，定义 electron-store 偏好设置（recentDirectories, lastOpenedDir, windowBounds, lastActiveView）

### 6. 主进程 — IPC 处理器

- [x] 6.1 创建 `src/main/ipc/file.ipc.ts`，注册 FILE_LOAD / FILE_SAVE / FILE_LIST / FILE_CREATE / FILE_DELETE / FORMAT_LIST 的 IPC handler，含 wrapHandler 错误处理
- [x] 6.2 创建 `src/main/ipc/dialog.ipc.ts`，注册 DIALOG_OPEN_DIR 的 IPC handler
- [x] 6.3 创建 `src/main/ipc/shell.ipc.ts`，注册 SHELL_OPEN_URL（shell.openExternal）和 SHELL_OPEN_IN_VSCODE（execFile code）的 IPC handler
- [x] 6.4 创建 `src/main/ipc/index.ts`，统一导出所有 IPC 注册函数

### 7. 主进程 — 入口

- [x] 7.1 编写 `src/main/index.ts` 主进程入口：初始化 electron-log → 注册 IPC → 创建 BrowserWindow（含 preload 路径、窗口尺寸持久化）→ 加载页面
- [x] 7.2 配置 app.whenReady / activate / window-all-closed 生命周期事件

### 8. 预加载脚本

- [x] 8.1 编写 `src/preload/index.ts`，通过 contextBridge 暴露 electronAPI（loadFile, saveFile, listFiles, createFile, deleteFile, getWritableFormats, watchDirectory, unwatchDirectory, onFileChanged, openDirectory, openExternal, openInVSCode, exportMarkdown, getStore, setStore）
- [x] 8.2 创建 `src/preload/index.d.ts`，导出 ElectronAPI 类型声明

### 9. 渲染进程 — 类型与工具函数

- [x] 9.1 创建 `src/renderer/src/types/electron.d.ts`，声明 window.electronAPI 类型
- [x] 9.2 创建 `src/renderer/src/utils/methodParser.ts`，实现 parseFullMethod（fullMethod → ParsedMethod）
- [x] 9.3 在 methodParser.ts 中实现 parseReference（处理 IntelliJ Copy Reference 格式）
- [x] 9.4 在 methodParser.ts 中实现 isValidReference（校验 Java 引用格式）
- [x] 9.5 创建 `src/renderer/src/utils/treeUtils.ts`，实现 findNode（递归查找节点）
- [x] 9.6 在 treeUtils.ts 中实现 findParent（查找父节点及索引）
- [x] 9.7 在 treeUtils.ts 中实现 removeNodeFromTree（递归删除节点）
- [x] 9.8 在 treeUtils.ts 中实现 moveNodeInTree（同级上下移动）
- [x] 9.9 在 treeUtils.ts 中实现 collectNodeIds（收集节点及子孙 ID 集合）
- [x] 9.10 在 treeUtils.ts 中实现 getNodePath（获取从根到目标节点的路径，面包屑用）
- [x] 9.11 创建 `src/renderer/src/utils/idGenerator.ts`，实现 generateNodeId
- [x] 9.12 创建 `src/renderer/src/utils/jetbrainsUrl.ts`，实现 buildJetBrainsUrl（拼接 jetbrains:// 协议链接）
- [x] 9.13 创建 `src/renderer/src/utils/markdownExporter.ts`，实现 traceToMarkdown 和 fileToMarkdown

### 10. 渲染进程 — 样式与主题

- [x] 10.1 创建 `src/renderer/src/assets/themes/tag-colors.ts`，定义 TAG_BG_COLORS（Tailwind 类名映射）
- [x] 10.2 在 tag-colors.ts 中定义 TAG_CANVAS_COLORS（Canvas 颜色值，火焰视图用）
- [x] 10.3 在 tag-colors.ts 中定义 MARK_BORDER_COLORS（Tailwind 边框类名映射）
- [x] 10.4 在 tag-colors.ts 中定义 MARK_CANVAS_BORDERS（Canvas 边框值）

### 11. 渲染进程 — 状态管理（Zustand Stores）

- [x] 11.1 创建 `src/renderer/src/stores/useProjectStore.ts`，定义状态（currentDir, fileList, selectedFile）和动作（openDirectory, selectFile, refreshFileList）
- [x] 11.2 创建 `src/renderer/src/stores/useTreeStore.ts`，定义状态（traces, activeTraceIndex, dirty）和文件级操作（loadFile, markSaved）
- [x] 11.3 在 useTreeStore 中实现 Trace 级操作（addTrace, removeTrace, setActiveTrace）
- [x] 11.4 在 useTreeStore 中实现节点操作（addNode, removeNode, updateNode, moveNode）—— 使用 Immer 中间件
- [x] 11.5 在 useTreeStore 中实现折叠控制（toggleCollapse, isCollapsed）
- [x] 11.6 创建 `src/renderer/src/stores/useUIStore.ts`，定义状态（activeView, selectedNodeId, breadcrumbPath）和动作（switchView, selectNode）

### 12. 渲染进程 — 自定义 Hooks

- [x] 12.1 创建 `src/renderer/src/hooks/useAutoSave.ts`，监听 dirty 变化即时保存（含防并发写盘、卸载时保存）
- [x] 12.2 创建 `src/renderer/src/hooks/useKeyboardShortcuts.ts`（预留骨架，后续绑定快捷键）

### 13. 渲染进程 — React 入口与路由

- [x] 13.1 编写 `src/renderer/src/main.tsx`，React 入口（createRoot + render App）
- [x] 13.2 编写 `src/renderer/src/App.tsx`，HashRouter 路由配置（单路由指向 MainLayout）
- [x] 13.3 编写 `src/renderer/index.html`，HTML 入口模板

### 14. 渲染进程 — 布局组件

- [x] 14.1 创建 `src/renderer/src/layouts/MainLayout.tsx`，三区域布局（左侧栏 Sider + 工具栏 + 主内容区 Content + 底部面包屑 Footer），调用 useAutoSave

### 15. 渲染进程 — 左侧栏组件

- [x] 15.1 创建 `src/renderer/src/components/sidebar/Sidebar.tsx`，左侧栏容器（"打开目录"按钮 + FileList）
- [x] 15.2 创建 `src/renderer/src/components/sidebar/FileList.tsx`，文件列表组件（展示 .ctree.* 文件，点击选中加载）
- [x] 15.3 创建 `src/renderer/src/components/sidebar/SearchBar.tsx`（预留骨架，快速搜索）

### 16. 渲染进程 — 工具栏组件

- [x] 16.1 创建 `src/renderer/src/components/toolbar/ViewSwitcher.tsx`，视图切换标签页（树状/火焰）
- [x] 16.2 创建 `src/renderer/src/components/toolbar/OpenInVSCodeButton.tsx`，用 VSCode 打开当前文件按钮
- [x] 16.3 创建 `src/renderer/src/components/toolbar/ExportButton.tsx`，导出 Markdown 按钮

### 17. 渲染进程 — 面包屑组件

- [x] 17.1 创建 `src/renderer/src/components/breadcrumb/Breadcrumb.tsx`，显示当前选中节点的路径

### 18. 渲染进程 — 节点交互组件

- [x] 18.1 创建 `src/renderer/src/components/node/NodeContextMenu.tsx`，右键菜单（添加子调用、编辑、设置标签/标记、上移/下移、删除）
- [x] 18.2 创建 `src/renderer/src/components/node/AddNodeModal.tsx`，添加子调用弹窗（方法引用输入 + 批注 + 标签选择）
- [x] 18.3 创建 `src/renderer/src/components/node/NodeEditModal.tsx`，编辑节点弹窗（修改 fullMethod、note）
- [x] 18.4 创建 `src/renderer/src/components/node/TagSelect.tsx`，标签/标记选择器（含 TagSelectModal 和 MarkSelectModal）

### 19. 渲染进程 — 通用组件

- [x] 19.1 创建 `src/renderer/src/components/common/EmptyState.tsx`，空状态占位组件

### 20. 渲染进程 — 树状视图（P0 核心）

- [x] 20.1 创建 `src/renderer/src/views/TreeView/TreeView.tsx`，树状视图容器（从 store 获取 activeTrace，递归渲染 TreeNode）
- [x] 20.2 创建 `src/renderer/src/views/TreeView/TreeNode.tsx`，单个树节点行（缩进渲染、折叠箭头、方法短名、批注、tag 背景色、mark 边框色、选中高亮）
- [x] 20.3 创建 `src/renderer/src/views/TreeView/TreeView.module.css`，树节点样式
- [x] 20.4 在 TreeNode 中实现单击选中节点（更新 UIStore.selectedNodeId）
- [x] 20.5 在 TreeNode 中实现双击跳转 IntelliJ（调用 buildJetBrainsUrl → window.electronAPI.openExternal）
- [x] 20.6 在 TreeNode 中集成 NodeContextMenu 右键菜单
- [x] 20.7 在 TreeNode 中集成折叠/展开功能（读取 isCollapsed，点击箭头 toggleCollapse）

### 21. 端到端链路验证

- [x] 21.1 创建一个测试用的 .ctree.json 示例文件
- [x] 21.2 验证完整链路：打开目录 → 列出文件 → 点击文件加载 → 树状视图渲染 → 右键增删改节点 → 自动保存 → 重新加载验证
- [x] 21.3 验证 IntelliJ 跳转功能（双击节点 → 打开 jetbrains:// 链接）
- [x] 21.4 验证面包屑导航正确显示

---

## Phase 2 — 增强（P1 功能）

### 22. 火焰视图

- [x] 22.1 创建 `src/renderer/src/views/FlameView/useFlameLayout.ts`，实现 calcWidth（递归计算节点宽度 + 缓存）和 layoutNode（生成 FlameRect 布局）
- [x] 22.2 创建 `src/renderer/src/views/FlameView/FlameCanvas.tsx`，Canvas 渲染层（drawRect 绘制矩形：背景/边框/文字/批注）
- [x] 22.3 在 FlameCanvas 中实现文字截断（truncateText）
- [x] 22.4 在 FlameCanvas 中实现 hover 高亮效果
- [x] 22.5 在 FlameCanvas 中实现单击选中 + 双击跳转 IntelliJ
- [x] 22.6 在 FlameCanvas 中实现 Canvas 平移/缩放交互
- [x] 22.7 创建 `src/renderer/src/views/FlameView/FlameView.tsx`，火焰视图容器（管理 Canvas 尺寸、调用 useFlameLayout）

### 23. Markdown 导出功能

- [x] 23.1 在 ExportButton 中调用 fileToMarkdown 生成 Markdown 内容
- [x] 23.2 通过 electronAPI.exportMarkdown 保存到文件
- [x] 23.3 在主进程 file.ipc.ts 中注册 EXPORT_MARKDOWN IPC handler，调用 ExportService 实现保存对话框 + 写入文件

### 24. MarkdownParser 完整实现

- [ ] 24.1 实现 MarkdownParser.parse()：解析 # 标题 → trace.name
- [ ] 24.2 实现 MarkdownParser.parse()：解析 > 元数据行 → projectName, createdAt, updatedAt
- [ ] 24.3 实现 MarkdownParser.parse()：解析缩进列表 → 递归构建 CallNode 树
- [ ] 24.4 实现 MarkdownParser.parse()：解析 [tag]、emoji mark、{#id}、{collapsed} 元数据
- [ ] 24.5 实现 MarkdownParser.serialize()：将 CallTreeFile 序列化为 Markdown 文本
- [ ] 24.6 在 ParserRegistry 中注册 MarkdownParser
- [ ] 24.7 编写 MarkdownParser 单元测试（parse + serialize 双向验证）

### 25. 搜索功能

- [ ] 25.1 在 SearchBar 中实现跨文件方法名搜索 UI
- [ ] 25.2 实现搜索逻辑：遍历 fileList → 加载 → 递归搜索 fullMethod 匹配
- [ ] 25.3 展示搜索结果列表，点击跳转到对应文件和节点

### 26. 拖拽排序

- [x] 26.1 安装 @dnd-kit/core、@dnd-kit/sortable、@dnd-kit/utilities，创建 SortableTreeNode 包装组件（使用 useSortable hook）
- [x] 26.2 在 TreeView 中集成 DndContext + SortableContext，TreeNode 中为每级子节点添加 SortableContext，实现同级节点拖拽排序交互（含拖拽手柄 ⠿ 和视觉反馈）
- [x] 26.3 在 treeUtils 中添加 reorderNodeInTree，在 useTreeStore 中添加 reorderNode，拖拽完成后更新 store 并触发自动保存

---

## Phase 3 — 进阶（P2 功能）

### 27. WebSocket 双向通信（IntelliJ 插件联动）

- [ ] 27.1 在主进程创建 WebSocket Server（ws 库，端口 9527）
- [ ] 27.2 实现 "addNode" 消息处理：接收插件发来的节点 → 通过 IPC 发给渲染进程 → store.addNode
- [ ] 27.3 实现 "navigate" 消息处理：渲染进程发起 → 通过 WebSocket 发给插件 → 插件跳转

### 28. 调用链对比

- [ ] 28.1 实现 Diff 视图：两个 CallTrace 的差异对比展示

### 29. 导出图片

- [ ] 29.1 实现 Canvas → PNG 导出
- [ ] 29.2 实现 Canvas → SVG 导出

### 30. 多项目管理

- [ ] 30.1 实现多目录切换功能
- [ ] 30.2 保存和展示最近打开的项目列表
