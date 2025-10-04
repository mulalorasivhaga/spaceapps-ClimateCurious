import React from 'react'

/**
 * Condition Selector Component
 * Reusable weather condition selection with visual cards
 * 
 * Props:
 * - selectedCondition: Currently selected condition
 * - onConditionSelect: Callback for condition selection
 */
export function ConditionSelector({ selectedCondition, onConditionSelect }) {
  const conditions = [
    {
      id: 'very_hot',
      name: 'Very Hot',
      description: 'Temperature above 32°C (90°F)',
      icon: '☀️',
      color: 'red'
    },
    {
      id: 'very_cold',
      name: 'Very Cold',
      description: 'Temperature below 0°C (32°F)',
      icon: '❄️',
      color: 'blue'
    },
    {
      id: 'very_windy',
      name: 'Very Windy',
      description: 'Wind speeds above 20 mph',
      icon: '💨',
      color: 'blue'
    },
    {
      id: 'very_wet',
      name: 'Very Wet',
      description: 'Precipitation above 0.5 inches',
      icon: '🌧️',
      color: 'blue'
    },
    {
      id: 'very_uncomfortable',
      name: 'Very Uncomfortable',
      description: 'High heat index or humidity',
      icon: '⚠️',
      color: 'orange'
    }
  ]

  return (
    <div className="condition-selector">
      <div className="condition-grid">
        {conditions.map(condition => (
          <button
            key={condition.id}
            className={`condition-card ${condition.color} ${
              selectedCondition === condition.id ? 'selected' : ''
            }`}
            onClick={() => onConditionSelect(condition.id)}
          >
            <div className="condition-icon">{condition.icon}</div>
            <div className="condition-name">{condition.name}</div>
            <div className="condition-description">{condition.description}</div>
          </button>
        ))}
      </div>
    </div>
  )
}
