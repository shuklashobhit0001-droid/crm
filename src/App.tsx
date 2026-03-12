import { useState } from 'react'
import Dashboard from './components/Dashboard'
import MobileWarning from './components/MobileWarning'

function App() {
  const [isDesktop, setIsDesktop] = useState(window.innerWidth >= 1024)
  const [currentPage, setCurrentPage] = useState('analytics')

  useState(() => {
    const handleResize = () => {
      setIsDesktop(window.innerWidth >= 1024)
    }

    window.addEventListener('resize', handleResize)
    return () => window.removeEventListener('resize', handleResize)
  })

  if (!isDesktop) {
    return <MobileWarning />
  }

  return <Dashboard currentPage={currentPage} setCurrentPage={setCurrentPage} currentUser={null} />
}

export default App
