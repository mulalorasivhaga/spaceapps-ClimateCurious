/**
 * Geocoding Service
 * Handles reverse geocoding (coordinates to address) and forward geocoding (address to coordinates)
 * Enhanced with improved search accuracy and multiple fallback strategies
 */

// Environment configuration
const GEOCODING_CONFIG = {
  API_URL: import.meta.env.VITE_GEOCODING_API_URL,
  USER_AGENT: import.meta.env.VITE_GEOCODING_USER_AGENT,
  SEARCH_LIMIT: parseInt(import.meta.env.VITE_GEOCODING_SEARCH_LIMIT) || 8,
  // Enhanced search parameters for better accuracy
  PREFERRED_RESULT_TYPES: ['house', 'building', 'address', 'amenity', 'tourism', 'place'],
  MIN_IMPORTANCE_THRESHOLD: 0.1
}

/**
 * Preprocess search query to improve accuracy
 * @param {string} query - Original search query
 * @returns {Object} Processed queries for different search strategies
 */
const preprocessQuery = (query) => {
  if (!query || query.length < 2) return null
  
  const trimmed = query.trim()
  
  // Create multiple search variations for better coverage
  const queries = {
    original: trimmed,
    // Remove common words that might interfere with search
    cleaned: trimmed.replace(/\b(the|of|in|at|on|near|close to)\b/gi, '').trim(),
    // Add quotes for exact phrase matching
    quoted: `"${trimmed}"`,
    // For partial matches
    partial: trimmed.split(' ').slice(0, -1).join(' ')
  }
  
  return queries
}

/**
 * Execute multiple search strategies and combine results
 * @param {Object} queries - Processed query variations
 * @param {number} limit - Maximum results per strategy
 * @returns {Promise<Array>} Combined and deduplicated results
 */
const executeMultiStrategySearch = async (queries, limit) => {
  const searchStrategies = [
    // Strategy 1: Original query with enhanced parameters
    () => searchNominatim(queries.original, limit, {
      addressdetails: 1,
      extratags: 1,
      namedetails: 1,
      dedupe: 1
    }),
    
    // Strategy 2: Cleaned query if different from original
    ...(queries.cleaned !== queries.original ? [() => searchNominatim(queries.cleaned, limit, {
      addressdetails: 1,
      extratags: 1,
      namedetails: 1,
      dedupe: 1
    })] : []),
    
    // Strategy 3: Quoted exact phrase search
    () => searchNominatim(queries.quoted, Math.ceil(limit / 2), {
      addressdetails: 1,
      extratags: 1,
      namedetails: 1,
      dedupe: 1
    }),
    
    // Strategy 4: Fuzzy search with relaxed parameters
    () => searchNominatim(queries.original, limit, {
      addressdetails: 1,
      extratags: 1,
      namedetails: 1,
      dedupe: 1,
      fuzzy: 1
    })
  ]
  
  // Execute all strategies concurrently
  const results = await Promise.allSettled(
    searchStrategies.map(strategy => strategy())
  )
  
  // Combine successful results
  const combinedResults = []
  results.forEach(result => {
    if (result.status === 'fulfilled' && Array.isArray(result.value)) {
      combinedResults.push(...result.value)
    }
  })
  
  // Deduplicate and rank results
  return rankAndDeduplicateResults(combinedResults, queries.original)
}

/**
 * Search Nominatim API with specific parameters
 * @param {string} query - Search query
 * @param {number} limit - Result limit
 * @param {Object} params - Additional API parameters
 * @returns {Promise<Array>} Raw API results
 */
const searchNominatim = async (query, limit, params = {}) => {
  const baseParams = {
    format: 'json',
    q: encodeURIComponent(query),
    limit,
    ...params
  }
  
  const queryString = Object.entries(baseParams)
    .map(([key, value]) => `${key}=${value}`)
    .join('&')
  
  const response = await fetch(
    `${GEOCODING_CONFIG.API_URL}/search?${queryString}`,
    {
      headers: {
        'User-Agent': GEOCODING_CONFIG.USER_AGENT
      }
    }
  )
  
  if (!response.ok) {
    throw new Error(`HTTP error! status: ${response.status}`)
  }
  
  const data = await response.json()
  return Array.isArray(data) ? data : []
}

/**
 * Rank and deduplicate search results
 * @param {Array} results - Combined search results
 * @param {string} originalQuery - Original search query
 * @returns {Array} Ranked and deduplicated results
 */
const rankAndDeduplicateResults = (results, originalQuery) => {
  // Deduplicate by place_id
  const seen = new Set()
  const uniqueResults = results.filter(result => {
    if (!result.place_id || seen.has(result.place_id)) {
      return false
    }
    seen.add(result.place_id)
    return true
  })
  
  // Score and rank results
  const scoredResults = uniqueResults.map(result => ({
    ...result,
    relevanceScore: calculateRelevanceScore(result, originalQuery)
  }))
  
  // Sort by relevance score, then by importance
  return scoredResults.sort((a, b) => {
    if (Math.abs(a.relevanceScore - b.relevanceScore) > 0.1) {
      return b.relevanceScore - a.relevanceScore
    }
    return (b.importance || 0) - (a.importance || 0)
  })
}

/**
 * Calculate relevance score for search result
 * @param {Object} result - Nominatim search result
 * @param {string} query - Original search query
 * @returns {number} Relevance score (0-1)
 */
const calculateRelevanceScore = (result, query) => {
  const queryLower = query.toLowerCase()
  const displayName = (result.display_name || '').toLowerCase()
  const address = result.address || {}
  
  let score = 0
  
  // Exact match in display name
  if (displayName.includes(queryLower)) {
    score += 0.8
  }
  
  // Partial word matches
  const queryWords = queryLower.split(/\s+/)
  let matchedWords = 0
  queryWords.forEach(word => {
    if (word.length > 2 && displayName.includes(word)) {
      matchedWords++
    }
  })
  score += (matchedWords / queryWords.length) * 0.6
  
  // Address component matches
  const addressComponents = [
    address.house_number,
    address.road,
    address.city,
    address.town,
    address.municipality,
    address.state,
    address.country
  ].filter(Boolean).map(comp => comp.toLowerCase())
  
  addressComponents.forEach(component => {
    if (component.includes(queryLower)) {
      score += 0.3
    }
  })
  
  // Boost score for specific location types
  const type = result.type || ''
  if (GEOCODING_CONFIG.PREFERRED_RESULT_TYPES.includes(type)) {
    score += 0.2
  }
  
  // Boost score for higher importance
  const importance = result.importance || 0
  score += Math.min(importance * 0.3, 0.3)
  
  return Math.min(score, 1.0)
}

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
      `${GEOCODING_CONFIG.API_URL}/reverse?format=json&lat=${lat}&lon=${lon}&addressdetails=1&zoom=18`,
      {
        headers: {
          'User-Agent': GEOCODING_CONFIG.USER_AGENT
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
    const queries = preprocessQuery(address)
    if (!queries) {
      throw new Error('Invalid address')
    }
    
    // Use enhanced search with fallback
    const results = await executeMultiStrategySearch(queries, 3)
    
    if (results.length === 0) {
      throw new Error('Address not found')
    }
    
    const result = results[0]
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
 * Enhanced forward geocoding with multiple results for autocomplete
 * @param {string} query - Search query
 * @param {number} limit - Maximum number of results to return
 * @returns {Promise<Array>} Array of location objects with enhanced formatting
 */
export const searchLocations = async (query, limit = GEOCODING_CONFIG.SEARCH_LIMIT) => {
  try {
    const queries = preprocessQuery(query)
    if (!queries) {
      return []
    }
    
    // Execute multi-strategy search
    const results = await executeMultiStrategySearch(queries, limit)
    
    if (results.length === 0) {
      return []
    }
    
    // Process and enhance results
    return results.map(result => ({
      lat: parseFloat(result.lat),
      lon: parseFloat(result.lon),
      address: formatAddress(result),
      displayName: result.display_name,
      type: getLocationType(result),
      importance: result.importance || 0,
      relevanceScore: result.relevanceScore || 0,
      boundingbox: result.boundingbox,
      originalResult: result
    }))
    
  } catch (error) {
    console.error('Location search error:', error)
    return []
  }
}

/**
 * Determine location type from Nominatim result
 * @param {Object} result - Nominatim API response
 * @returns {string} Location type indicator
 */
const getLocationType = (result) => {
  const type = result.type || result.class || ''
  const address = result.address || {}
  
  // Determine primary type based on result data
  if (result.place_id && address.house_number) return 'address'
  if (type === 'amenity') return 'landmark'
  if (type === 'tourism') return 'attraction'
  if (address.city || address.town || type === 'city') return 'city'
  if (address.village || address.hamlet) return 'village'
  if (address.state || address.region) return 'region'
  if (address.country) return 'country'
  
  return 'location'
}

/**
 * Format address from Nominatim response with enhanced formatting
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
 * Create a more user-friendly location display name
 * @param {Object} location - Location object from searchLocations
 * @returns {Object} Enhanced location object with better display formatting
 */
export const enhanceLocationDisplay = (location) => {
  const { type, address, displayName, relevanceScore } = location
  
  // Create a shorter, more readable display name
  let shortName = address
  if (displayName) {
    const parts = displayName.split(', ')
    if (parts.length > 3) {
      shortName = parts.slice(0, 3).join(', ')
    }
  }
  
  // Add relevance indicator for high-quality matches
  const isHighRelevance = relevanceScore > 0.7
  const relevanceIndicator = isHighRelevance ? '✨' : ''
  
  return {
    ...location,
    shortName,
    relevanceIndicator,
    searchText: `${shortName} ${relevanceIndicator}`.trim(),
    isHighRelevance
  }
}

/**
 * Search for locations with fallback to alternative services
 * @param {string} query - Search query
 * @param {number} limit - Maximum results
 * @returns {Promise<Array>} Enhanced search results
 */
export const searchLocationsWithFallback = async (query, limit = GEOCODING_CONFIG.SEARCH_LIMIT) => {
  try {
    // Primary search using enhanced Nominatim
    const results = await searchLocations(query, limit)
    
    // If no results or poor quality results, try alternative strategies
    if (results.length === 0 || results.every(r => r.relevanceScore < 0.3)) {
      console.log('Primary search yielded poor results, trying alternative strategies...')
      
      // Try with different query variations
      const alternativeQueries = [
        query + ' city',
        query + ' town',
        query + ' address',
        query.replace(/\s+/g, '+'), // Replace spaces with +
        query.split(' ').slice(0, Math.ceil(query.split(' ').length / 2)).join(' ') // First half of query
      ]
      
      for (const altQuery of alternativeQueries) {
        const altResults = await searchLocations(altQuery, Math.ceil(limit / 2))
        if (altResults.length > 0 && altResults.some(r => r.relevanceScore > 0.3)) {
          return [...results, ...altResults].slice(0, limit)
        }
      }
    }
    
    return results
  } catch (error) {
    console.error('Search with fallback error:', error)
    return []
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
