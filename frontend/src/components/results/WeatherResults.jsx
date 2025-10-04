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
  return (
    <div className="weather-results">
      <div className="results-header">
        <h2>Weather Analysis Results</h2>
        <button className="reset-button" onClick={onReset}>
          New Analysis
        </button>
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
