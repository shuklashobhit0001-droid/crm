import Sidebar from './Sidebar'
import DashboardContent from './DashboardContent'
import PipelineContent from './PipelineContent'
import LeadsContent from './LeadsContent'
import LeadProfile from './LeadProfile'
import './Dashboard.css'

interface DashboardProps {
  currentPage: string
  setCurrentPage: (page: string) => void
  currentUser: any
}

const Dashboard = ({ currentPage, setCurrentPage, currentUser }: DashboardProps) => {
  return (
    <div className="dashboard-container">
      <Sidebar currentPage={currentPage} setCurrentPage={setCurrentPage} currentUser={currentUser} />
      {currentPage === 'analytics' && <DashboardContent />}
      {currentPage === 'pipeline' && <PipelineContent currentUser={currentUser} setCurrentPage={setCurrentPage} />}
      {currentPage === 'leads' && <LeadsContent setCurrentPage={setCurrentPage} />}
      {currentPage.startsWith('lead-profile:') && (
        <LeadProfile
          leadId={currentPage.split(':')[1]}
          onBack={() => setCurrentPage('leads')}
        />
      )}
    </div>
  )
}

export default Dashboard
