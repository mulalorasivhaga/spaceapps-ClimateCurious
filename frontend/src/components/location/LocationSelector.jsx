import React, { useState, useEffect } from 'react'
import { searchLocationsWithFallback, enhanceLocationDisplay, debounce } from '../../services/geocoding'

/**
 * Location Selector Component
 * Reusable location search input with search icon and geocoding
 * 
 * Props:
 * - value: Current location value (address)
 * - onChange: Callback for value changes
 * - onLocationSelect: Callback when location is selected with coordinates
 * - placeholder: Input placeholder text
 * - disabled: Disabled state
 */
export function LocationSelector({ value, onChange, onLocationSelect, placeholder, disabled = false }) {
  const [searchResults, setSearchResults] = useState([])
  const [showResults, setShowResults] = useState(false)
  const [isSearching, setIsSearching] = useState(false)
  const [selectedIndex, setSelectedIndex] = useState(-1)

  // Debounced search function with enhanced results and fallback strategies
  const debouncedSearch = debounce(async (query) => {
    if (query.length < 2) {
      setSearchResults([])
      setShowResults(false)
      setSelectedIndex(-1)
      return
    }

    setIsSearching(true)
    try {
      const results = await searchLocationsWithFallback(query)
      const enhancedResults = results.map(enhanceLocationDisplay)
      setSearchResults(enhancedResults)
      setShowResults(enhancedResults.length > 0)
      setSelectedIndex(-1)
    } catch (error) {
      console.error('Location search error:', error)
      setSearchResults([])
      setShowResults(false)
      setSelectedIndex(-1)
    } finally {
      setIsSearching(false)
    }
  }, 300)

  // Handle input change
  const handleInputChange = (newValue) => {
    onChange(newValue)
    if (newValue !== value) {
      debouncedSearch(newValue)
    }
  }

  // Handle location selection from dropdown
  const handleLocationSelect = (location) => {
    onChange(location.address)
    setShowResults(false)
    setSelectedIndex(-1)
    if (onLocationSelect) {
      onLocationSelect({ lat: location.lat, lon: location.lon }, location.address)
    }
  }

  // Handle keyboard navigation
  const handleKeyDown = (e) => {
    if (!showResults || searchResults.length === 0) return

    switch (e.key) {
      case 'ArrowDown':
        e.preventDefault()
        setSelectedIndex(prev => 
          prev < searchResults.length - 1 ? prev + 1 : 0
        )
        break
      case 'ArrowUp':
        e.preventDefault()
        setSelectedIndex(prev => 
          prev > 0 ? prev - 1 : searchResults.length - 1
        )
        break
      case 'Enter':
        e.preventDefault()
        if (selectedIndex >= 0 && selectedIndex < searchResults.length) {
          handleLocationSelect(searchResults[selectedIndex])
        }
        break
      case 'Escape':
        setShowResults(false)
        setSelectedIndex(-1)
        break
    }
  }

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (!event.target.closest('.location-selector')) {
        setShowResults(false)
        setSelectedIndex(-1)
      }
    }

    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  return (
    <div className="location-selector">
      <div className="location-input-container">
        <span className="search-icon">🔍</span>
        <input
          type="text"
          className="location-input"
          value={value}
          onChange={(e) => handleInputChange(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder={placeholder || "Search for a location..."}
          disabled={disabled}
          autoComplete="off"
        />
        {isSearching && (
          <div className="search-loading">
            <div className="loading-spinner-small"></div>
          </div>
        )}
      </div>
      
      {/* Search results dropdown */}
      {showResults && searchResults.length > 0 && (
        <div className="location-dropdown">
          {searchResults.map((result, index) => (
            <div
              key={`${result.lat}-${result.lon}-${index}`}
              className={`location-option ${index === selectedIndex ? 'selected' : ''} ${result.isHighRelevance ? 'high-relevance' : ''}`}
              onClick={() => handleLocationSelect(result)}
              onMouseEnter={() => setSelectedIndex(index)}
            >
              <div className="location-main">
                <span className="location-name">{result.shortName}</span>
                {result.relevanceIndicator && (
                  <span className="relevance-indicator">{result.relevanceIndicator}</span>
                )}
              </div>
              <div className="location-details">
                <span className="location-type-text">{result.type}</span>
                <span className="location-coordinates">
                  {result.lat.toFixed(4)}, {result.lon.toFixed(4)}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
