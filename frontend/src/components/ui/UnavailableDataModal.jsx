import React from 'react'

/**
 * Unavailable Data Modal Component
 * Displays when weather data API is unavailable
 * Provides information about the issue and suggestions for resolution
 * 
 * Props:
 * - isOpen: Boolean to control modal visibility
 * - onClose: Function to close the modal
 * - errorType: Type of error ('api_unavailable', 'credentials_missing', 'network_error', etc.)
 * - errorMessage: Specific error message from the API
 */

export function UnavailableDataModal({ isOpen, onClose, errorType, errorMessage }) {
  if (!isOpen) return null

  const getErrorInfo = () => {
    switch (errorType) {
      case 'api_unavailable':
        return {
          title: 'Weather API Unavailable',
          icon: '⚠️',
          description: 'The weather data service is currently unavailable. This could be due to maintenance or temporary service issues.',
          suggestions: [
            'Please try again in a few minutes',
            'Check if you have a stable internet connection',
            'Contact support if the issue persists'
          ]
        }
      case 'credentials_missing':
        return {
          title: 'API Credentials Required',
          icon: '🔑',
          description: 'Weather data access requires valid API credentials. The service cannot fetch real weather data without proper authentication.',
          suggestions: [
            'Contact your administrator to configure API credentials',
            'Check if the environment variables are properly set',
            'Verify that the API key has the necessary permissions'
          ]
        }
      case 'network_error':
        return {
          title: 'Network Connection Error',
          icon: '🌐',
          description: 'Unable to connect to the weather data service. Please check your internet connection.',
          suggestions: [
            'Check your internet connection',
            'Try refreshing the page',
            'Verify that you can access other websites'
          ]
        }
      case 'rate_limit':
        return {
          title: 'API Rate Limit Exceeded',
          icon: '⏰',
          description: 'Too many requests have been made to the weather API. Please wait before trying again.',
          suggestions: [
            'Wait a few minutes before making another request',
            'Consider upgrading your API plan for higher limits',
            'Try using the service during off-peak hours'
          ]
        }
      case 'prediction_model_error':
        return {
          title: 'Prediction Model Error',
          icon: '🤖',
          description: 'The weather prediction model encountered an error and cannot generate forecasts at this time.',
          suggestions: [
            'Try again with a different date or location',
            'Check if the requested date is too far in the future',
            'Contact support if the issue continues'
          ]
        }
      default:
        return {
          title: 'Service Unavailable',
          icon: '❌',
          description: 'The weather service is currently unavailable. Please try again later.',
          suggestions: [
            'Try again in a few minutes',
            'Check your internet connection',
            'Contact support if the issue persists'
          ]
        }
    }
  }

  const errorInfo = getErrorInfo()

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-container" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div className="modal-icon">
            {errorInfo.icon}
          </div>
          <h2 className="modal-title">{errorInfo.title}</h2>
          <button className="modal-close-button" onClick={onClose}>
            ×
          </button>
        </div>

        <div className="modal-content">
          <p className="modal-description">{errorInfo.description}</p>
          
          {errorMessage && (
            <div className="modal-error-details">
              <h4>Technical Details:</h4>
              <code>{errorMessage}</code>
            </div>
          )}

          <div className="modal-suggestions">
            <h4>What you can try:</h4>
            <ul>
              {errorInfo.suggestions.map((suggestion, index) => (
                <li key={index}>{suggestion}</li>
              ))}
            </ul>
          </div>

          <div className="modal-actions">
            <button className="modal-button secondary" onClick={onClose}>
              Close
            </button>
            <button className="modal-button primary" onClick={() => {
              onClose()
              window.location.reload()
            }}>
              Try Again
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
