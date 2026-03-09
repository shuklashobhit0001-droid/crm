import { useState } from 'react'
import './PipelineContent.css'

interface Lead {
  id: string
  name: string
  email: string
  phone: string
  source: string
  assignedToSales: string
  assignedTherapist?: string
  date: string
}

interface Stage {
  id: string
  title: string
  leads: Lead[]
}

const PipelineContent = () => {
  const currentUser = 'Pooja Jain' // This would come from auth context in real app
  const salesUsers = ['Pooja Jain', 'Rahul Kumar', 'Priya Singh', 'Amit Patel']
  const therapists = ['Dr. Ishika Mahajan', 'Dr. Anjali Pillai', 'Dr. Vikram Reddy', 'Dr. Sneha Sharma']

  const [stages, setStages] = useState<Stage[]>([
    {
      id: 'lead-inquire',
      title: 'Lead/Inquire',
      leads: [
        { id: '1', name: 'Rahul Sharma', email: 'rahul@example.com', phone: '+91 98765 43210', source: 'WhatsApp', assignedToSales: 'Pooja Jain', date: '2026-03-09' },
        { id: '2', name: 'Priya Patel', email: 'priya@example.com', phone: '+91 98765 43211', source: 'Instagram', assignedToSales: 'Rahul Kumar', date: '2026-03-08' },
      ]
    },
    {
      id: 'contacted',
      title: 'Contacted',
      leads: [
        { id: '3', name: 'Amit Kumar', email: 'amit@example.com', phone: '+91 98765 43212', source: 'Website', assignedToSales: 'Pooja Jain', date: '2026-03-07' },
      ]
    },
    {
      id: 'followup-1',
      title: 'Follow-up 1',
      leads: [
        { id: '4', name: 'Sneha Reddy', email: 'sneha@example.com', phone: '+91 98765 43213', source: 'Direct', assignedToSales: 'Priya Singh', date: '2026-03-06' },
      ]
    },
    {
      id: 'followup-2',
      title: 'Follow-up 2',
      leads: []
    },
    {
      id: 'followup-3',
      title: 'Follow-up 3',
      leads: []
    },
    {
      id: 'pretherapy-call',
      title: 'Pre-therapy Call',
      leads: [
        { id: '5', name: 'Vikram Singh', email: 'vikram@example.com', phone: '+91 98765 43214', source: 'Chatbot', assignedToSales: 'Amit Patel', date: '2026-03-05' },
      ]
    },
    {
      id: 'booked-first-session',
      title: 'Booked First Session',
      leads: [
        { id: '6', name: 'Ananya Desai', email: 'ananya@example.com', phone: '+91 98765 43215', source: 'Website', assignedToSales: 'Pooja Jain', assignedTherapist: 'Dr. Ishika Mahajan', date: '2026-03-03' },
      ]
    },
    {
      id: 'dropouts',
      title: 'Drop Outs',
      leads: []
    },
    {
      id: 'leaks',
      title: 'Leaks',
      leads: []
    },
  ])

  const [draggedLead, setDraggedLead] = useState<{ lead: Lead; fromStageId: string } | null>(null)
  const [editingSalesAssignment, setEditingSalesAssignment] = useState<string | null>(null)

  const calculateAging = (dateString: string): string => {
    const leadDate = new Date(dateString)
    const today = new Date()
    const diffTime = Math.abs(today.getTime() - leadDate.getTime())
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24))
    
    if (diffDays === 0) return 'Today'
    if (diffDays === 1) return '1 day'
    return `${diffDays} days`
  }

  const canDragLead = (lead: Lead, stageId: string): boolean => {
    // In Lead/Inquire stage, only assigned sales can drag
    if (stageId === 'lead-inquire') {
      return lead.assignedToSales === currentUser
    }
    // In other stages, assigned sales can drag
    return lead.assignedToSales === currentUser
  }

  const handleDragStart = (lead: Lead, stageId: string) => {
    if (canDragLead(lead, stageId)) {
      setDraggedLead({ lead, fromStageId: stageId })
    }
  }

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault()
  }

  const handleDrop = (toStageId: string) => {
    if (!draggedLead) return

    const { lead, fromStageId } = draggedLead

    if (fromStageId === toStageId) {
      setDraggedLead(null)
      return
    }

    setStages(prevStages => {
      const newStages = prevStages.map(stage => {
        if (stage.id === fromStageId) {
          return {
            ...stage,
            leads: stage.leads.filter(l => l.id !== lead.id)
          }
        }
        if (stage.id === toStageId) {
          return {
            ...stage,
            leads: [...stage.leads, lead]
          }
        }
        return stage
      })
      return newStages
    })

    setDraggedLead(null)
  }

  const handleSalesAssignment = (leadId: string, stageId: string, newSalesUser: string) => {
    setStages(prevStages => {
      return prevStages.map(stage => {
        if (stage.id === stageId) {
          return {
            ...stage,
            leads: stage.leads.map(lead => 
              lead.id === leadId ? { ...lead, assignedToSales: newSalesUser } : lead
            )
          }
        }
        return stage
      })
    })
    setEditingSalesAssignment(null)
  }

  const isPostPreTherapy = (stageId: string): boolean => {
    const postPreTherapyStages = ['booked-first-session', 'dropouts', 'leaks']
    return postPreTherapyStages.includes(stageId)
  }

  return (
    <div className="pipeline-content">
      <header className="pipeline-header">
        <div>
          <h1>Pipeline</h1>
          <p className="pipeline-subtitle">Manage your leads through the therapy journey</p>
        </div>
      </header>

      <div className="kanban-board">
        {stages.map(stage => (
          <div
            key={stage.id}
            className="kanban-column"
            onDragOver={handleDragOver}
            onDrop={() => handleDrop(stage.id)}
          >
            <div className="column-header">
              <h3 className="column-title">{stage.title}</h3>
              <span className="column-count">{stage.leads.length}</span>
            </div>

            <div className="column-content">
              {stage.leads.length === 0 ? (
                <div className="empty-state">
                  <p>No leads</p>
                </div>
              ) : (
                stage.leads.map(lead => {
                  const canDrag = canDragLead(lead, stage.id)
                  const aging = calculateAging(lead.date)
                  
                  return (
                    <div
                      key={lead.id}
                      className={`lead-card ${!canDrag ? 'view-only' : ''}`}
                      draggable={canDrag}
                      onDragStart={() => handleDragStart(lead, stage.id)}
                    >
                      <div className="lead-card-header">
                        <h4 className="lead-name">{lead.name}</h4>
                        <span className="lead-source">{lead.source}</span>
                      </div>
                      
                      <div className="lead-card-body">
                        <div className="lead-contact-row">
                          <div className="lead-info">
                            <svg className="lead-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                              <path d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                            </svg>
                            <span className="lead-contact-text">{lead.email}</span>
                          </div>
                          <div className="lead-info">
                            <svg className="lead-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                              <path d="M22 16.92v3a2 2 0 01-2.18 2 19.79 19.79 0 01-8.63-3.07 19.5 19.5 0 01-6-6 19.79 19.79 0 01-3.07-8.67A2 2 0 014.11 2h3a2 2 0 012 1.72 12.84 12.84 0 00.7 2.81 2 2 0 01-.45 2.11L8.09 9.91a16 16 0 006 6l1.27-1.27a2 2 0 012.11-.45 12.84 12.84 0 002.81.7A2 2 0 0122 16.92z" />
                            </svg>
                            <span className="lead-contact-text">{lead.phone}</span>
                          </div>
                        </div>

                        <div className="lead-assignment">
                          <div className="assignment-label">Sales:</div>
                          {stage.id === 'lead-inquire' && editingSalesAssignment === lead.id ? (
                            <select
                              className="assignment-select"
                              value={lead.assignedToSales}
                              onChange={(e) => handleSalesAssignment(lead.id, stage.id, e.target.value)}
                              onBlur={() => setEditingSalesAssignment(null)}
                              autoFocus
                            >
                              {salesUsers.map(user => (
                                <option key={user} value={user}>{user}</option>
                              ))}
                            </select>
                          ) : (
                            <div 
                              className="assignment-value"
                              onClick={() => stage.id === 'lead-inquire' && setEditingSalesAssignment(lead.id)}
                            >
                              {lead.assignedToSales}
                              {stage.id === 'lead-inquire' && (
                                <svg className="edit-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                  <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
                                  <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
                                </svg>
                              )}
                            </div>
                          )}
                        </div>

                        {isPostPreTherapy(stage.id) && lead.assignedTherapist && (
                          <div className="lead-assignment">
                            <div className="assignment-label">Therapist:</div>
                            <div className="assignment-value therapist">
                              {lead.assignedTherapist}
                            </div>
                          </div>
                        )}

                        <div className="lead-footer">
                          <div className="lead-date">
                            <svg className="footer-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                              <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
                              <line x1="16" y1="2" x2="16" y2="6" />
                              <line x1="8" y1="2" x2="8" y2="6" />
                              <line x1="3" y1="10" x2="21" y2="10" />
                            </svg>
                            {new Date(lead.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                          </div>
                          <div className="lead-aging">
                            <svg className="footer-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                              <circle cx="12" cy="12" r="10" />
                              <polyline points="12 6 12 12 16 14" />
                            </svg>
                            {aging}
                          </div>
                        </div>
                      </div>

                      {!canDrag && (
                        <div className="view-only-badge">View Only</div>
                      )}
                    </div>
                  )
                })
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

export default PipelineContent
