import React from 'react'

/**
 * Hero Section Component
 * Displays the main title, description, and call-to-action elements
 * 
 * Features:
 * - Meteomatics data attribution badge
 * - Main title and description
 * - Call-to-action buttons
 * - Key metrics display
 */
export function HeroSection() {
  return (
    <section className="hero-section">
      <div className="container">
        {/* Meteomatics attribution badge */}
        <div className="meteomatics-badge">
          <span className="cloud-icon">☁️</span>
          <span>Powered by Meteomatics Weather Data</span>
        </div>
        
        {/* Main title */}
        <h1 className="hero-title">Know Your Weather Odds</h1>
        
        {/* Description */}
        <p className="hero-description">
          Historical weather probability based on comprehensive Meteomatics data. 
          Make informed decisions for your outdoor activities.
        </p>
        
        
        {/* Key metrics */}
        <div className="hero-metrics">
          <div className="metric-item">
            <div className="metric-value">30+</div>
            <div className="metric-label">Years of Data</div>
          </div>
          <div className="metric-item">
            <div className="metric-value">Global</div>
            <div className="metric-label">Coverage</div>
          </div>
          <div className="metric-item">
            <div className="metric-value">Meteomatics</div>
            <div className="metric-label">Weather API</div>
          </div>
        </div>
      </div>
    </section>
  )
}
