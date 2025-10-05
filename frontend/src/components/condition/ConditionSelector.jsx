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
      description: 'The probability of very hot weather',
      icon: '☀️',
      color: 'red'
    },
    {
      id: 'very_cold',
      name: 'Very Cold',
      description: 'The probability of very cold weather',
      icon: '❄️',
      color: 'blue'
    },
    {
      id: 'very_windy',
      name: 'Very Windy',
      description: 'The probability of very windy weather',
      icon: '💨',
      color: 'blue'
    },
    {
      id: 'very_wet',
      name: 'Very Wet',
      description: 'The probability of very wet weather',
      icon: '🌧️',
      color: 'blue'
    },
    {
      id: 'very_uncomfortable',
      name: 'Very Uncomfortable',
      description: 'The probability of high heat or humidity',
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
