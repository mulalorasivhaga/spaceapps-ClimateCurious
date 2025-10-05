import React from 'react'

/**
 * Weather Summary Component
 * Displays the main weather summary with location, date, and key metrics
 * 
 * Props:
 * - location: Location name
 * - date: Selected date
 * - daily: Daily weather data
 */
export function WeatherSummary({ location, date, daily }) {
  // Provide fallback data if daily is undefined or missing properties
  const safeDaily = daily || {
    high: 0,
    low: 0,
    precipitationChance: 0,
    typical: {
      precipitation: 0,
      humidity: 0,
      wind: 0
    }
  }

  return (
    <div className="weather-summary">
      <div className="summary-content">
        {/* Left column - Location and date info */}
        <div className="summary-left">
          <h3>Expected weather for<span className="location-highlight">{location || 'Unknown Location'}</span></h3>
          <div className="date-display">{date || 'Date not specified'}</div>
          <div className="temperature-summary">
            Daily high <strong>{safeDaily.high}°C</strong> low <strong>{safeDaily.low}°C</strong>
          </div>
          <div className="precipitation-chance">
            Chance of precipitation <strong>{safeDaily.precipitationChance}%</strong>
          </div>
        </div>
        
        {/* Right column - Sun icon and typical conditions */}
        <div className="summary-right">
          <div className="sun-icon">☀️</div>
          <div className="typical-conditions">
            <div>Typical precip: <strong>{safeDaily.typical.precipitation}in</strong></div>
            <div>Typical Humidity: <strong>{safeDaily.typical.humidity}%</strong></div>
            <div>Typical Wind: <strong>{safeDaily.typical.wind}mph</strong></div>
          </div>
        </div>
      </div>
    </div>
  )
}
