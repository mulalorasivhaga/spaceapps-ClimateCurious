import React from 'react'
import { LocationSelector } from '../location/LocationSelector'
import { DateSelector } from '../date/DateSelector'
import { WeatherConditionSelector } from '../condition/WeatherConditionSelector'
import { InteractiveMap } from '../map/InteractiveMap'

/**
 * Weather Analysis Form Component
 * Form container with location, date, and weather condition selection
 * Users can select specific weather conditions to analyze probability for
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
      {/* Input fields section - Independent components managing their own layout */}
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
      
      {/* Map section - Independent component taking 80% width and 60% height */}
      <div className="map-section">
        <InteractiveMap
          coordinates={formData.coordinates}
          onLocationSelect={(coords, location) => {
            onFormUpdate({ coordinates: coords, location })
          }}
        />
      </div>
      
      {/* Weather condition selection section - Independent component */}
      <div className="condition-section">
        <div className="input-field-container condition-field">
          <h3>Weather Condition</h3>
          <WeatherConditionSelector
            selectedConditions={formData.selectedConditions || []}
            onChange={(selectedConditions) => onFormUpdate({ selectedConditions })}
            disabled={isLoading}
          />
        </div>
      </div>
      
      {/* Submit section - Independent component */}
      <div className="submit-section">
        <button
          type="button"
          className="calculate-button"
          onClick={onSubmit}
          disabled={isLoading || !formData.coordinates || !formData.selectedConditions?.length}
        >
          {isLoading ? (
            <>
              <span className="loading-spinner"></span>
              Generating Prediction...
            </>
          ) : (
            <>
              Generate Weather Prediction
            </>
          )}
        </button>
      </div>
    </div>
  )
}
