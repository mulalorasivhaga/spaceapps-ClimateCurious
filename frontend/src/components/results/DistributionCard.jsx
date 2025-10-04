import React from 'react'

/**
 * Distribution Card Component
 * Individual card showing distribution for a specific weather parameter
 * 
 * Props:
 * - title: Card title (Temperature, Precipitation, etc.)
 * - data: Distribution data for the parameter
 * - color: Color theme for the card
 */
export function DistributionCard({ title, data, color }) {
  const totalDays = 7
  const aboveDays = data.above?.days || 0
  const belowDays = data.below?.days || 0
  const typicalDays = totalDays - aboveDays - belowDays

  // Get unit based on title
  const getUnit = (title) => {
    switch (title) {
      case 'Temperature': return '°C'
      case 'Precipitation': return 'in'
      case 'Wind': return 'mph'
      case 'Humidity': return '%'
      default: return ''
    }
  }

  const unit = getUnit(title)

  return (
    <div className={`distribution-card ${color}`}>
      <div className="card-header">
        <h4>{title}</h4>
        <p className="card-subtitle">Weekly Distribution</p>
      </div>

      {/* Summary statistics */}
      <div className="distribution-summary">
        {data.above && (
          <div className="summary-item above">
            <span className="summary-label">Above Average:</span>
            <span className="summary-value">
              {data.above.days} day{data.above.days !== 1 ? 's ' : ' '} 
              ({Math.round((data.above.days / totalDays) * 100)}%)
            </span>
          </div>
        )}
        
        {data.typical && (
          <div className="summary-item typical">
            <span className="summary-label">Typical:</span>
            <span className="summary-value">
              {data.typical.days || typicalDays} day{(data.typical.days || typicalDays) !== 1 ? 's ' : ''}
              ({Math.round(((data.typical.days || typicalDays) / totalDays) * 100)}%)
            </span>
          </div>
        )}
        
        {data.below && (
          <div className="summary-item below">
            <span className="summary-label">Below Average:</span>
            <span className="summary-value">
              {data.below.days} day{data.below.days !== 1 ? 's ' : ' '}
              ({Math.round((data.below.days / totalDays) * 100)}%)
            </span>
          </div>
        )}
      </div>

      {/* Additional details */}
      <div className="distribution-details">
        {data.typical && (
          <div className="detail-item">
            <span className="detail-text">
              Average: {data.typical.average}{unit}
            </span>
          </div>
        )}
        
        {data.above && (
          <div className="detail-item">
            <span className="detail-text">
              Above {data.above.threshold}{unit}: {data.above.values.join(',')}{unit}
            </span>
          </div>
        )}
        
        {data.below && (
          <div className="detail-item">
            <span className="detail-text">
              Below {data.below.threshold}{unit}: {data.below.values.join(',')}{unit}
            </span>
          </div>
        )}
      </div>
    </div>
  )
}
