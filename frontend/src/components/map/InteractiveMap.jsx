import React, { useEffect, useState } from 'react'
import { MapContainer, TileLayer, Marker, Popup, useMapEvents, useMap } from 'react-leaflet'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import { reverseGeocode } from '../../services/geocoding'

/**
 * Map Event Handler Component
 * Handles map click events and updates location with reverse geocoding
 */
function MapClickHandler({ onLocationSelect }) {
  useMapEvents({
    click: async (e) => {
      const { lat, lng } = e.latlng
      const coordinates = { lat, lon: lng }
      
      try {
        // Get formatted address from coordinates
        const address = await reverseGeocode(lat, lng)
        onLocationSelect(coordinates, address)
      } catch (error) {
        console.error('Error getting address:', error)
        // Fallback to user-friendly format if geocoding fails
        onLocationSelect(coordinates, `Selected Location (${lat.toFixed(4)}, ${lng.toFixed(4)})`)
      }
    }
  })
  return null
}

/**
 * Location Control Component
 * Adds a custom control to locate user's position
 */
function LocationControl({ onLocationFound, onLocationError }) {
  const map = useMap()

  const locateUser = async () => {
    if (!navigator.geolocation) {
      onLocationError('Geolocation is not supported by this browser.')
      return
    }

    // Show loading state
    const loadingToast = L.control({ position: 'topright' })
    loadingToast.onAdd = function() {
      const div = L.DomUtil.create('div', 'location-loading')
      div.innerHTML = '<div class="location-spinner">🔍 Locating...</div>'
      return div
    }
    loadingToast.addTo(map)

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const { latitude, longitude } = position.coords
        const accuracy = position.coords.accuracy

        // Remove loading toast
        map.removeControl(loadingToast)

        // Center map on user location
        map.setView([latitude, longitude], 15)
        
        // Add user location marker
        const userLocationMarker = L.circle([latitude, longitude], {
          color: '#007bff',
          fillColor: '#007bff',
          fillOpacity: 0.2,
          radius: accuracy
        }).addTo(map)

        const userLocationIcon = L.marker([latitude, longitude], {
          icon: L.divIcon({
            className: 'user-location-icon',
            html: '<div class="user-location-marker">📍</div>',
            iconSize: [30, 30],
            iconAnchor: [15, 15]
          })
        }).addTo(map)

        // Get address for user location
        try {
          const address = await reverseGeocode(latitude, longitude)
          userLocationIcon.bindPopup(`
            <div class="user-location-popup">
              <strong>Your Location</strong><br>
              ${address}<br>
              <small>Accuracy: ${Math.round(accuracy)}m</small>
            </div>
          `).openPopup()
          
          // Call the location found callback with address
          onLocationFound({ lat: latitude, lon: longitude }, address)
        } catch (error) {
          console.error('Error getting address for user location:', error)
          userLocationIcon.bindPopup(`
            <div class="user-location-popup">
              <strong>Your Location</strong><br>
              ${latitude.toFixed(4)}, ${longitude.toFixed(4)}<br>
              <small>Accuracy: ${Math.round(accuracy)}m</small>
            </div>
          `).openPopup()
          
          // Call the location found callback with coordinates
          onLocationFound({ lat: latitude, lon: longitude }, `Your Location (${latitude.toFixed(4)}, ${longitude.toFixed(4)})`)
        }

        // Clean up markers when map is clicked
        const cleanup = () => {
          map.removeLayer(userLocationMarker)
          map.removeLayer(userLocationIcon)
          map.off('click', cleanup)
        }
        map.on('click', cleanup)

        onLocationFound({ lat: latitude, lon: longitude }, `Your Location (${latitude.toFixed(4)}, ${longitude.toFixed(4)})`)
      },
      (error) => {
        // Remove loading toast
        map.removeControl(loadingToast)

        let errorMessage = 'Unable to retrieve your location.'
        switch (error.code) {
          case error.PERMISSION_DENIED:
            errorMessage = 'Location access denied. Please enable location permissions.'
            break
          case error.POSITION_UNAVAILABLE:
            errorMessage = 'Location information is unavailable.'
            break
          case error.TIMEOUT:
            errorMessage = 'Location request timed out.'
            break
        }
        onLocationError(errorMessage)
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 300000 // 5 minutes
      }
    )
  }

  useEffect(() => {
    // Create custom control
    const locationControl = L.control({ position: 'topleft' })
    
    locationControl.onAdd = function() {
      const div = L.DomUtil.create('div', 'leaflet-bar leaflet-control leaflet-control-custom')
      div.innerHTML = '<button class="location-control-btn" title="Locate me">📍</button>'
      div.style.backgroundColor = 'white'
      div.style.border = '2px solid #ccc'
      div.style.borderRadius = '4px'
      div.style.cursor = 'pointer'
      div.style.padding = '8px'
      div.style.margin = '10px'
      
      L.DomEvent.on(div, 'click', L.DomEvent.stopPropagation)
      L.DomEvent.on(div, 'click', locateUser)
      
      return div
    }
    
    locationControl.addTo(map)

    return () => {
      map.removeControl(locationControl)
    }
  }, [map, onLocationFound, onLocationError])

  return null
}

/**
 * Interactive Map Component using Leaflet
 * Reusable map component for location selection with proper geographic accuracy
 * 
 * Props:
 * - coordinates: Current selected coordinates
 * - onLocationSelect: Callback for location selection
 */
export function InteractiveMap({ coordinates, onLocationSelect }) {
  const [mapCenter, setMapCenter] = useState([-33.9322, 18.6259]) // Default coordinates
  const [mapZoom, setMapZoom] = useState(15) // Increased zoom level
  const [locationError, setLocationError] = useState(null)

  // Update map center when coordinates change
  useEffect(() => {
    if (coordinates) {
      setMapCenter([coordinates.lat, coordinates.lon])
      setMapZoom(15) // Zoom in when location is selected
    } else {
      setMapCenter([-33.925117, 18.633957]) // Reset to default coordinates
      setMapZoom(15) // Keep zoom level when resetting
    }
  }, [coordinates])

  // Fix for default markers in Leaflet with Webpack/Vite
  useEffect(() => {
    delete L.Icon.Default.prototype._getIconUrl
    L.Icon.Default.mergeOptions({
      iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png',
      iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png',
      shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png',
    })
  }, [])

  /**
   * Handle successful location detection
   * @param {Object} coords - User coordinates
   * @param {string} locationName - Location description
   */
  const handleLocationFound = (coords, locationName) => {
    setLocationError(null)
    onLocationSelect(coords, locationName)
  }

  /**
   * Handle location detection errors
   * @param {string} error - Error message
   */
  const handleLocationError = (error) => {
    setLocationError(error)
    console.warn('Geolocation error:', error)
  }

  return (
    <div className="interactive-map">
      <div className="map-container">
        {/* Map label */}
        <div className="map-label">
          <h3>Location Selector</h3>
        </div>
        
        <div className="map-instructions">
          <span className="map-pin">📍</span>
          <p>Click on the map or use the locate button to select a location</p>
        </div>
        
        {/* Location error message */}
        {locationError && (
          <div className="location-error">
            <span className="error-icon">⚠️</span>
            <span className="error-message">{locationError}</span>
            <button 
              className="error-dismiss" 
              onClick={() => setLocationError(null)}
              title="Dismiss"
            >
              ×
            </button>
          </div>
        )}
        
        <MapContainer
          center={mapCenter}
          zoom={mapZoom}
          style={{ height: '100%', width: '100%', borderRadius: '12px' }}
          className="leaflet-map"
        >
          {/* OpenStreetMap tiles */}
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          
          {/* Map click handler */}
          <MapClickHandler onLocationSelect={onLocationSelect} />
          
          {/* Location control for geolocation */}
          <LocationControl 
            onLocationFound={handleLocationFound}
            onLocationError={handleLocationError}
          />
          
          {/* Marker for selected location */}
          {coordinates && (
            <Marker position={[coordinates.lat, coordinates.lon]}>
              <Popup>
                <div className="selected-location-popup">
                  <strong>Selected Location</strong><br />
                  <span className="coordinates">
                    {coordinates.lat.toFixed(4)}, {coordinates.lon.toFixed(4)}
                  </span>
                </div>
              </Popup>
            </Marker>
          )}
        </MapContainer>
      </div>
    </div>
  )
}
