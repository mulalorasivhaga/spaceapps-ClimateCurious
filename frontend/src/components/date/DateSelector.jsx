import React from 'react'

/**
 * Date Selector Component
 * Reusable date selection with year, month, and day dropdowns
 * 
 * Props:
 * - year: Selected year
 * - month: Selected month
 * - day: Selected day
 * - onYearChange: Callback for year changes
 * - onMonthChange: Callback for month changes
 * - onDayChange: Callback for day changes
 */
export function DateSelector({ year, month, day, onYearChange, onMonthChange, onDayChange }) {
  const months = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ]
  
  // Generate years from current year to 10 years in the future
  const currentYear = new Date().getFullYear()
  const years = Array.from({ length: 11 }, (_, i) => currentYear + i)
  
  // Get days in selected month/year (handles leap years)
  const getDaysInMonth = (selectedMonth, selectedYear) => {
    const monthIndex = months.indexOf(selectedMonth)
    return new Date(selectedYear, monthIndex + 1, 0).getDate()
  }
  
  const daysInMonth = getDaysInMonth(month, year)
  const days = Array.from({ length: daysInMonth }, (_, i) => i + 1)

  return (
    <div className="date-selector">
      <div className="date-dropdowns">
        {/* Day dropdown */}
        <div className="dropdown-container">
          <select
            className="date-dropdown"
            value={day}
            onChange={(e) => onDayChange(parseInt(e.target.value))}
          >
            {days.map(d => (
              <option key={d} value={d}>{d}</option>
            ))}
          </select>
          <span className="dropdown-arrow">▼</span>
        </div>
        
        {/* Month dropdown */}
        <div className="dropdown-container">
          <select
            className="date-dropdown"
            value={month}
            onChange={(e) => onMonthChange(e.target.value)}
          >
            {months.map(m => (
              <option key={m} value={m}>{m}</option>
            ))}
          </select>
          <span className="dropdown-arrow">▼</span>
        </div>
        
        {/* Year dropdown */}
        <div className="dropdown-container">
          <select
            className="date-dropdown"
            value={year}
            onChange={(e) => onYearChange(parseInt(e.target.value))}
          >
            {years.map(y => (
              <option key={y} value={y}>{y}</option>
            ))}
          </select>
          <span className="dropdown-arrow">▼</span>
        </div>
      </div>
    </div>
  )
}
