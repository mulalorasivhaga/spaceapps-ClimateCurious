import React, { useMemo, useState, useEffect } from 'react'
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler
} from 'chart.js'
import { Line } from 'react-chartjs-2'

// Register Chart.js components
ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler
)

/**
 * Temperature Trend Chart Component
 * Displays 24-hour temperature trend chart
 * 
 * Based on the wireframe design, this component shows:
 * - 24-hour temperature trend visualization
 * - Interactive chart with grid lines and data points
 * 
 * Props:
 * - hourly: Hourly weather data including data points for temperature
 */
export function TemperatureTrendChart({ hourly }) {
  const [windowWidth, setWindowWidth] = useState(window.innerWidth)

  // Provide fallback hourly data if undefined
  const safeHourly = hourly || {
    dataPoints: Array.from({ length: 24 }, (_, hour) => ({
      hour,
      temperature: 20 + Math.sin(hour * Math.PI / 12) * 5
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
      temperatures: sortedDataPoints.map(point => point.temperature)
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
        borderColor: '#FF6B35',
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

  // Chart data
  const data = {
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

  return (
    <div className="temperature-trend-chart">
      <div className="chart-header">
        <h3>24-Hour Temperature Trend</h3>
        <p className="chart-description">Interactive temperature chart with grid lines and data points</p>
      </div>
      <div className="chart-wrapper">
        <Line data={data} options={chartOptions} />
      </div>
    </div>
  )
}


