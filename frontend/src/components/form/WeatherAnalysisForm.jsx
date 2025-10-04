import React from 'react'
import { LocationSelector } from '../location/LocationSelector'
import { DateSelector } from '../date/DateSelector'
import { InteractiveMap } from '../map/InteractiveMap'

/**
 * Weather Analysis Form Component
 * Simplified form container with location and date selection only
 * Backend will provide all weather condition data automatically
 * 
 * Props:
 * - formData: Current form state
 * - onFormUpdate: Callback for form updates
 * - onSubmit: Form submission handler
 * - isLoading: Loading state indicator
 */
export function WeatherAnalysisForm({ formData, onFormUpdate, onSubmit, isLoading }) {
  return (
    <div className="analysis-form-container">
      {/* Map section - 90% width */}
      <div className="map-section">
        <InteractiveMap
          coordinates={formData.coordinates}
          onLocationSelect={(coords, location) => {
            onFormUpdate({ coordinates: coords, location })
          }}
        />
      </div>
      
      {/* Input fields section - side by side, each 45% width */}
      <div className="input-fields-section">
        {/* Location input */}
        <div className="input-field-container location-field">
          <h3>Location</h3>
          <LocationSelector
            value={formData.location}
            onChange={(location) => onFormUpdate({ location })}
            onLocationSelect={(coords, location) => {
              onFormUpdate({ coordinates: coords, location })
            }}
            placeholder="Search for a location..."
          />
        </div>
        
        {/* Date input */}
        <div className="input-field-container date-field">
          <h3>Date</h3>
          <DateSelector
            year={formData.year}
            month={formData.month}
            day={formData.day}
            onYearChange={(year) => onFormUpdate({ year })}
            onMonthChange={(month) => onFormUpdate({ month })}
            onDayChange={(day) => onFormUpdate({ day })}
          />
        </div>
      </div>
      
      {/* Submit section */}
      <div className="submit-section">
        <button
          type="button"
          className="calculate-button"
          onClick={onSubmit}
          disabled={isLoading || !formData.coordinates}
        >
          {isLoading ? (
            <>
              <span className="loading-spinner"></span>
              Calculating...
            </>
          ) : (
            <>
              Calculate Probability
            </>
          )}
        </button>
      </div>
    </div>
  )
}
