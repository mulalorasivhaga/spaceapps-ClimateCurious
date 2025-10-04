import React from 'react'

/**
 * Hero Section Component
 * Displays the main title, description, and call-to-action elements
 * 
 * Features:
 * - NASA data attribution badge
 * - Main title and description
 * - Call-to-action buttons
 * - Key metrics display
 */
export function HeroSection() {
  return (
    <section className="hero-section">
      <div className="container">
        {/* NASA attribution badge */}
        <div className="nasa-badge">
          <span className="cloud-icon">☁️</span>
          <span>Powered by NASA Earth Observation Data</span>
        </div>
        
        {/* Main title */}
        <h1 className="hero-title">Know Your Weather Odds</h1>
        
        {/* Description */}
        <p className="hero-description">
          Historical weather probability based on 30+ years of NASA data. 
          Make informed decisions for your outdoor activities.
        </p>
        
        {/* Call-to-action buttons */}
        <div className="hero-buttons">
          <button className="btn-primary">Check Your Location</button>
          <button className="btn-secondary">Learn More</button>
        </div>
        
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
            <div className="metric-value">NASA</div>
            <div className="metric-label">POWER API</div>
          </div>
        </div>
      </div>
    </section>
  )
}
