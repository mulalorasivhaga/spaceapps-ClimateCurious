import React, { useState } from 'react'
import './app.css'
import { WeatherAnalysisPage } from './pages/WeatherAnalysisPage'

/**
 * Main Application Component
 * Entry point for the Climate Curious weather analysis application
 * 
 * Features:
 * - Weather probability analysis interface
 * - Interactive map for location selection
 * - Historical weather data visualization
 * - Responsive design with modern UI
 */
function App() {
  return (
    <div className="app">
      <WeatherAnalysisPage />
    </div>
  )
}

export default App
