import React from 'react'
import { DistributionCard } from './DistributionCard'

/**
 * Weekly Distribution Component
 * Displays four cards showing typical weekly weather distributions
 * 
 * Props:
 * - distribution: Weekly distribution data for all weather parameters
 */
export function WeeklyDistribution({ distribution }) {
  const distributionTypes = [
    {
      key: 'temperature',
      title: 'Temperature',
      data: distribution.temperature,
      color: 'orange'
    },
    {
      key: 'precipitation',
      title: 'Precipitation',
      data: distribution.precipitation,
      color: 'blue'
    },
    {
      key: 'wind',
      title: 'Wind',
      data: distribution.wind,
      color: 'purple'
    },
    {
      key: 'humidity',
      title: 'Humidity',
      data: distribution.humidity,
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
