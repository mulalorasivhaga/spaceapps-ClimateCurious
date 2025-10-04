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
  return (
    <div className="weather-summary">
      <div className="summary-content">
        {/* Left column - Location and date info */}
        <div className="summary-left">
          <h3>Expected weather for<span className="location-highlight">{location}</span></h3>
          <div className="date-display">{date}</div>
          <div className="temperature-summary">
            Daily high <strong>{daily.high}°C</strong> low <strong>{daily.low}°C</strong>
          </div>
          <div className="precipitation-chance">
            Chance of precipitation <strong>{daily.precipitationChance}%</strong>
          </div>
        </div>
        
        {/* Right column - Sun icon and typical conditions */}
        <div className="summary-right">
          <div className="sun-icon">☀️</div>
          <div className="typical-conditions">
            <div>Typical precip: <strong>{daily.typical.precipitation}in</strong></div>
            <div>Typical Humidity: <strong>{daily.typical.humidity}%</strong></div>
            <div>Typical Wind: <strong>{daily.typical.wind}mph</strong></div>
          </div>
        </div>
      </div>
    </div>
  )
}
