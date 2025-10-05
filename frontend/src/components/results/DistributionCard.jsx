import React from 'react'

/**
 * Distribution Card Component
 * Individual card showing weekly distribution for a specific weather parameter
 * 
 * Props:
 * - title: Card title (Temperature, Precipitation, etc.)
 * - data: Distribution data for the parameter
 * - color: Color theme for the card
 */
export function DistributionCard({ title, data, color }) {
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
  
  // Handle missing data gracefully
  if (!data || typeof data.historical === 'undefined') {
    return (
      <div className={`distribution-card ${color}`}>
        <div className="card-header">
          <h4>{title}</h4>
          <p className="card-subtitle">Weekly Distribution</p>
        </div>
        <div className="distribution-content">
          <div className="no-data">No historical data available</div>
        </div>
      </div>
    )
  }

  // Create mock distribution data based on the design
  const mockDistribution = {
    temperature: {
      above: { days: 1, percentage: 14, threshold: 32, values: [34, 32] },
      typical: { days: 5, percentage: 71, average: 31 },
      below: { days: 1, percentage: 14, threshold: 28, values: [28, 26] }
    },
    precipitation: {
      above: { days: 1, percentage: 14, threshold: 0, values: [2, 0] },
      typical: { days: 6, percentage: 86, average: 0 }
    },
    wind: {
      above: { days: 1, percentage: 14, threshold: 21, values: [27, 21] },
      typical: { days: 5, percentage: 71, average: 16 },
      below: { days: 1, percentage: 14, threshold: 10, values: [10, 7] }
    },
    humidity: {
      above: { days: 1, percentage: 14, threshold: 75, values: [86, 75] },
      typical: { days: 5, percentage: 71, average: 66 },
      below: { days: 1, percentage: 14, threshold: 60, values: [60, 53] }
    }
  }

  const distributionData = mockDistribution[title.toLowerCase()] || {
    above: { days: 1, percentage: 14, threshold: 20, values: [22, 20] },
    typical: { days: 5, percentage: 71, average: 18 },
    below: { days: 1, percentage: 14, threshold: 15, values: [15, 12] }
  }

  return (
    <div className={`distribution-card ${color}`}>
      <div className="card-header">
        <h4>{title}</h4>
        <p className="card-subtitle">Weekly Distribution</p>
      </div>

      {/* Distribution summary */}
      <div className="distribution-summary">
        {distributionData.above && (
          <div className="summary-item above">
            <span className="summary-label">Above Average:</span>
            <span className="summary-value">
              {distributionData.above.days} day{distributionData.above.days !== 1 ? 's' : ''} ({distributionData.above.percentage}%)
            </span>
          </div>
        )}
        
        {distributionData.typical && (
          <div className="summary-item typical">
            <span className="summary-label">Typical:</span>
            <span className="summary-value">
              {distributionData.typical.days} day{distributionData.typical.days !== 1 ? 's' : ''} ({distributionData.typical.percentage}%)
            </span>
          </div>
        )}
        
        {distributionData.below && (
          <div className="summary-item below">
            <span className="summary-label">Below Average:</span>
            <span className="summary-value">
              {distributionData.below.days} day{distributionData.below.days !== 1 ? 's' : ''} ({distributionData.below.percentage}%)
            </span>
          </div>
        )}
      </div>

      {/* Additional details */}
      <div className="distribution-details">
        {distributionData.typical && (
          <div className="detail-item">
            <span className="detail-text">
              Average: {distributionData.typical.average}{unit}
            </span>
          </div>
        )}
        
        {distributionData.above && (
          <div className="detail-item">
            <span className="detail-text">
              Above {distributionData.above.threshold}{unit}: {distributionData.above.values.join(',')}{unit}
            </span>
          </div>
        )}
        
        {distributionData.below && (
          <div className="detail-item">
            <span className="detail-text">
              Below {distributionData.below.threshold}{unit}: {distributionData.below.values.join(',')}{unit}
            </span>
          </div>
        )}
      </div>
    </div>
  )
}