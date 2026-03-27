import { HashRouter, Routes, Route } from 'react-router-dom'
import { MainLayout } from './layouts/MainLayout'

function App(): React.JSX.Element {
  return (
    <HashRouter>
      <Routes>
        <Route path="/" element={<MainLayout />} />
      </Routes>
    </HashRouter>
  )
}

export default App
