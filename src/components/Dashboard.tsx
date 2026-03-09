import Sidebar from './Sidebar'
import DashboardContent from './DashboardContent'
import PipelineContent from './PipelineContent'
import './Dashboard.css'

interface DashboardProps {
  currentPage: string
  setCurrentPage: (page: string) => void
}

const Dashboard = ({ currentPage, setCurrentPage }: DashboardProps) => {
  return (
    <div className="dashboard-container">
      <Sidebar currentPage={currentPage} setCurrentPage={setCurrentPage} />
      {currentPage === 'analytics' && <DashboardContent />}
      {currentPage === 'pipeline' && <PipelineContent />}
    </div>
  )
}

export default Dashboard
