import { useState, useEffect } from 'react'
import AddLeadModal from './AddLeadModal'
import './LeadsContent.css'

interface Lead {
  id: string
  name: string
  phone: string
  email: string
  source: string
  leadManager: string
  assignedTherapist: string
  status: string
  stage: string
  remarks: string
  createdDate: string
}

const STAGES = [
  { id: 'all', label: 'All Leads' },
  { id: 'lead-inquire', label: 'Lead / Inquire' },
  { id: 'contacted', label: 'Contacted' },
  { id: 'followup-1', label: 'Follow-up 1' },
  { id: 'followup-2', label: 'Follow-up 2' },
  { id: 'followup-3', label: 'Follow-up 3' },
  { id: 'pretherapy-call', label: 'Pre-therapy Call' },
  { id: 'booked-first-session', label: 'Booked First Session' },
  { id: 'dropouts', label: 'Drop Outs' },
  { id: 'leaks', label: 'Leaks' },
]

const STAGE_LABEL: Record<string, string> = Object.fromEntries(
  STAGES.filter(s => s.id !== 'all').map(s => [s.id, s.label])
)

interface LeadsContentProps {
  setCurrentPage?: (page: string) => void
}

const LeadsContent = ({ setCurrentPage }: LeadsContentProps) => {
  const [leads, setLeads] = useState<Lead[]>([])
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [activeTab, setActiveTab] = useState('all')

  const fetchLeads = async () => {
    try {
      const response = await fetch('/api/leads')
      if (response.ok) {
        const data = await response.json()
        const mappedLeads = data.map((d: any) => ({
          id: d.id,
          name: d.name,
          phone: d.phone,
          email: d.email || '',
          source: d.source,
          leadManager: d.sales_agent_name || d.sales_agent_id || 'Unassigned',
          assignedTherapist: d.therapist_name || d.therapist_id || 'Unassigned',
          status: d.status,
          stage: d.pipeline_stage || 'lead-inquire',
          remarks: d.general_remarks || '',
          createdDate: d.created_at
        }))
        setLeads(mappedLeads)
      }
    } catch (error) {
      console.error('Failed to fetch leads', error)
    }
  }

  useEffect(() => {
    fetchLeads()
  }, [])

  const filteredLeads = activeTab === 'all'
    ? leads
    : leads.filter(l => l.stage === activeTab)

  const calculateAging = (createdDate: string): string => {
    const created = new Date(createdDate)
    const today = new Date()
    const diffDays = Math.floor(Math.abs(today.getTime() - created.getTime()) / (1000 * 60 * 60 * 24))
    if (diffDays === 0) return 'Today'
    if (diffDays === 1) return '1 day'
    return `${diffDays} days`
  }

  const getStatusClass = (status: string) => {
    const statusMap: Record<string, string> = {
      'New': 'status-new',
      'Contacted': 'status-contacted',
      'Pre-Therapy Call': 'status-pretherapy',
      'Booked': 'status-booked',
      'Converted': 'status-converted',
      'Lost': 'status-lost'
    }
    return statusMap[status] || 'status-default'
  }

  const countForTab = (tabId: string) =>
    tabId === 'all' ? leads.length : leads.filter(l => l.stage === tabId).length

  return (
    <div className="leads-content">
      <header className="leads-header">
        <div>
          <h1>Leads</h1>
          <p className="leads-subtitle">Manage your inquiries and leads</p>
        </div>
        <button className="add-lead-btn" onClick={() => setIsModalOpen(true)}>
          <svg className="btn-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <line x1="12" y1="5" x2="12" y2="19" />
            <line x1="5" y1="12" x2="19" y2="12" />
          </svg>
          Add Lead
        </button>
      </header>

      {/* Stage Tabs */}
      <div className="stage-tabs">
        {STAGES.map(tab => (
          <button
            key={tab.id}
            className={`stage-tab ${activeTab === tab.id ? 'active' : ''}`}
            onClick={() => setActiveTab(tab.id)}
          >
            {tab.label}
            <span className="tab-count">{countForTab(tab.id)}</span>
          </button>
        ))}
      </div>

      <div className="leads-table-container">
        <table className="leads-table">
          <thead>
            <tr>
              <th>Lead Name</th>
              <th>Contact Info</th>
              <th>Source</th>
              <th>Lead Manager</th>
              <th>Stage</th>
              <th>Status</th>
              <th>Aging</th>
            </tr>
          </thead>
          <tbody>
            {filteredLeads.length === 0 ? (
              <tr>
                <td colSpan={7} style={{ textAlign: 'center', padding: '2rem', color: '#9ca3af' }}>
                  No leads in this stage
                </td>
              </tr>
            ) : (
              filteredLeads.map((lead) => (
                <tr
                  key={lead.id}
                  onClick={() => setCurrentPage && setCurrentPage(`lead-profile:${lead.id}`)}
                  style={{ cursor: 'pointer' }}
                  className="lead-table-row"
                >
                  <td className="lead-name">{lead.name}</td>
                  <td className="contact-info">
                    <div className="contact-phone">{lead.phone}</div>
                    <div className="contact-email">{lead.email}</div>
                  </td>
                  <td>{lead.source}</td>
                  <td>{lead.leadManager}</td>
                  <td>
                    <span className="stage-pill">
                      {STAGE_LABEL[lead.stage] || lead.stage}
                    </span>
                  </td>
                  <td>
                    <span className={`status-badge ${getStatusClass(lead.status)}`}>
                      {lead.status}
                    </span>
                  </td>
                  <td className="aging">{calculateAging(lead.createdDate)}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <AddLeadModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onAdd={fetchLeads}
      />
    </div>
  )
}

export default LeadsContent
