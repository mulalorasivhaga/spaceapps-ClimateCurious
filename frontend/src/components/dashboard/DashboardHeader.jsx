import React from 'react'

/**
 * Dashboard Header Component
 * Header section with title and action buttons for the weather dashboard
 * 
 * Props:
 * - title: Dashboard title text
 * - onNewAnalysis: Callback for New Analysis button
 * - onSaveCSV: Callback for Save as CSV button
 */
export function DashboardHeader({ title, onNewAnalysis, onSaveCSV }) {
  return (
    <div className="dashboard-header">
      <h1 className="dashboard-title">{title}</h1>
      <div className="dashboard-actions">
        <button 
          className="dashboard-button new-analysis-button"
          onClick={onNewAnalysis}
        >
          New Analysis
        </button>
        <button 
          className="dashboard-button save-csv-button"
          onClick={onSaveCSV}
        >
          Save as CSV
        </button>
      </div>
    </div>
  )
}


