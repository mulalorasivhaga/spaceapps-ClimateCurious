/**
 * Geocoding Service
 * Handles reverse geocoding (coordinates to address) and forward geocoding (address to coordinates)
 */

/**
 * Reverse geocoding - convert coordinates to address
 * @param {number} lat - Latitude
 * @param {number} lon - Longitude
 * @returns {Promise<string>} Formatted address
 */
export const reverseGeocode = async (lat, lon) => {
  try {
    // Using OpenStreetMap Nominatim API (free, no API key required)
    const response = await fetch(
      `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lon}&addressdetails=1&zoom=18`,
      {
        headers: {
          'User-Agent': 'ClimateCurious/1.0'
        }
      }
    )
    
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`)
    }
    
    const data = await response.json()
    
    if (data.error) {
      throw new Error(data.error)
    }
    
    // Format the address
    return formatAddress(data)
  } catch (error) {
    console.error('Reverse geocoding error:', error)
    // Fallback to a more user-friendly format
    return `Location (${lat.toFixed(4)}, ${lon.toFixed(4)})`
  }
}

/**
 * Forward geocoding - convert address to coordinates
 * @param {string} address - Address to search for
 * @returns {Promise<Object>} Object with lat, lon and formatted address
 */
export const forwardGeocode = async (address) => {
  try {
    // Using OpenStreetMap Nominatim API
    const response = await fetch(
      `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(address)}&limit=1&addressdetails=1`,
      {
        headers: {
          'User-Agent': 'ClimateCurious/1.0'
        }
      }
    )
    
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`)
    }
    
    const data = await response.json()
    
    if (!data || data.length === 0) {
      throw new Error('Address not found')
    }
    
    const result = data[0]
    return {
      lat: parseFloat(result.lat),
      lon: parseFloat(result.lon),
      address: formatAddress(result)
    }
  } catch (error) {
    console.error('Forward geocoding error:', error)
    throw error
  }
}

/**
 * Format address from Nominatim response
 * @param {Object} data - Nominatim API response
 * @returns {string} Formatted address
 */
const formatAddress = (data) => {
  const address = data.address || {}
  
  // Build address components in order of preference
  const components = []
  
  // House number and street
  if (address.house_number && address.road) {
    components.push(`${address.house_number} ${address.road}`)
  } else if (address.road) {
    components.push(address.road)
  }
  
  // Suburb or village
  if (address.suburb) {
    components.push(address.suburb)
  } else if (address.village) {
    components.push(address.village)
  }
  
  // City or town
  if (address.city) {
    components.push(address.city)
  } else if (address.town) {
    components.push(address.town)
  } else if (address.municipality) {
    components.push(address.municipality)
  }
  
  // State or region
  if (address.state) {
    components.push(address.state)
  } else if (address.region) {
    components.push(address.region)
  }
  
  // Country
  if (address.country) {
    components.push(address.country)
  }
  
  // Return formatted address or fallback to display name
  if (components.length > 0) {
    return components.join(', ')
  } else if (data.display_name) {
    // Fallback to full display name if components are missing
    const displayParts = data.display_name.split(', ')
    // Take first 3-4 meaningful parts to avoid overly long addresses
    return displayParts.slice(0, Math.min(4, displayParts.length)).join(', ')
  } else {
    // Last resort fallback
    return 'Unknown Location'
  }
}

/**
 * Debounce function to limit API calls
 * @param {Function} func - Function to debounce
 * @param {number} wait - Wait time in milliseconds
 * @returns {Function} Debounced function
 */
export const debounce = (func, wait) => {
  let timeout
  return function executedFunction(...args) {
    const later = () => {
      clearTimeout(timeout)
      func(...args)
    }
    clearTimeout(timeout)
    timeout = setTimeout(later, wait)
  }
}
