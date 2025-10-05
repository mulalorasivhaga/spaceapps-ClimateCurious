import React, { useState } from 'react'
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom'
import './app.css'
import { WeatherAnalysisPage } from './pages/WeatherAnalysisPage'
import { WeatherDashboardPage } from './pages/WeatherDashboardPage'

/**
 * Main Application Component
 * Entry point for the Climate Curious weather analysis application
 * 
 * Features:
 * - Weather probability analysis interface
 * - Interactive map for location selection
 * - Historical weather data visualization
 * - Responsive design with modern UI
 * - Routing between analysis form and dashboard
 */
function App() {
  const [analysisResults, setAnalysisResults] = useState(null)

  /**
   * Handle navigation to dashboard with results
   * @param {Object} results - Weather analysis results
   */
  const handleNavigateToDashboard = (results) => {
    setAnalysisResults(results)
  }

  /**
   * Handle navigation back to analysis form
   */
  const handleNavigateToAnalysis = () => {
    setAnalysisResults(null)
  }

  /**
   * Handle CSV export functionality
   */
  const handleSaveCSV = () => {
    // This will be implemented in the dashboard component
    console.log('CSV export functionality')
  }

  return (
    <Router>
      <div className="app">
        <Routes>
          {/* Analysis Page Route */}
          <Route 
            path="/home" 
            element={
              <WeatherAnalysisPage 
                onNavigateToDashboard={handleNavigateToDashboard}
              />
            } 
          />
          
          {/* Dashboard Page Route */}
          <Route 
            path="/dashboard" 
            element={
              analysisResults ? (
                <WeatherDashboardPage 
                  results={analysisResults}
                  onNewAnalysis={handleNavigateToAnalysis}
                  onSaveCSV={handleSaveCSV}
                />
              ) : (
                <Navigate to="/home" replace />
              )
            } 
          />
          
          {/* Default redirect to home page */}
          <Route path="/" element={<Navigate to="/home" replace />} />
          
          {/* Catch-all redirect to home page */}
          <Route path="*" element={<Navigate to="/home" replace />} />
        </Routes>
      </div>
    </Router>
  )
}

export default App
