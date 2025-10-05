import React from 'react'

/**
 * Weather Condition Selector Component
 * Interactive grid of weather condition cards that users can select
 * Each condition represents a specific weather extreme to analyze
 * 
 * Props:
 * - selectedConditions: Array of selected condition IDs
 * - onChange: Callback when selection changes
 * - disabled: Disabled state for the entire selector
 */
export function WeatherConditionSelector({ selectedConditions = [], onChange, disabled = false }) {
  
  // Define the available weather conditions with their properties
  const weatherConditions = [
    {
      id: 'very_hot',
      name: 'Very Hot',
      description: 'Temperatures above 90°F (32°C)',
      icon: '☀️',
      color: 'red',
      backgroundColor: '#fff5f5'
    },
    {
      id: 'very_cold',
      name: 'Very Cold',
      description: 'Temperatures below 32°F (0°C)',
      icon: '❄️',
      color: 'blue',
      backgroundColor: '#f0f8ff'
    },
    {
      id: 'very_windy',
      name: 'Very Windy',
      description: 'Wind speeds above 20 mph',
      icon: '💨',
      color: 'teal',
      backgroundColor: '#f0fdfa'
    },
    {
      id: 'very_wet',
      name: 'Very Wet',
      description: 'Precipitation above 0.5 inches',
      icon: '🌧️',
      color: 'purple',
      backgroundColor: '#faf5ff'
    },
    {
      id: 'very_uncomfortable',
      name: 'Very Uncomfortable',
      description: 'High heat index or humidity',
      icon: '🌡️',
      color: 'orange',
      backgroundColor: '#fff8f0'
    }
  ]

  /**
   * Handle condition card click
   * Toggles the condition in the selected conditions array
   */
  const handleConditionClick = (conditionId) => {
    if (disabled) return

    const newSelection = selectedConditions.includes(conditionId)
      ? selectedConditions.filter(id => id !== conditionId)
      : [...selectedConditions, conditionId]
    
    onChange(newSelection)
  }

  /**
   * Check if a condition is currently selected
   */
  const isConditionSelected = (conditionId) => {
    return selectedConditions.includes(conditionId)
  }

  return (
    <div className="weather-condition-selector">
      <div className="condition-grid">
        {weatherConditions.map((condition) => {
          const isSelected = isConditionSelected(condition.id)
          
          return (
            <div
              key={condition.id}
              className={`condition-card ${condition.color} ${isSelected ? 'selected' : ''} ${disabled ? 'disabled' : ''}`}
              onClick={() => handleConditionClick(condition.id)}
              style={{
                cursor: disabled ? 'not-allowed' : 'pointer',
                opacity: disabled ? 0.6 : 1
              }}
            >
              {/* Condition icon */}
              <div className="condition-icon">
                {condition.icon}
              </div>
              
              {/* Condition name */}
              <div className="condition-name">
                {condition.name}
              </div>
              
              {/* Condition description */}
              <div className="condition-description">
                {condition.description}
              </div>
            </div>
          )
        })}
      </div>
      
      {/* Selection summary */}
      {selectedConditions.length > 0 && (
        <div className="selection-summary">
          <span className="summary-text">
            {selectedConditions.length} condition{selectedConditions.length !== 1 ? 's' : ''} selected
          </span>
        </div>
      )}
    </div>
  )
}
