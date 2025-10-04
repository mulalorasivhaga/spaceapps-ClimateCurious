import React, { useState, useEffect } from 'react'
import { forwardGeocode, debounce } from '../../services/geocoding'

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

  // Debounced search function
  const debouncedSearch = debounce(async (query) => {
    if (query.length < 3) {
      setSearchResults([])
      setShowResults(false)
      return
    }

    setIsSearching(true)
    try {
      const result = await forwardGeocode(query)
      setSearchResults([result])
      setShowResults(true)
    } catch (error) {
      console.error('Location search error:', error)
      setSearchResults([])
      setShowResults(false)
    } finally {
      setIsSearching(false)
    }
  }, 500)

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
    if (onLocationSelect) {
      onLocationSelect({ lat: location.lat, lon: location.lon }, location.address)
    }
  }

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (!event.target.closest('.location-selector')) {
        setShowResults(false)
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
              key={index}
              className="location-option"
              onClick={() => handleLocationSelect(result)}
            >
              <span className="location-address">{result.address}</span>
              <span className="location-coordinates">
                {result.lat.toFixed(4)}, {result.lon.toFixed(4)}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
