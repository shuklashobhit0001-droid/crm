import { useState, useEffect } from 'react'
import './DashboardContent.css'
import MonthFilter from './MonthFilter'

const DashboardContent = () => {
  const [totalLeads, setTotalLeads] = useState(0)
  const [leadSources, setLeadSources] = useState([
    { name: 'WhatsApp', value: 0 },
    { name: 'Instagram', value: 0 },
    { name: 'Website', value: 0 },
    { name: 'Chatbot', value: 0 },
    { name: 'Direct', value: 0 },
  ])
  const [funnelStages, setFunnelStages] = useState([
    { label: 'Inquiry/Lead', value: 0, percentage: 100 },
    { label: 'Contacted', value: 0, percentage: 0 },
    { label: 'Pre-Therapy Call', value: 0, percentage: 0 },
    { label: 'Booked First Session', value: 0, percentage: 0 },
    { label: 'Continued Session Beyond 3', value: 0, percentage: 0 }
  ])

  useEffect(() => {
    const fetchAnalytics = async () => {
      try {
        const response = await fetch('/api/analytics')
        if (response.ok) {
          const data = await response.json()
          setTotalLeads(data.totalLeads)

          if (data.sources && data.sources.length > 0) {
            // merge returned sources into our state array or map them
            setLeadSources(data.sources)
          }

          if (data.funnel && data.funnel.length > 0) {
            setFunnelStages(data.funnel)
          }
        }
      } catch (error) {
        console.error('Failed to fetch analytics', error)
      }
    }
    fetchAnalytics()
  }, [])

  const modules = [
    { id: 1, title: 'Total Leads', value: totalLeads.toString() },
    { id: 2, title: 'Lead to first session conversion', value: '0' },
    { id: 3, title: 'Drop outs', value: '0' },
    { id: 4, title: 'Leaks', value: '0' },
  ]

  const revenueData = [
    { date: '1', value: 12000 },
    { date: '5', value: 18000 },
    { date: '10', value: 25000 },
    { date: '15', value: 22000 },
    { date: '20', value: 30000 },
    { date: '25', value: 35000 },
    { date: '28', value: 42000 },
  ]

  const clientSegments = [
    { label: 'Active (Weekly)', percentage: 45, color: '#21615d' },
    { label: 'Active (Bi-weekly)', percentage: 30, color: '#2d7a75' },
    { label: 'Active (Monthly)', percentage: 15, color: '#4aa49e' },
    { label: 'Needs Based', percentage: 10, color: '#6ccec8' },
  ]

  const createPieSlice = (startAngle: number, endAngle: number, radius: number, innerRadius: number) => {
    const startRad = (startAngle - 90) * (Math.PI / 180)
    const endRad = (endAngle - 90) * (Math.PI / 180)

    const x1 = 100 + radius * Math.cos(startRad)
    const y1 = 100 + radius * Math.sin(startRad)
    const x2 = 100 + radius * Math.cos(endRad)
    const y2 = 100 + radius * Math.sin(endRad)

    const x3 = 100 + innerRadius * Math.cos(endRad)
    const y3 = 100 + innerRadius * Math.sin(endRad)
    const x4 = 100 + innerRadius * Math.cos(startRad)
    const y4 = 100 + innerRadius * Math.sin(startRad)

    const largeArc = endAngle - startAngle > 180 ? 1 : 0

    return `M ${x1} ${y1} A ${radius} ${radius} 0 ${largeArc} 1 ${x2} ${y2} L ${x3} ${y3} A ${innerRadius} ${innerRadius} 0 ${largeArc} 0 ${x4} ${y4} Z`
  }

  const maxRevenue = Math.max(...revenueData.map(d => d.value))
  const currentMonthRevenue = '₹42,000'

  const maxValue = Math.max(...leadSources.map(s => s.value))

  return (
    <div className="dashboard-content">
      <header className="dashboard-header">
        <div>
          <h1>Analytics</h1>
          <p className="welcome-text">Welcome Pooja Jain, to SafeStories CRM Analytics!</p>
        </div>
      </header>

      <div className="modules-grid">
        {modules.map((module) => (
          <div key={module.id} className="module-card">
            <div className="module-content">
              <h3 className="module-title">{module.title}</h3>
              <div className="module-value">{module.value}</div>
            </div>
          </div>
        ))}
      </div>

      <div className="chart-section">
        <div className="chart-header">
          <h2 className="chart-title">Lead Source</h2>
          <MonthFilter />
        </div>
        <div className="chart-container">
          <div className="chart-y-axis">
            {[maxValue, Math.floor(maxValue * 0.75), Math.floor(maxValue * 0.5), Math.floor(maxValue * 0.25), 0].map((tick, index) => (
              <div key={index} className="y-axis-tick">{tick}</div>
            ))}
          </div>
          <div className="chart-content">
            <div className="chart-bars">
              {leadSources.map((source, index) => (
                <div key={index} className="bar-container">
                  <div className="bar-wrapper">
                    <div
                      className="bar"
                      style={{ height: `${(source.value / maxValue) * 100}%` }}
                    >
                      <span className="bar-value">{source.value}</span>
                    </div>
                  </div>
                  <div className="bar-label">{source.name}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="two-column-grid">
        <div className="funnel-section">
          <div className="funnel-header">
            <h2 className="funnel-title">Conversion Funnel</h2>
            <MonthFilter />
          </div>
          <div className="funnel-container">
            {funnelStages.map((stage, index) => (
              <div key={index} className="funnel-stage">
                <div className="funnel-stage-content">
                  <span className="funnel-stage-label">{stage.label}</span>
                  <div>
                    <span className="funnel-stage-value">{stage.value}</span>
                    <span className="funnel-stage-percentage">({stage.percentage}%)</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="client-segmentation-section">
          <div className="segmentation-header">
            <h2 className="segmentation-title">Active Client Segmentation</h2>
          </div>

          <div className="pie-chart-container">
            <svg className="pie-chart" viewBox="0 0 200 200">
              <defs>
                <filter id="shadow">
                  <feDropShadow dx="0" dy="2" stdDeviation="3" floodOpacity="0.1" />
                </filter>
              </defs>

              {(() => {
                let currentAngle = 0
                return clientSegments.map((segment, index) => {
                  const sliceAngle = (segment.percentage / 100) * 360
                  const path = createPieSlice(currentAngle, currentAngle + sliceAngle, 85, 50)
                  currentAngle += sliceAngle
                  return (
                    <path
                      key={index}
                      d={path}
                      fill={segment.color}
                      filter="url(#shadow)"
                      className="pie-slice"
                    />
                  )
                })
              })()}
            </svg>

            <div className="pie-chart-center">
              <div className="pie-center-label">Total Active</div>
              <div className="pie-center-value">100%</div>
            </div>
          </div>

          <div className="segmentation-legend">
            {clientSegments.map((segment, index) => (
              <div key={index} className="legend-item">
                <div className="legend-color" style={{ backgroundColor: segment.color }}></div>
                <div className="legend-content">
                  <div className="legend-label">{segment.label}</div>
                  <div className="legend-value">{segment.percentage}%</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="revenue-section-full">
        <div className="revenue-header">
          <h2 className="revenue-title">Revenue Analytics</h2>
          <MonthFilter />
        </div>

        <div className="revenue-current">
          <div className="revenue-current-label">Current Month Revenue</div>
          <div className="revenue-current-value">{currentMonthRevenue}</div>
        </div>

        <div className="bar-graph-container">
          <div className="graph-y-axis-label">REVENUE (₹)</div>
          <div className="bar-graph">
            <div className="bar-graph-area">
              <div className="graph-y-labels">
                {[maxRevenue, Math.floor(maxRevenue * 0.75), Math.floor(maxRevenue * 0.5), Math.floor(maxRevenue * 0.25), 0].map((label, i) => (
                  <div key={i} className="graph-y-label">₹{(label / 1000).toFixed(0)}k</div>
                ))}
              </div>

              <div className="graph-grid">
                {[0, 1, 2, 3, 4].map((i) => (
                  <div key={i} className="graph-grid-line"></div>
                ))}
              </div>

              <div className="bars-container">
                {revenueData.map((d, i) => (
                  <div key={i} className="bar-wrapper">
                    <div
                      className="revenue-bar"
                      style={{ height: `${(d.value / maxRevenue) * 100}%` }}
                    >
                      <span className="bar-value">₹{(d.value / 1000).toFixed(0)}k</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="graph-x-labels">
              {revenueData.map((d, i) => (
                <div key={i} className="graph-x-label">{d.date}</div>
              ))}
            </div>
            <div className="graph-x-axis-label">DATE OF THE MONTH</div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default DashboardContent
