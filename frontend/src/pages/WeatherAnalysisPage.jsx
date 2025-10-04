import React, { useState } from 'react'
import { HeroSection } from '../components/hero/HeroSection'
import { WeatherAnalysisForm } from '../components/form/WeatherAnalysisForm'
import { WeatherResults } from '../components/results/WeatherResults'
import { mockWeatherData } from '../data/mockData'

/**
 * Weather Analysis Page Component
 * Main page containing hero section, analysis form, and results
 * 
 * State Management:
 * - Manages form data and results state
 * - Handles form submission and data processing
 * - Controls visibility of results section
 */
export function WeatherAnalysisPage() {
  const [formData, setFormData] = useState({
    location: '',
    coordinates: null,
    year: new Date().getFullYear(),
    month: 'July',
    day: 15
  })
  
  const [results, setResults] = useState(null)
  const [isLoading, setIsLoading] = useState(false)
  const [showResults, setShowResults] = useState(false)

  /**
   * Handle form data updates
   * @param {Object} updates - Partial form data to update
   */
  const handleFormUpdate = (updates) => {
    setFormData(prev => ({ ...prev, ...updates }))
  }

  /**
   * Handle form submission and calculate weather probability
   * @param {Event} e - Form submission event
   */
  const handleSubmit = async (e) => {
    e.preventDefault()
    setIsLoading(true)
    
    try {
      // Simulate API call with mock data
      await new Promise(resolve => setTimeout(resolve, 1500))
      
      // Generate mock results based on form data
      const mockResults = {
        location: formData.location || 'Honolulu, HI',
        date: `${formData.month} ${formData.day}, ${formData.year}`,
        coordinates: formData.coordinates || { lat: 21.3099, lon: -157.8581 },
        ...mockWeatherData
      }
      
      setResults(mockResults)
      setShowResults(true)
    } catch (error) {
      console.error('Error calculating weather probability:', error)
    } finally {
      setIsLoading(false)
    }
  }

  /**
   * Reset form and results
   */
  const handleReset = () => {
    setFormData({
      location: '',
      coordinates: null,
      year: new Date().getFullYear(),
      month: 'July',
      day: 15
    })
    setResults(null)
    setShowResults(false)
  }

  return (
    <div className="weather-analysis-page">
      {/* Hero section with title and description */}
      <HeroSection />
      
      {/* Main analysis section */}
      <section className="analysis-section">
        <div className="container">
          <div className="analysis-header">
            <h2>Analyze Weather Probability</h2>
            <p>Select a location and date to see historical probabilities</p>
          </div>
          
          {/* Analysis form */}
          <WeatherAnalysisForm
            formData={formData}
            onFormUpdate={handleFormUpdate}
            onSubmit={handleSubmit}
            isLoading={isLoading}
          />
          
          {/* Results section */}
          {showResults && results && (
            <WeatherResults
              results={results}
              onReset={handleReset}
            />
          )}
        </div>
      </section>
    </div>
  )
}
