import { useState } from 'react'
import Dashboard from './components/Dashboard'
import MobileWarning from './components/MobileWarning'
import Login from './components/Login'

function App() {
  const [isDesktop, setIsDesktop] = useState(window.innerWidth >= 1024)
  const [currentPage, setCurrentPage] = useState('analytics')
  const [currentUser, setCurrentUser] = useState<any>(null)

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

  if (!currentUser) {
    return <Login onLogin={(user) => {
      setCurrentUser(user)
    }} />
  }

  return <Dashboard currentPage={currentPage} setCurrentPage={setCurrentPage} currentUser={currentUser} />
}

export default App
