import React, { useMemo, useState, useEffect } from 'react'
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend
} from 'chart.js'
import { Bar } from 'react-chartjs-2'

// Register Chart.js components
ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend
)

/**
 * Precipitation Chart Component
 * Displays 24-hour precipitation chart
 * 
 * Based on the wireframe design, this component shows:
 * - 24-hour precipitation levels visualization
 * - Bar chart showing precipitation throughout the day
 * 
 * Props:
 * - hourly: Hourly weather data including data points for precipitation
 */
export function PrecipitationChart({ hourly }) {
  const [windowWidth, setWindowWidth] = useState(window.innerWidth)

  // Provide fallback hourly data if undefined
  const safeHourly = hourly || {
    dataPoints: Array.from({ length: 24 }, (_, hour) => ({
      hour,
      precipitation: Math.random() * 0.3
    }))
  }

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
      return a.hour - b.hour
    })

    return {
      labels: sortedDataPoints.map(point => {
        // Format hour display with AM/PM
        const hour = point.hour === 0 ? 12 : point.hour > 12 ? point.hour - 12 : point.hour
        const ampm = point.hour < 12 || point.hour === 0 ? 'AM' : 'PM'
        return `${hour}:00 ${ampm}`
      }),
      precipitation: sortedDataPoints.map(point => point.precipitation || 0)
    }
  }, [safeHourly.dataPoints])

  // Chart configuration
  const chartOptions = {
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
            return `Precipitation: ${context.parsed.y.toFixed(2)} in`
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

  // Chart data
  const data = {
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
    <div className="precipitation-chart">
      <div className="chart-header">
        <h3>24-Hour Precipitation</h3>
        <p className="chart-description">Precipitation levels throughout the day</p>
      </div>
      <div className="chart-wrapper">
        <Bar data={data} options={chartOptions} />
      </div>
    </div>
  )
}


