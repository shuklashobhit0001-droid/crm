import { useState } from 'react'
import './LeadsContent.css'

interface Lead {
  id: number
  name: string
  phone: string
  email: string
  source: string
  leadManager: string
  assignedTherapist: string
  status: string
  remarks: string
  createdDate: string
}

const LeadsContent = () => {
  const [leads] = useState<Lead[]>([
    {
      id: 1,
      name: 'Rahul Sharma',
      phone: '+91 98765 43210',
      email: 'rahul.sharma@email.com',
      source: 'WhatsApp',
      leadManager: 'Pooja Jain',
      assignedTherapist: 'Dr. Priya Singh',
      status: 'Contacted',
      remarks: 'Interested in anxiety counseling',
      createdDate: '2026-03-08'
    },
    {
      id: 2,
      name: 'Anita Desai',
      phone: '+91 87654 32109',
      email: 'anita.d@email.com',
      source: 'Instagram',
      leadManager: 'Pooja Jain',
      assignedTherapist: 'Dr. Amit Kumar',
      status: 'Pre-Therapy Call',
      remarks: 'Follow up scheduled',
      createdDate: '2026-03-07'
    },
    {
      id: 3,
      name: 'Vikram Patel',
      phone: '+91 76543 21098',
      email: 'vikram.patel@email.com',
      source: 'Website',
      leadManager: 'Pooja Jain',
      assignedTherapist: 'Not Assigned',
      status: 'New',
      remarks: 'Inquiry about couple therapy',
      createdDate: '2026-03-10'
    }
  ])

  const calculateAging = (createdDate: string): string => {
    const created = new Date(createdDate)
    const today = new Date('2026-03-10') // Using current date from context
    const diffTime = Math.abs(today.getTime() - created.getTime())
    const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24))
    
    if (diffDays === 0) return 'Today'
    if (diffDays === 1) return '1 day'
    return `${diffDays} days`
  }

  const getStatusClass = (status: string) => {
    const statusMap: { [key: string]: string } = {
      'New': 'status-new',
      'Contacted': 'status-contacted',
      'Pre-Therapy Call': 'status-pretherapy',
      'Booked': 'status-booked',
      'Converted': 'status-converted',
      'Lost': 'status-lost'
    }
    return statusMap[status] || 'status-default'
  }

  return (
    <div className="leads-content">
      <header className="leads-header">
        <div>
          <h1>Leads</h1>
          <p className="leads-subtitle">Manage your inquiries and leads</p>
        </div>
        <button className="add-lead-btn">
          <svg className="btn-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <line x1="12" y1="5" x2="12" y2="19" />
            <line x1="5" y1="12" x2="19" y2="12" />
          </svg>
          Add Lead
        </button>
      </header>

      <div className="leads-table-container">
        <table className="leads-table">
          <thead>
            <tr>
              <th>Lead Name</th>
              <th>Contact Info</th>
              <th>Source</th>
              <th>Lead Manager</th>
              <th>Assigned Therapist</th>
              <th>Status</th>
              <th>Aging</th>
            </tr>
          </thead>
          <tbody>
            {leads.map((lead) => (
              <tr key={lead.id}>
                <td className="lead-name">{lead.name}</td>
                <td className="contact-info">
                  <div className="contact-phone">{lead.phone}</div>
                  <div className="contact-email">{lead.email}</div>
                </td>
                <td>{lead.source}</td>
                <td>{lead.leadManager}</td>
                <td>{lead.assignedTherapist}</td>
                <td>
                  <span className={`status-badge ${getStatusClass(lead.status)}`}>
                    {lead.status}
                  </span>
                </td>
                <td className="aging">{calculateAging(lead.createdDate)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}

export default LeadsContent
