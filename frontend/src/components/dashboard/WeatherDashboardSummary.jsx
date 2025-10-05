import React from 'react'

/**
 * Weather Dashboard Summary Component
 * Summary section displaying key weather analysis information
 * 
 * Based on the wireframe design, this component shows:
 * - Date, Location, and Outcome fields
 * - Likeliness icon for weather confidence
 * 
 * Props:
 * - location: Location name for the analysis
 * - date: Selected date for the analysis
 * - daily: Daily weather data including high/low temperatures
 * - confidence: Confidence level of the prediction
 * - coordinates: Geographic coordinates of the location
 */
export function WeatherDashboardSummary({ location, date, daily, confidence, coordinates }) {
  // Provide fallback data if daily is undefined or missing properties
  const safeDaily = daily || {
    high: 0,
    low: 0,
    precipitationChance: 0
  }

  // Determine outcome based on weather conditions
  const getOutcome = () => {
    if (safeDaily.precipitationChance > 70) {
      return 'High Rain Probability'
    } else if (safeDaily.precipitationChance > 40) {
      return 'Moderate Precipitation'
    } else {
      return 'Clear Conditions Expected'
    }
  }

  // Get likeliness icon based on confidence level
  const getLikelinessIcon = () => {
    switch (confidence) {
      case 'high':
        return '🟢'
      case 'medium':
        return '🟡'
      case 'low':
        return '🔴'
      default:
        return '⚪'
    }
  }

  // Get confidence text based on confidence level
  const getConfidenceText = () => {
    switch (confidence) {
      case 'high':
        return 'High Confidence'
      case 'medium':
        return 'Medium Confidence'
      case 'low':
        return 'Low Confidence'
      default:
        return 'Unknown Confidence'
    }
  }

  return (
    <div className="dashboard-summary">
      <div className="summary-header">
        <h2 className="summary-title">Summary</h2>
        <div className="likeliness-container">
          <div className="likeliness-icon">
            {getLikelinessIcon()}
          </div>
          <span className="likeliness-label">{getConfidenceText()}</span>
        </div>
      </div>
      
      <div className="summary-content">
        <div className="summary-field">
          <label className="field-label">Date</label>
          <div className="field-value">{date || 'Date not specified'}</div>
        </div>
        
        <div className="summary-field">
          <label className="field-label">Location</label>
          <div className="field-value">{location || 'Unknown Location'}</div>
          {coordinates && (
            <div className="coordinates-display">
              {coordinates.lat.toFixed(4)}, {coordinates.lon.toFixed(4)}
            </div>
          )}
        </div>
        
        <div className="summary-field">
          <label className="field-label">Outcome</label>
          <div className="field-value outcome-text">{getOutcome()}</div>
        </div>
        
        <div className="summary-field">
          <label className="field-label">Temperature Range</label>
          <div className="field-value">
            {safeDaily.high}°C / {safeDaily.low}°C
          </div>
        </div>
        
        <div className="summary-field">
          <label className="field-label">Precipitation Chance</label>
          <div className="field-value">{safeDaily.precipitationChance}%</div>
        </div>
      </div>
    </div>
  )
}


