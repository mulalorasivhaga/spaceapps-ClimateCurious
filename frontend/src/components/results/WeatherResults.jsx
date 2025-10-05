import React from 'react'
import { WeatherSummary } from './WeatherSummary'
import { WeeklyDistribution } from './WeeklyDistribution'
import { HourlyChart } from './HourlyChart'

/**
 * Weather Results Component
 * Main container for displaying weather analysis results
 * 
 * Props:
 * - results: Weather analysis results data
 * - onReset: Callback to reset the form
 */
export function WeatherResults({ results, onReset }) {
  /**
   * Convert weather results to CSV format and download
   */
  const handleSaveAsCSV = () => {
    try {
      // Ensure results and required properties exist
      if (!results || !results.daily) {
        alert('No data available for export')
        return
      }

      // Prepare CSV data
      const csvData = [
        // Header row
        ['Location', 'Date', 'Daily High (°C)', 'Daily Low (°C)', 'Precipitation Chance (%)', 'Typical Precipitation (in)', 'Typical Humidity (%)', 'Typical Wind (mph)'],
        // Data row
        [
          results.location || 'Unknown Location',
          results.date || 'Unknown Date',
          results.daily.high || 0,
          results.daily.low || 0,
          results.daily.precipitationChance || 0,
          results.daily.typical?.precipitation || 0,
          results.daily.typical?.humidity || 0,
          results.daily.typical?.wind || 0
        ]
      ]

      // Convert to CSV string
      const csvContent = csvData.map(row => 
        row.map(field => `"${field}"`).join(',')
      ).join('\n')

      // Create blob and download
      const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' })
      const link = document.createElement('a')
      
      if (link.download !== undefined) {
        const url = URL.createObjectURL(blob)
        link.setAttribute('href', url)
        link.setAttribute('download', `weather-analysis-${results.location.replace(/\s+/g, '-')}-${results.date.replace(/\s+/g, '-')}.csv`)
        link.style.visibility = 'hidden'
        document.body.appendChild(link)
        link.click()
        document.body.removeChild(link)
      }
    } catch (error) {
      console.error('Error saving CSV:', error)
      alert('Failed to save CSV file. Please try again.')
    }
  }
  return (
    <div className="weather-results">
      <div className="results-header">
        <h2>Weather Analysis Results</h2>
        <div className="results-actions">
          <button className="reset-button" onClick={onReset}>
            New Analysis
          </button>
          <button className="csv-button" onClick={handleSaveAsCSV}>
            Save as CSV
          </button>
        </div>
      </div>
      
      {/* Weather summary section */}
      <WeatherSummary
        location={results.location}
        date={results.date}
        daily={results.daily}
      />
      
      {/* Weekly distribution cards */}
      <WeeklyDistribution
        distribution={results.weeklyDistribution}
      />
      
      {/* Hourly detail chart */}
      <HourlyChart
        hourly={results.hourly}
      />
    </div>
  )
}
