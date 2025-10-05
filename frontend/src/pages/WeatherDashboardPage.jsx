import React from 'react'
import { WeatherDashboardSummary } from '../components/dashboard/WeatherDashboardSummary'
import { TemperatureTrendChart } from '../components/dashboard/TemperatureTrendChart'
import { PrecipitationChart } from '../components/dashboard/PrecipitationChart'
import { HourlyWeatherAnalysis } from '../components/dashboard/HourlyWeatherAnalysis'
import { DashboardHeader } from '../components/dashboard/DashboardHeader'
import '../styles/dashboard.css'

/**
 * Weather Dashboard Page Component
 * Main dashboard page displaying comprehensive weather analysis results
 * 
 * This component follows the wireframe design with:
 * - Summary section (top left) with date, location, outcome, and likeliness icon
 * - 24-Hour Temperature Trend chart (middle left)
 * - 24-Hour Precipitation chart (bottom left)
 * - Hourly Weather Analysis grid (right side) with time periods and weather metrics
 * 
 * Props:
 * - results: Weather analysis results data from the API
 * - onNewAnalysis: Callback to navigate back to analysis form
 * - onSaveCSV: Callback to save results as CSV
 */
export function WeatherDashboardPage({ results, onNewAnalysis, onSaveCSV }) {
  /**
   * Handle CSV export functionality
   */
  const handleSaveCSV = () => {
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

  // Validate results data
  if (!results) {
    return (
      <div className="dashboard-error">
        <h2>No Results Available</h2>
        <p>Please perform a weather analysis first.</p>
        <button onClick={onNewAnalysis} className="new-analysis-button">
          Start New Analysis
        </button>
      </div>
    )
  }

  return (
    <div className="weather-dashboard">
      {/* Dashboard Header with title and action buttons */}
      <DashboardHeader 
        title="Weather Analysis Results"
        onNewAnalysis={onNewAnalysis}
        onSaveCSV={handleSaveCSV}
      />

      {/* Main Dashboard Content Grid */}
      <div className="dashboard-grid">
        {/* Left Column */}
        <div className="dashboard-left-column">
          {/* Summary Section */}
          <WeatherDashboardSummary 
            location={results.location}
            date={results.date}
            daily={results.daily}
            confidence={results.confidence}
            coordinates={results.coordinates}
          />

          {/* 24-Hour Temperature Trend Chart */}
          <TemperatureTrendChart 
            hourly={results.hourly}
          />

          {/* 24-Hour Precipitation Chart */}
          <PrecipitationChart 
            hourly={results.hourly}
          />
        </div>

        {/* Right Column - Hourly Weather Analysis */}
        <div className="dashboard-right-column">
          <HourlyWeatherAnalysis 
            hourly={results.hourly}
            daily={results.daily}
            weeklyDistribution={results.weeklyDistribution}
          />
        </div>
      </div>
    </div>
  )
}
