import React from 'react'

/**
 * Hourly Weather Analysis Component
 * Grid layout showing hourly weather analysis data
 * 
 * Based on the wireframe design, this component displays:
 * - Time periods: Morning, Afternoon, Evening, Night
 * - Weather metrics: Temperature, Humidity, Wind, Precipitation
 * 
 * Props:
 * - hourly: Hourly weather data including time segments
 * - daily: Daily weather data for metrics
 * - weeklyDistribution: Weekly distribution data for comparison
 */
export function HourlyWeatherAnalysis({ hourly, daily, weeklyDistribution }) {
  // Provide fallback data if undefined
  const safeHourly = hourly || {
    morning: { temperature: 0, precipitationChance: 0 },
    afternoon: { temperature: 0, precipitationChance: 0 },
    evening: { temperature: 0, precipitationChance: 0 },
    night: { temperature: 0, precipitationChance: 0 }
  }

  const safeDaily = daily || {
    typical: {
      precipitation: 0,
      humidity: 0,
      wind: 0
    }
  }

  const safeDistribution = weeklyDistribution || {
    humidity: { predicted: 0 },
    wind: { predicted: 0 },
    precipitation: { predicted: 0 }
  }

  // Time periods data
  const timePeriods = [
    {
      name: 'Morning',
      data: safeHourly.morning,
      icon: '🌅'
    },
    {
      name: 'Afternoon', 
      data: safeHourly.afternoon,
      icon: '☀️'
    },
    {
      name: 'Evening',
      data: safeHourly.evening,
      icon: '🌆'
    },
    {
      name: 'Night',
      data: safeHourly.night,
      icon: '🌙'
    }
  ]

  // Weather metrics data
  const weatherMetrics = [
    {
      name: 'Temperature',
      value: `${safeHourly.afternoon.temperature}°C`,
      icon: '🌡️',
      description: 'Peak afternoon temperature'
    },
    {
      name: 'Humidity',
      value: `${safeDistribution.humidity.predicted}%`,
      icon: '💧',
      description: 'Relative humidity level'
    },
    {
      name: 'Wind',
      value: `${safeDistribution.wind.predicted} mph`,
      icon: '💨',
      description: 'Wind speed prediction'
    },
    {
      name: 'Precipitation',
      value: `${safeDaily.typical.precipitation} in`,
      icon: '🌧️',
      description: 'Expected precipitation'
    }
  ]

  return (
    <div className="hourly-analysis-container">
      {/* Time Periods Container */}
      <div className="time-periods-container">
        <div className="analysis-header">
          <h3>Time Period Forecasts</h3>
        </div>
        <div className="time-periods-grid">
          {timePeriods.map((period, index) => (
            <div key={period.name} className="time-period-card">
              <div className="period-header">
                <span className="period-icon">{period.icon}</span>
                <h4 className="period-name">{period.name}</h4>
              </div>
              <div className="period-data">
                <div className="period-temp">
                  <span className="temp-value">{period.data.temperature}°C</span>
                </div>
                <div className="period-precip">
                  <span className="precip-value">{period.data.precipitationChance}%</span>
                  <span className="precip-label">chance</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Weather Metrics Container */}
      <div className="weather-metrics-container">
        <div className="analysis-header">
          <h3>Weather Metrics</h3>
        </div>
        <div className="weather-metrics-grid">
          {weatherMetrics.map((metric, index) => (
            <div key={metric.name} className="weather-metric-card">
              <div className="metric-header">
                <span className="metric-icon">{metric.icon}</span>
                <h4 className="metric-name">{metric.name}</h4>
              </div>
              <div className="metric-content">
                <div className="metric-value">{metric.value}</div>
                <div className="metric-description">{metric.description}</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
