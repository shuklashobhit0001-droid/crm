import { useState, useEffect } from 'react'
import './LeadProfile.css'

interface Lead {
    id: string
    name: string
    phone: string
    email: string
    status: string
    pipeline_stage: string
    remark_lead_inquire?: string
    remark_contacted?: string
    remark_followup_1?: string
    remark_followup_2?: string
    remark_followup_3?: string
    remark_pretherapy_call?: string
    remark_booked_first_session?: string
    remark_dropouts?: string
    remark_leaks?: string
    general_remarks?: string
    stage_lead_inquire_at?: string
    stage_contacted_at?: string
    stage_followup_1_at?: string
    stage_followup_2_at?: string
    stage_followup_3_at?: string
    stage_pretherapy_call_at?: string
    stage_booked_first_session_at?: string
    stage_dropouts_at?: string
    stage_leaks_at?: string
    created_at: string
    source?: string
    sales_agent_id?: number
    therapist_id?: number
    sales_agent_name?: string
    therapist_name?: string
    pre_therapy_notes?: string
    emergency_contact_name?: string
    emergency_contact_phone?: string
    emergency_contact_relation?: string
}

interface LeadProfileProps {
    leadId: string
    onBack: () => void
}

const STAGES = [
    { id: 'lead-inquire', label: 'Lead / Inquire', remarkKey: 'remark_lead_inquire', timestampKey: 'stage_lead_inquire_at' },
    { id: 'contacted', label: 'Contacted', remarkKey: 'remark_contacted', timestampKey: 'stage_contacted_at' },
    { id: 'followup-1', label: 'Follow-up 1', remarkKey: 'remark_followup_1', timestampKey: 'stage_followup_1_at' },
    { id: 'followup-2', label: 'Follow-up 2', remarkKey: 'remark_followup_2', timestampKey: 'stage_followup_2_at' },
    { id: 'followup-3', label: 'Follow-up 3', remarkKey: 'remark_followup_3', timestampKey: 'stage_followup_3_at' },
    { id: 'pretherapy-call', label: 'Pre-therapy Call', remarkKey: 'remark_pretherapy_call', timestampKey: 'stage_pretherapy_call_at' },
    { id: 'booked-first-session', label: 'Booked First Session', remarkKey: 'remark_booked_first_session', timestampKey: 'stage_booked_first_session_at' },
    { id: 'dropouts', label: 'Drop Outs', remarkKey: 'remark_dropouts', timestampKey: 'stage_dropouts_at' },
    { id: 'leaks', label: 'Leaks', remarkKey: 'remark_leaks', timestampKey: 'stage_leaks_at' },
]

const SOURCE_OPTIONS = [
    'Instagram',
    'Facebook',
    'WhatsApp',
    'Website',
    'Referral',
    'Walk-in',
    'Chatbot',
    'Social Media',
    'Google Ads',
    'Other',
]

const StageRemarkCard = ({ stage, lead, isGeneral = false }: { stage?: any, lead: Lead, isGeneral?: boolean }) => {
    const [isExpanded, setIsExpanded] = useState(false)
    const remarkContent = (isGeneral ? lead.general_remarks : lead[stage.remarkKey as keyof Lead]) as string

    if (!remarkContent) return null

    const isLengthy = remarkContent.length > 80
    const displayText = !isExpanded && isLengthy ? remarkContent.substring(0, 80) + '...' : remarkContent

    const timestamp = isGeneral ? null : lead[stage.timestampKey as keyof Lead]

    const formattedDate = timestamp
        ? new Date(timestamp as string).toLocaleString('en-GB', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit', hour12: true }).toUpperCase() + ' IST'
        : ''

    const titleDate = timestamp
        ? new Date(timestamp as string).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
        : ''

    const label = isGeneral ? 'GENERAL REMARK' : stage.label.toUpperCase()

    return (
        <div className={`lp-remark-card-new ${isExpanded ? 'expanded' : ''}`}>
            <div className="lp-remark-card-header-new" onClick={() => isLengthy && setIsExpanded(!isExpanded)} style={{ cursor: isLengthy ? 'pointer' : 'default' }}>
                <div className="lp-remark-card-title-row-new">
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                        <div className="lp-remark-badge-new">{label}</div>
                        {titleDate && <div className="lp-remark-title-date-new">{titleDate}</div>}
                    </div>
                    {isLengthy && (
                        <div className="lp-remark-expand-icon-new">
                            {isExpanded ? (
                                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="6 15 12 9 18 15"></polyline></svg>
                            ) : (
                                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="9 18 15 12 9 6"></polyline></svg>
                            )}
                        </div>
                    )}
                </div>
                {formattedDate && <div className="lp-remark-time-full-new">{formattedDate}</div>}
            </div>

            {isExpanded && <div className="lp-remark-divider-new"></div>}

            <div className="lp-remark-card-body-new" style={{ marginTop: isExpanded ? '0.75rem' : '1rem' }}>
                <div className="lp-remark-content-title-new">Remarks:</div>
                <div className="lp-remark-text-content-new">{displayText}</div>
            </div>
        </div>
    )
}

const LeadProfile = ({ leadId, onBack }: LeadProfileProps) => {
    const [lead, setLead] = useState<Lead | null>(null)
    const [loading, setLoading] = useState(true)
    const [isEditing, setIsEditing] = useState(false)
    const [editForm, setEditForm] = useState<Partial<Lead>>({})
    const [leadManagers, setLeadManagers] = useState<{ id: number, name: string }[]>([])
    const [therapists, setTherapists] = useState<{ id: number, name: string }[]>([])

    useEffect(() => {
        const fetchAllData = async () => {
            try {
                const [leadRes, managersRes, therapistsRes] = await Promise.all([
                    fetch(`/api/leads/${leadId}`),
                    fetch(`/api/lead-managers`),
                    fetch(`/api/therapists`)
                ])
                if (leadRes.ok) {
                    const data = await leadRes.json()
                    setLead(data)
                }
                if (managersRes.ok) {
                    setLeadManagers(await managersRes.json())
                }
                if (therapistsRes.ok) {
                    setTherapists(await therapistsRes.json())
                }
            } catch (error) {
                console.error('Failed to fetch data', error)
            } finally {
                setLoading(false)
            }
        }

        fetchAllData()
    }, [leadId])

    const handleEditToggle = () => {
        if (!isEditing && lead) {
            setEditForm({
                created_at: lead.created_at,
                source: lead.source,
                sales_agent_id: lead.sales_agent_id,
                therapist_id: lead.therapist_id,
                pre_therapy_notes: lead.pre_therapy_notes || '',
                emergency_contact_name: lead.emergency_contact_name || '',
                emergency_contact_phone: lead.emergency_contact_phone || '',
                emergency_contact_relation: lead.emergency_contact_relation || ''
            })
        }
        setIsEditing(!isEditing)
    }

    const handleSave = async () => {
        if (!lead) return
        // Only include fields that actually changed
        const changes: Partial<Lead> = {}
        if (editForm.created_at !== lead.created_at) changes.created_at = editForm.created_at
        if (editForm.source !== (lead.source || '')) changes.source = editForm.source
        if (editForm.sales_agent_id !== lead.sales_agent_id) changes.sales_agent_id = editForm.sales_agent_id
        if (editForm.therapist_id !== lead.therapist_id) changes.therapist_id = editForm.therapist_id
        if (editForm.pre_therapy_notes !== (lead.pre_therapy_notes || '')) changes.pre_therapy_notes = editForm.pre_therapy_notes
        if (editForm.emergency_contact_name !== (lead.emergency_contact_name || '')) changes.emergency_contact_name = editForm.emergency_contact_name
        if (editForm.emergency_contact_phone !== (lead.emergency_contact_phone || '')) changes.emergency_contact_phone = editForm.emergency_contact_phone
        if (editForm.emergency_contact_relation !== (lead.emergency_contact_relation || '')) changes.emergency_contact_relation = editForm.emergency_contact_relation

        if (Object.keys(changes).length === 0) {
            setIsEditing(false)
            return
        }

        try {
            const res = await fetch(`/api/leads/${leadId}`, {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(changes)
            })
            if (res.ok) {
                setIsEditing(false)
                const updatedRes = await fetch(`/api/leads/${leadId}`)
                if (updatedRes.ok) setLead(await updatedRes.json())
            }
        } catch (error) {
            console.error('Failed to save lead info', error)
        }
    }

    const formatDateObj = (dateString?: string) => {
        if (!dateString) return ''
        const date = new Date(dateString)
        // Format for datetime-local input
        return new Date(date.getTime() - (date.getTimezoneOffset() * 60000)).toISOString().slice(0, 16)
    }

    const displayDate = (dateString?: string) => {
        if (!dateString) return 'N/A'
        return new Date(dateString).toLocaleString('en-GB', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit', hour12: true }).toUpperCase()
    }

    if (loading) {
        return <div className="lead-profile-container loading">Loading...</div>
    }

    if (!lead) {
        return (
            <div className="lead-profile-container error">
                <div>Lead not found.</div>
                <button onClick={onBack} className="back-btn-simple">Go Back</button>
            </div>
        )
    }

    return (
        <div className="lead-profile-container">
            <div className="lead-profile-left">
                <div className="lp-header-row">
                    <button className="lp-back-btn" onClick={onBack}>
                        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <path d="M19 12H5" />
                            <path d="M12 19l-7-7 7-7" />
                        </svg>
                    </button>
                    <h1 className="lp-name">{lead.name}</h1>
                    <span className="lp-status-badge active">
                        {STAGES.find(s => s.id === lead.pipeline_stage)?.label || (lead.pipeline_stage ? lead.pipeline_stage.toUpperCase() : 'NEW')}
                    </span>
                    <div className="lp-header-actions">
                        {isEditing ? (
                            <>
                                <button className="lp-edit-btn save" onClick={handleSave}>Save</button>
                                <button className="lp-edit-btn cancel" onClick={() => setIsEditing(false)}>Cancel</button>
                            </>
                        ) : (
                            <button className="lp-edit-btn" onClick={handleEditToggle}>Edit</button>
                        )}
                    </div>
                </div>

                <div className="lp-section">
                    <h3 className="lp-section-title">Contact Info:</h3>
                    <div className="lp-contact-item">
                        <svg className="lp-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <path d="M22 16.92v3a2 2 0 01-2.18 2 19.79 19.79 0 01-8.63-3.07 19.5 19.5 0 01-6-6 19.79 19.79 0 01-3.07-8.67A2 2 0 014.11 2h3a2 2 0 012 1.72 12.84 12.84 0 00.7 2.81 2 2 0 01-.45 2.11L8.09 9.91a16 16 0 006 6l1.27-1.27a2 2 0 012.11-.45 12.84 12.84 0 002.81.7A2 2 0 0122 16.92z" />
                        </svg>
                        <span className="lp-contact-text">{lead.phone || 'N/A'}</span>
                    </div>
                    <div className="lp-contact-item">
                        <svg className="lp-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" />
                            <polyline points="22,6 12,13 2,6" />
                        </svg>
                        <span className="lp-contact-text">{lead.email || 'N/A'}</span>
                    </div>
                </div>

                <div className="lp-section">
                    <h3 className="lp-section-title">Lead Info:</h3>
                    <div className="lp-details-grid">
                        <div className="lp-detail-item">
                            <span className="lp-detail-label">Date Created</span>
                            {isEditing ? (
                                <input type="datetime-local" className="lp-edit-input" value={formatDateObj(editForm.created_at)} onChange={(e) => setEditForm({ ...editForm, created_at: new Date(e.target.value).toISOString() })} />
                            ) : (
                                <span className="lp-detail-value">{displayDate(lead.created_at)}</span>
                            )}
                        </div>
                        <div className="lp-detail-item">
                            <span className="lp-detail-label">Source</span>
                            {isEditing ? (
                                <select className="lp-edit-select" value={editForm.source || ''} onChange={(e) => setEditForm({ ...editForm, source: e.target.value })}>
                                    <option value="">-- Select Source --</option>
                                    {SOURCE_OPTIONS.map(opt => <option key={opt} value={opt}>{opt}</option>)}
                                </select>
                            ) : (
                                <span className="lp-detail-value" style={{ textTransform: 'capitalize' }}>{lead.source || 'N/A'}</span>
                            )}
                        </div>
                        <div className="lp-detail-item">
                            <span className="lp-detail-label">Lead Manager</span>
                            {isEditing ? (
                                <select className="lp-edit-select" value={editForm.sales_agent_id || ''} onChange={(e) => setEditForm({ ...editForm, sales_agent_id: e.target.value ? parseInt(e.target.value) : undefined })}>
                                    <option value="">Unassigned</option>
                                    {leadManagers.map(m => <option key={m.id} value={m.id}>{m.name}</option>)}
                                </select>
                            ) : (
                                <span className="lp-detail-value">{lead.sales_agent_name || 'Unassigned'}</span>
                            )}
                        </div>
                        <div className="lp-detail-item">
                            <span className="lp-detail-label">Assigned Therapist</span>
                            {isEditing ? (
                                <select className="lp-edit-select" value={editForm.therapist_id || ''} onChange={(e) => setEditForm({ ...editForm, therapist_id: e.target.value ? parseInt(e.target.value) : undefined })}>
                                    <option value="">Unassigned</option>
                                    {therapists.map(t => <option key={t.id} value={t.id}>{t.name}</option>)}
                                </select>
                            ) : (
                                <span className="lp-detail-value">{lead.therapist_name || 'Unassigned'}</span>
                            )}
                        </div>
                    </div>
                </div>

                <div className="lp-section">
                    <h3 className="lp-section-title">Emergency Contact:</h3>
                    {isEditing ? (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                            <div>
                                <label className="lp-detail-label" style={{ display: 'block', marginBottom: '0.25rem' }}>Name</label>
                                <input type="text" className="lp-edit-input" value={editForm.emergency_contact_name || ''} onChange={(e) => setEditForm({ ...editForm, emergency_contact_name: e.target.value })} placeholder="Contact name" />
                            </div>
                            <div>
                                <label className="lp-detail-label" style={{ display: 'block', marginBottom: '0.25rem' }}>Phone</label>
                                <input type="tel" className="lp-edit-input" value={editForm.emergency_contact_phone || ''} onChange={(e) => setEditForm({ ...editForm, emergency_contact_phone: e.target.value })} placeholder="Contact phone" />
                            </div>
                            <div>
                                <label className="lp-detail-label" style={{ display: 'block', marginBottom: '0.25rem' }}>Relation</label>
                                <input type="text" className="lp-edit-input" value={editForm.emergency_contact_relation || ''} onChange={(e) => setEditForm({ ...editForm, emergency_contact_relation: e.target.value })} placeholder="e.g. Parent, Spouse" />
                            </div>
                        </div>
                    ) : (lead.emergency_contact_name || lead.emergency_contact_phone) ? (
                        <div className="lp-card-box">
                            {lead.emergency_contact_name && <div><strong>{lead.emergency_contact_name}</strong>{lead.emergency_contact_relation ? ` (${lead.emergency_contact_relation})` : ''}</div>}
                            {lead.emergency_contact_phone && <div style={{ color: '#64748b', marginTop: '0.25rem' }}>{lead.emergency_contact_phone}</div>}
                        </div>
                    ) : (
                        <div className="lp-card-box lp-empty-text">Not provided</div>
                    )}
                </div>

                <div className="lp-section">
                    <h3 className="lp-section-title">Pre-therapy Notes:</h3>
                    {isEditing ? (
                        <textarea
                            className="lp-edit-textarea"
                            rows={4}
                            value={editForm.pre_therapy_notes || ''}
                            onChange={(e) => setEditForm({ ...editForm, pre_therapy_notes: e.target.value })}
                            placeholder="Enter pre-therapy notes..."
                        />
                    ) : (
                        <div className={`lp-card-box ${!lead.pre_therapy_notes ? 'lp-empty-text' : ''}`}>
                            {lead.pre_therapy_notes || 'Pre-therapy notes will appear after consultation form is filled'}
                        </div>
                    )}
                </div>

                <div className="lp-section">
                    <h3 className="lp-section-title">Client's Remarks:</h3>
                    <div className="lp-card-box lp-empty-text">
                        No remarks available
                    </div>
                </div>
            </div>

            <div className="lead-profile-right">
                <h2 className="lp-right-title">Stage Remarks</h2>
                <div className="lp-remarks-list">
                    {lead.general_remarks && <StageRemarkCard lead={lead} isGeneral={true} />}

                    {STAGES.map((stage) => <StageRemarkCard key={stage.id} stage={stage} lead={lead} />)}

                    {!STAGES.some(s => lead[s.remarkKey as keyof Lead]) && !lead.general_remarks && (
                        <div className="lp-no-remarks">No stage remarks have been recorded yet.</div>
                    )}
                </div>
            </div>
        </div>
    )
}

export default LeadProfile
