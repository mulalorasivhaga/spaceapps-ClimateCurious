/**
 * Mock Weather Data for Frontend Development
 * Provides realistic weather data for Honolulu, HI on July 4th
 * Matches the structure expected by the results components
 */

export const mockWeatherData = {
  // Daily summary data
  daily: {
    high: 29.8, // 85.6°F converted to °C
    low: 23.9,  // 75.1°F converted to °C
    precipitationChance: 17,
    typical: {
      precipitation: 0.3,
      humidity: 67,
      wind: 15.8
    }
  },

  // Weekly distribution data for "In a typical week" cards
  weeklyDistribution: {
    temperature: {
      above: {
        days: 1,
        threshold: 32, // 89°F converted to °C
        values: [34, 32] // 93°F and 89°F converted to °C
      },
      typical: {
        days: 5,
        average: 31 // 87°F converted to °C
      },
      below: {
        days: 1,
        threshold: 28, // 82°F converted to °C
        values: [28, 26] // 82°F and 79°F converted to °C
      }
    },
    precipitation: {
      above: {
        days: 1,
        threshold: 0,
        values: [2, 0]
      },
      typical: {
        days: 6,
        average: 0
      }
    },
    wind: {
      above: {
        days: 1,
        threshold: 21,
        values: [27, 21]
      },
      typical: {
        days: 5,
        average: 16
      },
      below: {
        days: 1,
        threshold: 10,
        values: [10, 7]
      }
    },
    humidity: {
      above: {
        days: 1,
        threshold: 75,
        values: [86, 75]
      },
      typical: {
        days: 5,
        average: 66
      },
      below: {
        days: 1,
        threshold: 60,
        values: [60, 53]
      }
    }
  },

  // Hourly data for the 24-hour chart
  hourly: {
    morning: {
      start: 6,
      end: 11,
      temperature: 27, // 80°F converted to °C
      precipitationChance: 3
    },
    afternoon: {
      start: 12,
      end: 16,
      temperature: 28, // 83°F converted to °C
      precipitationChance: 2
    },
    evening: {
      start: 17,
      end: 21,
      temperature: 26, // 78°F converted to °C
      precipitationChance: 3
    },
    night: {
      start: 22,
      end: 5,
      temperature: 24, // 76°F converted to °C
      precipitationChance: 3
    },
    // Detailed hourly data points for chart (converted from °F to °C)
    dataPoints: [
      { hour: 6, temperature: 27, precipitation: 0 },  // 80°F → 27°C
      { hour: 7, temperature: 27, precipitation: 0 },  // 80°F → 27°C
      { hour: 8, temperature: 27, precipitation: 0 },  // 81°F → 27°C
      { hour: 9, temperature: 27, precipitation: 0 },  // 81°F → 27°C
      { hour: 10, temperature: 28, precipitation: 0 }, // 82°F → 28°C
      { hour: 11, temperature: 28, precipitation: 0 }, // 82°F → 28°C
      { hour: 12, temperature: 28, precipitation: 0 }, // 83°F → 28°C
      { hour: 13, temperature: 29, precipitation: 0 }, // 84°F → 29°C
      { hour: 14, temperature: 29, precipitation: 0 }, // 84°F → 29°C
      { hour: 15, temperature: 29, precipitation: 0 }, // 85°F → 29°C
      { hour: 16, temperature: 29, precipitation: 0 }, // 85°F → 29°C
      { hour: 17, temperature: 29, precipitation: 0 }, // 84°F → 29°C
      { hour: 18, temperature: 28, precipitation: 0 }, // 83°F → 28°C
      { hour: 19, temperature: 28, precipitation: 0 }, // 82°F → 28°C
      { hour: 20, temperature: 27, precipitation: 0 }, // 81°F → 27°C
      { hour: 21, temperature: 27, precipitation: 0 }, // 80°F → 27°C
      { hour: 22, temperature: 26, precipitation: 0 }, // 79°F → 26°C
      { hour: 23, temperature: 26, precipitation: 0 }, // 78°F → 26°C
      { hour: 0, temperature: 25, precipitation: 0 },  // 77°F → 25°C
      { hour: 1, temperature: 24, precipitation: 0 },  // 76°F → 24°C
      { hour: 2, temperature: 24, precipitation: 0 },  // 76°F → 24°C
      { hour: 3, temperature: 24, precipitation: 0 },  // 76°F → 24°C
      { hour: 4, temperature: 24, precipitation: 0 },  // 76°F → 24°C
      { hour: 5, temperature: 25, precipitation: 0 }   // 77°F → 25°C
    ]
  },

  // Weather condition probability data - provided by backend automatically
  probability: {
    very_hot: 45,
    very_cold: 2,
    very_windy: 18,
    very_wet: 12,
    very_uncomfortable: 38
  },

  // All weather conditions with details (backend provides this data)
  allConditions: [
    {
      id: 'very_hot',
      name: 'Very Hot',
      description: 'Temperature above 32°C (90°F)',
      probability: 45,
      icon: '☀️',
      color: 'red'
    },
    {
      id: 'very_cold',
      name: 'Very Cold',
      description: 'Temperature below 0°C (32°F)',
      probability: 2,
      icon: '❄️',
      color: 'blue'
    },
    {
      id: 'very_windy',
      name: 'Very Windy',
      description: 'Wind speeds above 20 mph',
      probability: 18,
      icon: '💨',
      color: 'blue'
    },
    {
      id: 'very_wet',
      name: 'Very Wet',
      description: 'Precipitation above 0.5 inches',
      probability: 12,
      icon: '🌧️',
      color: 'blue'
    },
    {
      id: 'very_uncomfortable',
      name: 'Very Uncomfortable',
      description: 'High heat index or humidity',
      probability: 38,
      icon: '⚠️',
      color: 'orange'
    }
  ]
}

/**
 * Mock location search results
 */
export const mockLocationResults = [
  { name: 'Honolulu, HI', coordinates: { lat: 21.3099, lon: -157.8581 } },
  { name: 'Los Angeles, CA', coordinates: { lat: 34.0522, lon: -118.2437 } },
  { name: 'New York, NY', coordinates: { lat: 40.7128, lon: -74.0060 } },
  { name: 'Miami, FL', coordinates: { lat: 25.7617, lon: -80.1918 } },
  { name: 'Seattle, WA', coordinates: { lat: 47.6062, lon: -122.3321 } }
]
