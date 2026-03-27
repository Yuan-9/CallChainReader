/**
 * 主布局组件
 *
 * 三区域布局：
 * - 左侧栏 Sider：目录选择、文件列表
 * - 主区域：工具栏 + 内容视图（TreeView / FlameView）
 * - 底部 Footer：面包屑导航
 *
 * 在此组件中调用 useAutoSave hook，确保自动保存功能全局生效。
 */

import React from 'react'
import { Layout } from 'antd'
import { Sidebar } from '../components/sidebar/Sidebar'
import { ViewSwitcher } from '../components/toolbar/ViewSwitcher'
import { OpenInVSCodeButton } from '../components/toolbar/OpenInVSCodeButton'
import { ExportButton } from '../components/toolbar/ExportButton'
import { Breadcrumb } from '../components/breadcrumb/Breadcrumb'
import { TreeView } from '../views/TreeView/TreeView'
import { FlameView } from '../views/FlameView/FlameView'
import { useUIStore } from '../stores/useUIStore'
import { useAutoSave } from '../hooks/useAutoSave'

const { Sider, Content, Footer } = Layout

const VIEW_COMPONENTS: Record<string, React.FC> = {
  tree: TreeView,
  flame: FlameView
}

export const MainLayout: React.FC = () => {
  useAutoSave() // 启用自动保存

  const { activeView } = useUIStore()
  const ActiveViewComponent = VIEW_COMPONENTS[activeView]

  return (
    <Layout className="h-screen">
      {/* 左侧栏 */}
      <Sider width={260} theme="light" className="border-r border-gray-200 overflow-y-auto">
        <Sidebar />
      </Sider>

      <Layout>
        {/* 工具栏 */}
        <div className="flex items-center justify-between px-4 py-2 border-b border-gray-200 bg-white">
          <ViewSwitcher />
          <div className="flex items-center gap-2">
            <OpenInVSCodeButton />
            <ExportButton />
          </div>
        </div>

        {/* 主内容区 */}
        <Content className="overflow-auto bg-white p-4">
          <ActiveViewComponent />
        </Content>

        {/* 面包屑 */}
        <Footer className="px-4 py-2 bg-gray-50 border-t border-gray-200 !p-2">
          <Breadcrumb />
        </Footer>
      </Layout>
    </Layout>
  )
}
