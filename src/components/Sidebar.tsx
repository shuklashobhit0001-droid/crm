import './Sidebar.css'

interface SidebarProps {
  currentPage: string
  setCurrentPage: (page: string) => void
  currentUser?: any
}

const Sidebar = ({ currentPage, setCurrentPage }: SidebarProps) => {
  return (
    <div className="sidebar">
      <div className="sidebar-header">
        <img src="/logo1.webp" alt="Safe Stories" className="logo" />
      </div>

      <nav className="sidebar-nav">
        <div
          className={`nav-item ${currentPage === 'analytics' ? 'active' : ''}`}
          onClick={() => setCurrentPage('analytics')}
        >
          <svg className="nav-icon" viewBox="0 0 24 24">
            <line x1="12" y1="20" x2="12" y2="10" />
            <line x1="18" y1="20" x2="18" y2="4" />
            <line x1="6" y1="20" x2="6" y2="16" />
          </svg>
          <span>Analytics</span>
        </div>
        <div
          className={`nav-item ${currentPage === 'pipeline' ? 'active' : ''}`}
          onClick={() => setCurrentPage('pipeline')}
        >
          <svg className="nav-icon" viewBox="0 0 24 24">
            <line x1="12" y1="2" x2="12" y2="6" />
            <line x1="12" y1="18" x2="12" y2="22" />
            <line x1="4.93" y1="4.93" x2="7.76" y2="7.76" />
            <line x1="16.24" y1="16.24" x2="19.07" y2="19.07" />
            <line x1="2" y1="12" x2="6" y2="12" />
            <line x1="18" y1="12" x2="22" y2="12" />
            <line x1="4.93" y1="19.07" x2="7.76" y2="16.24" />
            <line x1="16.24" y1="7.76" x2="19.07" y2="4.93" />
          </svg>
          <span>Pipeline</span>
        </div>
        <div
          className={`nav-item ${currentPage === 'leads' ? 'active' : ''}`}
          onClick={() => setCurrentPage('leads')}
        >
          <svg className="nav-icon" viewBox="0 0 24 24">
            <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
            <circle cx="9" cy="7" r="4" />
            <line x1="19" y1="8" x2="19" y2="14" />
            <line x1="22" y1="11" x2="16" y2="11" />
          </svg>
          <span>Leads</span>
        </div>
        <div className="nav-item">
          <svg className="nav-icon" viewBox="0 0 24 24">
            <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
            <line x1="16" y1="2" x2="16" y2="6" />
            <line x1="8" y1="2" x2="8" y2="6" />
            <line x1="3" y1="10" x2="21" y2="10" />
          </svg>
          <span>Calendar</span>
        </div>
        <div className="nav-item">
          <svg className="nav-icon" viewBox="0 0 24 24">
            <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
            <circle cx="12" cy="7" r="4" />
            <path d="M16 3.13a4 4 0 0 1 0 7.75" />
            <path d="M8 3.13a4 4 0 0 0 0 7.75" />
          </svg>
          <span>Pre-therapy Bookings</span>
        </div>
        <div className="nav-item">
          <svg className="nav-icon" viewBox="0 0 24 24">
            <rect x="1" y="4" width="22" height="16" rx="2" ry="2" />
            <line x1="1" y1="10" x2="23" y2="10" />
          </svg>
          <span>Payments</span>
        </div>
      </nav>

      <div className="sidebar-footer">
        <div className="user-profile">
          <div className="user-avatar">PJ</div>
          <div className="user-info">
            <div className="user-name">Pooja Jain</div>
            <div className="user-role">
              <span className="role-badge">Admin</span>
            </div>
          </div>
          <button className="logout-btn" title="Logout">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4" />
              <polyline points="10 17 15 12 10 7" />
              <line x1="15" y1="12" x2="3" y2="12" />
            </svg>
          </button>
        </div>
      </div>
    </div>
  )
}

export default Sidebar
