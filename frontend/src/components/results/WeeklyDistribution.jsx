import React from 'react'
import { DistributionCard } from './DistributionCard'

/**
 * Weekly Distribution Component
 * Displays four cards showing historical vs predicted weather comparisons
 * 
 * Props:
 * - distribution: Historical vs predicted comparison data for all weather parameters
 */
export function WeeklyDistribution({ distribution }) {
  // Provide fallback distribution data if undefined
  const safeDistribution = distribution || {
    temperature: {
      historical: 18,
      predicted: 22,
      difference: 4,
      comparison: 'above'
    },
    precipitation: {
      historical: 0.2,
      predicted: 0.3,
      difference: 0.1,
      comparison: 'above'
    },
    wind: {
      historical: 8,
      predicted: 10,
      difference: 2,
      comparison: 'above'
    },
    humidity: {
      historical: 65,
      predicted: 70,
      difference: 5,
      comparison: 'above'
    }
  }

  const distributionTypes = [
    {
      key: 'temperature',
      title: 'Temperature',
      data: safeDistribution.temperature,
      color: 'orange'
    },
    {
      key: 'precipitation',
      title: 'Precipitation',
      data: safeDistribution.precipitation,
      color: 'blue'
    },
    {
      key: 'wind',
      title: 'Wind',
      data: safeDistribution.wind,
      color: 'purple'
    },
    {
      key: 'humidity',
      title: 'Humidity',
      data: safeDistribution.humidity,
      color: 'green'
    }
  ]

  return (
    <div className="weekly-distribution">
      <div className="distribution-grid">
        {distributionTypes.map(type => (
          <DistributionCard
            key={type.key}
            title={type.title}
            data={type.data}
            color={type.color}
          />
        ))}
      </div>
    </div>
  )
}