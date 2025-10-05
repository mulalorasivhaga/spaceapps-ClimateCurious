import axios from 'axios'

/**
 * API service for Climate Curious application
 * Handles all HTTP requests to the backend API
 */

// Base API configuration using environment variables with fallbacks
const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000'
const API_TIMEOUT = parseInt(import.meta.env.VITE_API_TIMEOUT) || 30000

// Create axios instance with default configuration
const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: API_TIMEOUT,
  headers: {
    'Content-Type': 'application/json',
  },
})

// Request interceptor for adding auth tokens or other headers
apiClient.interceptors.request.use(
  (config) => {
    // Add any authentication tokens here if needed
    // const token = localStorage.getItem('authToken')
    // if (token) {
    //   config.headers.Authorization = `Bearer ${token}`
    // }
    
    console.log(`Making ${config.method?.toUpperCase()} request to: ${config.url}`)
    return config
  },
  (error) => {
    console.error('Request error:', error)
    return Promise.reject(error)
  }
)

// Response interceptor for handling errors globally
apiClient.interceptors.response.use(
  (response) => {
    return response
  },
  (error) => {
    console.error('API Error:', error.response?.data || error.message)
    
    // Handle specific error cases
    if (error.response?.status === 404) {
      console.error('Resource not found')
    } else if (error.response?.status === 500) {
      console.error('Server error')
    } else if (error.code === 'ECONNABORTED') {
      console.error('Request timeout')
    }
    
    return Promise.reject(error)
  }
)

/**
 * Weather Data API Service
 */
export const weatherAPI = {
  /**
   * Get weather probability data for a specific location and date
   * @param {Object} params - Query parameters
   * @param {number} params.lat - Latitude
   * @param {number} params.lon - Longitude
   * @param {string} params.date - Date in YYYY-MM-DD format
   * @param {Array} params.conditions - Array of weather conditions to check
   * @returns {Promise} API response
   */
  getWeatherProbability: async (params) => {
    try {
      const response = await apiClient.get('/api/weather/probability', {
        params: {
          lat: params.lat,
          lon: params.lon,
          date: params.date,
          conditions: params.conditions?.join(',')
        }
      })
      return response.data
    } catch (error) {
      console.error('Error fetching weather probability:', error)
      throw error
    }
  },

  /**
   * Get historical weather data for a location
   * @param {Object} params - Query parameters
   * @param {number} params.lat - Latitude
   * @param {number} params.lon - Longitude
   * @param {string} params.startDate - Start date in YYYY-MM-DD format
   * @param {string} params.endDate - End date in YYYY-MM-DD format
   * @returns {Promise} API response
   */
  getHistoricalWeather: async (params) => {
    try {
      const response = await apiClient.get('/api/weather/historical', {
        params: {
          lat: params.lat,
          lon: params.lon,
          start_date: params.startDate,
          end_date: params.endDate
        }
      })
      return response.data
    } catch (error) {
      console.error('Error fetching historical weather:', error)
      throw error
    }
  },

  /**
   * Get available weather conditions
   * @returns {Promise} API response
   */
  getAvailableConditions: async () => {
    try {
      const response = await apiClient.get('/api/weather/conditions')
      return response.data
    } catch (error) {
      console.error('Error fetching available conditions:', error)
      throw error
    }
  },

  /**
   * Predict weather for a specific location and date using machine learning model
   * @param {Object} params - Query parameters
   * @param {number} params.lat - Latitude
   * @param {number} params.lon - Longitude
   * @param {string} params.date - Target date in YYYY-MM-DD format
   * @param {number} params.yearsBack - Number of years of historical data to use for training
   * @returns {Promise} API response
   */
  predictWeather: async (params) => {
    try {
      const response = await apiClient.get('/api/weather/predict', {
        params: {
          lat: params.lat,
          lon: params.lon,
          date: params.date,
          years_back: params.yearsBack || 5
        }
      })
      return response.data
    } catch (error) {
      console.error('Error predicting weather:', error)
      throw error
    }
  },

  /**
   * Get status information about the weather prediction model
   * @returns {Promise} API response
   */
  getPredictionModelStatus: async () => {
    try {
      const response = await apiClient.get('/api/weather/prediction/status')
      return response.data
    } catch (error) {
      console.error('Error fetching prediction model status:', error)
      throw error
    }
  }
}

/**
 * Location API Service
 */
export const locationAPI = {
  /**
   * Get location information by coordinates
   * @param {number} lat - Latitude
   * @param {number} lon - Longitude
   * @returns {Promise} API response
   */
  getLocationInfo: async (lat, lon) => {
    try {
      const response = await apiClient.get('/api/location/info', {
        params: { lat, lon }
      })
      return response.data
    } catch (error) {
      console.error('Error fetching location info:', error)
      throw error
    }
  },

  /**
   * Search for locations by name
   * @param {string} query - Search query
   * @returns {Promise} API response
   */
  searchLocations: async (query) => {
    try {
      const response = await apiClient.get('/api/location/search', {
        params: { q: query }
      })
      return response.data
    } catch (error) {
      console.error('Error searching locations:', error)
      throw error
    }
  }
}

/**
 * Data Export API Service
 */
export const exportAPI = {
  /**
   * Export weather data as CSV
   * @param {Object} params - Export parameters
   * @returns {Promise} Blob response
   */
  exportCSV: async (params) => {
    try {
      const response = await apiClient.get('/api/export/csv', {
        params,
        responseType: 'blob'
      })
      return response.data
    } catch (error) {
      console.error('Error exporting CSV:', error)
      throw error
    }
  },

  /**
   * Export weather data as JSON
   * @param {Object} params - Export parameters
   * @returns {Promise} API response
   */
  exportJSON: async (params) => {
    try {
      const response = await apiClient.get('/api/export/json', {
        params
      })
      return response.data
    } catch (error) {
      console.error('Error exporting JSON:', error)
      throw error
    }
  }
}

// Export the configured axios instance for custom requests
export default apiClient
