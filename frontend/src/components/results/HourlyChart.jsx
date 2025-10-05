import React, { useMemo, useEffect, useState } from 'react'
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend,
  Filler,
  TimeScale
} from 'chart.js'
import { Line, Bar } from 'react-chartjs-2'

// Register Chart.js components
ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend,
  Filler,
  TimeScale
)

/**
 * Interactive Hourly Chart Component
 * Displays 24-hour temperature and precipitation charts with grids, tooltips, and interactivity
 * 
 * Props:
 * - hourly: Hourly weather data including time segments and data points
 */
export function HourlyChart({ hourly }) {
  const [windowWidth, setWindowWidth] = useState(window.innerWidth)

  // Provide fallback hourly data if undefined
  const safeHourly = hourly || {
    morning: { temperature: 0, precipitationChance: 0 },
    afternoon: { temperature: 0, precipitationChance: 0 },
    evening: { temperature: 0, precipitationChance: 0 },
    night: { temperature: 0, precipitationChance: 0 },
    dataPoints: []
  }

  const timeSegments = [
    { name: 'Morning', data: safeHourly.morning },
    { name: 'Afternoon', data: safeHourly.afternoon },
    { name: 'Evening', data: safeHourly.evening },
    { name: 'Night', data: safeHourly.night }
  ]

  // Handle window resize for responsive charts
  useEffect(() => {
    const handleResize = () => {
      setWindowWidth(window.innerWidth)
    }

    window.addEventListener('resize', handleResize)
    return () => window.removeEventListener('resize', handleResize)
  }, [])

  // Prepare chart data
  const chartData = useMemo(() => {
    // Sort data points by hour for proper chronological order
    const sortedDataPoints = [...safeHourly.dataPoints].sort((a, b) => {
      // Handle hour 0 (midnight) sorting
      const hourA = a.hour === 0 ? 24 : a.hour
      const hourB = b.hour === 0 ? 24 : b.hour
      return hourA - hourB
    })

    return {
      labels: sortedDataPoints.map(point => {
        // Format hour display with AM/PM
        const hour = point.hour === 0 ? 12 : point.hour > 12 ? point.hour - 12 : point.hour
        const ampm = point.hour < 12 || point.hour === 0 ? 'AM' : 'PM'
        return `${hour}:00 ${ampm}`
      }),
      temperatures: sortedDataPoints.map(point => point.temperature),
      precipitation: sortedDataPoints.map(point => point.precipitation || 0)
    }
  }, [safeHourly.dataPoints])

  // Temperature chart configuration
  const temperatureChartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    resizeDelay: 0,
    interaction: {
      mode: 'index',
      intersect: false,
    },
    plugins: {
      legend: {
        display: true,
        position: 'top',
        labels: {
          color: '#ecf0f1',
          font: {
            size: windowWidth < 480 ? 10 : 12,
            weight: '500'
          }
        }
      },
      tooltip: {
        backgroundColor: 'rgba(0, 0, 0, 0.8)',
        titleColor: '#ecf0f1',
        bodyColor: '#ecf0f1',
        borderColor: '#007bff',
        borderWidth: 1,
        cornerRadius: 8,
        displayColors: true,
        callbacks: {
          title: function(context) {
            return `Time: ${context[0].label}`
          },
          label: function(context) {
            return `Temperature: ${context.parsed.y}°C`
          }
        }
      }
    },
    scales: {
      x: {
        display: true,
        title: {
          display: true,
          text: 'Time of Day',
          color: '#bdc3c7',
          font: {
            size: windowWidth < 480 ? 10 : 12,
            weight: '500'
          }
        },
        grid: {
          color: 'rgba(255, 255, 255, 0.1)',
          lineWidth: 1
        },
        ticks: {
          color: '#bdc3c7',
          maxTicksLimit: windowWidth < 480 ? 4 : windowWidth < 768 ? 6 : 8,
          font: {
            size: windowWidth < 480 ? 8 : 10
          }
        }
      },
      y: {
        display: true,
        title: {
          display: true,
          text: 'Temperature (°C)',
          color: '#bdc3c7',
          font: {
            size: windowWidth < 480 ? 10 : 12,
            weight: '500'
          }
        },
        grid: {
          color: 'rgba(255, 255, 255, 0.1)',
          lineWidth: 1
        },
        ticks: {
          color: '#bdc3c7',
          font: {
            size: 10
          }
        }
      }
    }
  }

  // Precipitation chart configuration
  const precipitationChartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    resizeDelay: 0,
    interaction: {
      mode: 'index',
      intersect: false,
    },
    plugins: {
      legend: {
        display: true,
        position: 'top',
        labels: {
          color: '#ecf0f1',
          font: {
            size: windowWidth < 480 ? 10 : 12,
            weight: '500'
          }
        }
      },
      tooltip: {
        backgroundColor: 'rgba(0, 0, 0, 0.8)',
        titleColor: '#ecf0f1',
        bodyColor: '#ecf0f1',
        borderColor: '#3498db',
        borderWidth: 1,
        cornerRadius: 8,
        displayColors: true,
        callbacks: {
          title: function(context) {
            return `Time: ${context[0].label}`
          },
          label: function(context) {
            return `Precipitation: ${context.parsed.y} in`
          }
        }
      }
    },
    scales: {
      x: {
        display: true,
        title: {
          display: true,
          text: 'Time of Day',
          color: '#bdc3c7',
          font: {
            size: windowWidth < 480 ? 10 : 12,
            weight: '500'
          }
        },
        grid: {
          color: 'rgba(255, 255, 255, 0.1)',
          lineWidth: 1
        },
        ticks: {
          color: '#bdc3c7',
          maxTicksLimit: windowWidth < 480 ? 4 : windowWidth < 768 ? 6 : 8,
          font: {
            size: windowWidth < 480 ? 8 : 10
          }
        }
      },
      y: {
        display: true,
        title: {
          display: true,
          text: 'Precipitation (in)',
          color: '#bdc3c7',
          font: {
            size: windowWidth < 480 ? 10 : 12,
            weight: '500'
          }
        },
        grid: {
          color: 'rgba(255, 255, 255, 0.1)',
          lineWidth: 1
        },
        ticks: {
          color: '#bdc3c7',
          font: {
            size: 10
          }
        }
      }
    }
  }

  // Temperature line chart data
  const temperatureData = {
    labels: chartData.labels,
    datasets: [
      {
        label: 'Temperature',
        data: chartData.temperatures,
        borderColor: '#FF6B35',
        backgroundColor: 'rgba(255, 107, 53, 0.1)',
        borderWidth: 3,
        fill: true,
        tension: 0.4,
        pointBackgroundColor: '#FF6B35',
        pointBorderColor: '#ffffff',
        pointBorderWidth: 2,
        pointRadius: 5,
        pointHoverRadius: 8,
        pointHoverBackgroundColor: '#FF6B35',
        pointHoverBorderColor: '#ffffff',
        pointHoverBorderWidth: 3
      }
    ]
  }

  // Precipitation bar chart data
  const precipitationData = {
    labels: chartData.labels,
    datasets: [
      {
        label: 'Precipitation',
        data: chartData.precipitation,
        backgroundColor: 'rgba(52, 152, 219, 0.7)',
        borderColor: '#3498db',
        borderWidth: 1,
        borderRadius: 4,
        borderSkipped: false
      }
    ]
  }

  return (
    <div className="hourly-chart">
      <h3>Hourly Weather Analysis</h3>
      
      {/* Time segment summary cards */}
      <div className="time-segments">
        {timeSegments.map((segment, index) => (
          <div key={segment.name} className="time-segment">
            <div className="segment-name">{segment.name}</div>
            <div className="segment-data">
              <div className="segment-temp">
                <span className="temp-icon">🌡️</span>
                {segment.data.temperature}°C
              </div>
              <div className="segment-precip">
                <span className="precip-icon">💧</span>
                {segment.data.precipitationChance}% chance
              </div>
            </div>
          </div>
        ))}
      </div>
      
      {/* Interactive charts container */}
      <div className="charts-container">
        {/* Temperature chart */}
        <div className="chart-section">
          <div className="chart-header">
            <h4>24-Hour Temperature Trend</h4>
            <p className="chart-description">Interactive temperature chart with grid lines and data points</p>
          </div>
          <div className="chart-wrapper">
            <Line data={temperatureData} options={temperatureChartOptions} />
          </div>
        </div>
        
        {/* Precipitation chart */}
        <div className="chart-section">
          <div className="chart-header">
            <h4>24-Hour Precipitation</h4>
            <p className="chart-description">Precipitation levels throughout the day</p>
          </div>
          <div className="chart-wrapper">
            <Bar data={precipitationData} options={precipitationChartOptions} />
          </div>
        </div>
      </div>
    </div>
  )
}
