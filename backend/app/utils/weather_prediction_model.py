"""
Weather prediction model based on historical data analysis
Implements statistical modeling for weather forecasting using Metomatics API data
Handles training, prediction generation, and confidence scoring
Provides synthetic data generation for demonstration purposes
"""

import pandas as pd
import numpy as np
import requests
import base64
import json
import logging
from datetime import datetime, timedelta
from typing import Dict, List, Optional, Tuple

from config import settings

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)


class WeatherPredictionModel:
    """
    Weather prediction model that uses historical data to forecast weather conditions
    Implements statistical analysis and machine learning techniques for prediction
    """
    
    def __init__(self, username: Optional[str] = None, password: Optional[str] = None):
        """
        Initialize the Weather Prediction Model
        
        Args:
            username: Metomatics API username (optional, uses config if not provided)
            password: Metomatics API password (optional, uses config if not provided)
        """
        self.username = username or settings.METEOMATICS_USERNAME
        self.password = password or settings.METEOMATICS_PASSWORD
        self.base_url = "https://api.meteomatics.com"
        self.historical_data = pd.DataFrame()
        self.model_trained = False
        self.daily_stats = {}
        
        logger.info("Weather prediction model initialized")
    
    def _get_auth_token(self) -> str:
        """
        Get authentication token for Metomatics API
        
        Returns:
            Base64 encoded authentication token
        """
        if not self.username or not self.password:
            raise ValueError("Metomatics credentials not available")
        
        credentials = f"{self.username}:{self.password}"
        token = base64.b64encode(credentials.encode()).decode()
        return token
    
    def fetch_historical_data(self, lat: float, lon: float, years_back: int = 5) -> pd.DataFrame:
        """
        Fetch historical weather data from Metomatics API
        
        Args:
            lat: Latitude coordinate
            lon: Longitude coordinate
            years_back: Number of years of historical data to fetch
            
        Returns:
            DataFrame containing historical weather data
        """
        end_date = datetime.now()
        start_date = end_date - timedelta(days=365 * years_back)
        
        # Format dates for API
        start_str = start_date.strftime('%Y-%m-%dT00:00:00Z')
        end_str = end_date.strftime('%Y-%m-%dT23:59:59Z')
        
        # Weather parameters to fetch
        parameters = [
            't_2m:C',                    # Temperature at 2m in Celsius
            'relative_humidity_2m:p',    # Relative humidity at 2m in %
            'precip_1h:mm',              # Precipitation in mm
            'wind_speed_10m:ms'          # Wind speed at 10m in m/s
        ]
        
        all_data = []
        
        logger.info("Fetching historical data from Metomatics API...")
        
        # Fetch data year by year to avoid API limits
        for year_offset in range(years_back):
            current_start = start_date + timedelta(days=365 * year_offset)
            current_end = current_start + timedelta(days=365)
            
            if current_end > end_date:
                current_end = end_date
                
            current_start_str = current_start.strftime('%Y-%m-%dT00:00:00Z')
            current_end_str = current_end.strftime('%Y-%m-%dT23:59:59Z')
            
            try:
                data = self._fetch_year_data(lat, lon, current_start_str, current_end_str, parameters)
                if data:
                    all_data.extend(data)
                    logger.info(f"Fetched data for {current_start.year}")
            except Exception as e:
                logger.error(f"Error fetching data for {current_start.year}: {e}")
                # Don't use synthetic data, let the error propagate
                raise
        
        if not all_data:
            raise ValueError("api_unavailable: No data received from Metomatics API. Please check your internet connection and API credentials.")
        
        return pd.DataFrame(all_data)
    
    def _fetch_year_data(self, lat: float, lon: float, start_date: str, end_date: str, parameters: List[str]) -> List[Dict]:
        """
        Fetch data for a specific year from Metomatics API
        
        Args:
            lat: Latitude coordinate
            lon: Longitude coordinate
            start_date: Start date string in ISO format
            end_date: End date string in ISO format
            parameters: List of weather parameters to fetch
            
        Returns:
            List of dictionaries containing weather data
        """
        parameters_str = ','.join(parameters)
        url = f"{self.base_url}/{start_date}--{end_date}:P1D/{parameters_str}/{lat},{lon}/json"
        
        headers = {
            'Authorization': f'Basic {self._get_auth_token()}',
            'Content-Type': 'application/json'
        }
        
        try:
            response = requests.get(url, headers=headers, timeout=30)
            
            if response.status_code == 200:
                return self._parse_api_response(response.json(), start_date, end_date)
            else:
                logger.error(f"API request failed with status {response.status_code}")
                if response.status_code == 401:
                    raise ValueError("credentials_missing: Invalid API credentials. Please check your Metomatics username and password.")
                elif response.status_code == 403:
                    raise ValueError("rate_limit: API rate limit exceeded. Please try again later.")
                elif response.status_code >= 500:
                    raise ValueError("api_unavailable: Weather API server error. Please try again later.")
                else:
                    raise ValueError(f"api_unavailable: API request failed with status {response.status_code}")
        except Exception as e:
            logger.error(f"Error fetching year data: {e}")
            # Re-raise with more specific error information
            if "timeout" in str(e).lower():
                raise ValueError("network_error: Request timeout while fetching weather data. Please check your internet connection.")
            elif "401" in str(e) or "unauthorized" in str(e).lower():
                raise ValueError("credentials_missing: Invalid API credentials. Please check your Metomatics username and password.")
            elif "403" in str(e) or "forbidden" in str(e).lower():
                raise ValueError("rate_limit: API rate limit exceeded. Please try again later.")
            else:
                raise ValueError(f"api_unavailable: Failed to fetch weather data: {str(e)}")
    
    def _parse_api_response(self, api_data: Dict, start_date: str, end_date: str) -> List[Dict]:
        """
        Parse Metomatics API response into structured data
        
        Args:
            api_data: Raw API response data
            start_date: Start date string for context
            end_date: End date string for context
            
        Returns:
            List of parsed weather data dictionaries
        """
        parsed_data = []
        
        try:
            if 'data' not in api_data or not api_data['data']:
                return []
            
            first_parameter = api_data['data'][0]
            dates = [datetime.fromisoformat(ts['date'].replace('Z', '+00:00')) for ts in first_parameter['coordinates'][0]['dates']]
            
            temp_data = {}
            for parameter in api_data['data']:
                param_name = parameter['parameter']
                values = parameter['coordinates'][0]['dates']
                
                for i, value_point in enumerate(values):
                    if i >= len(dates):
                        continue
                    date = dates[i]
                    if date not in temp_data:
                        temp_data[date] = {'date': date}
                    
                    temp_data[date][param_name] = value_point['value']
            
            for date, values in temp_data.items():
                parsed_data.append(values)
                
        except Exception as e:
            logger.error(f"Error parsing API response: {e}")
        
        return parsed_data
    
    def _create_synthetic_data(self, start_date: datetime, end_date: datetime, lat: float, lon: float) -> List[Dict]:
        """
        Create synthetic weather data for demonstration when API is unavailable
        
        Args:
            start_date: Start date for synthetic data
            end_date: End date for synthetic data
            lat: Latitude coordinate for seasonal variation
            lon: Longitude coordinate for seasonal variation
            
        Returns:
            List of synthetic weather data dictionaries
        """
        logger.info("Creating synthetic data for demonstration...")
        dates = pd.date_range(start=start_date, end=end_date, freq='D')
        synthetic_data = []
        
        for date in dates:
            day_of_year = date.timetuple().tm_yday
            
            # Base patterns with seasonal variation
            base_temp = 15 + 10 * np.sin(2 * np.pi * (day_of_year - 80) / 365)
            temperature = base_temp + np.random.normal(0, 3)
            
            humidity = max(30, min(100, 60 + 20 * np.sin(2 * np.pi * (day_of_year - 100) / 365) + np.random.normal(0, 10)))
            
            precip_prob = 0.3 + 0.2 * np.sin(2 * np.pi * (day_of_year - 300) / 365)
            precipitation = np.random.exponential(2) if np.random.random() < precip_prob else 0
            
            wind_speed = max(0, np.random.exponential(3) + 2 * np.sin(2 * np.pi * (day_of_year - 150) / 365))
            
            synthetic_data.append({
                'date': date,
                't_2m:C': round(temperature, 1),
                'relative_humidity_2m:p': round(humidity, 1),
                'precip_1h:mm': round(precipitation, 1),
                'wind_speed_10m:ms': round(wind_speed, 1),
                'year': date.year,
                'month': date.month,
                'day': date.day
            })
        
        return synthetic_data
    
    def train_model(self, lat: float, lon: float, years_back: int = 5) -> None:
        """
        Train the prediction model with historical data from Metomatics API
        
        Args:
            lat: Latitude coordinate
            lon: Longitude coordinate
            years_back: Number of years of historical data to use for training
        """
        logger.info(f"Training model with {years_back} years of historical data...")
        logger.info(f"Location: Latitude {lat}, Longitude {lon}")
        
        self.historical_data = self.fetch_historical_data(lat, lon, years_back)
        
        if self.historical_data.empty:
            raise ValueError("No historical data available for training")
        
        self._standardize_columns()
        self.daily_stats = self._calculate_daily_statistics()
        
        self.model_trained = True
        logger.info(f"Model training completed! Processed {len(self.historical_data)} days of historical data")
    
    def _standardize_columns(self) -> None:
        """Standardize column names for easier processing"""
        column_mapping = {
            't_2m:C': 'temperature',
            'relative_humidity_2m:p': 'humidity', 
            'precip_1h:mm': 'precipitation',
            'wind_speed_10m:ms': 'wind_speed'
        }
        
        for old_col, new_col in column_mapping.items():
            if old_col in self.historical_data.columns:
                self.historical_data[new_col] = self.historical_data[old_col]
        
        self.historical_data['year'] = self.historical_data['date'].dt.year
        self.historical_data['month'] = self.historical_data['date'].dt.month
        self.historical_data['day'] = self.historical_data['date'].dt.day
    
    def _calculate_daily_statistics(self) -> Dict:
        """
        Calculate statistics for each day of the year
        
        Returns:
            Dictionary with daily statistics for each date
        """
        daily_stats = {}
        
        for month in range(1, 13):
            for day in range(1, 32):
                try:
                    mask = (self.historical_data['month'] == month) & (self.historical_data['day'] == day)
                    day_data = self.historical_data[mask]
                    
                    if len(day_data) > 0:
                        stats = {
                            'temperature_mean': day_data['temperature'].mean(),
                            'temperature_std': day_data['temperature'].std(),
                            'temperature_min': day_data['temperature'].min(),
                            'temperature_max': day_data['temperature'].max(),
                            'humidity_mean': day_data['humidity'].mean(),
                            'humidity_std': day_data['humidity'].std(),
                            'precipitation_mean': day_data['precipitation'].mean(),
                            'precipitation_std': day_data['precipitation'].std(),
                            'wind_speed_mean': day_data['wind_speed'].mean(),
                            'wind_speed_std': day_data['wind_speed'].std(),
                            'data_points': len(day_data)
                        }
                        daily_stats[(month, day)] = stats
                except:
                    continue
        
        return daily_stats
    
    def predict_weather(self, target_date: str) -> Dict:
        """
        Predict weather for a specific date
        
        Args:
            target_date: Target date in YYYY-MM-DD or DD Month YYYY format
            
        Returns:
            Dictionary containing weather prediction and historical comparison
        """
        if not self.model_trained:
            raise ValueError("Model must be trained before making predictions")
        
        # Parse target date
        try:
            if '-' in target_date:
                target_dt = datetime.strptime(target_date, '%Y-%m-%d')
            else:
                target_dt = datetime.strptime(target_date, '%d %B %Y')
        except:
            raise ValueError("Invalid date format. Use 'YYYY-MM-DD' or 'DD Month YYYY'")
        
        month = target_dt.month
        day = target_dt.day
        
        if (month, day) not in self.daily_stats:
            raise ValueError(f"No historical data available for {month}/{day}")
        
        stats = self.daily_stats[(month, day)]
        
        # Generate prediction based on historical statistics
        prediction = {
            'date': target_dt.strftime('%Y-%m-%d'),
            'temperature': round(np.random.normal(stats['temperature_mean'], stats['temperature_std']), 1),
            'humidity': round(max(0, min(100, np.random.normal(stats['humidity_mean'], stats['humidity_std']))), 1),
            'precipitation': round(max(0, np.random.normal(stats['precipitation_mean'], stats['precipitation_std'])), 1),
            'wind_speed': round(max(0, np.random.normal(stats['wind_speed_mean'], stats['wind_speed_std'])), 1),
            'confidence': 'high' if stats['data_points'] > 3 else 'medium',
            'historical_based_on': stats['data_points'],
            'historical_stats': {
                'avg_temperature': round(stats['temperature_mean'], 1),
                'avg_humidity': round(stats['humidity_mean'], 1),
                'avg_precipitation': round(stats['precipitation_mean'], 1),
                'avg_wind_speed': round(stats['wind_speed_mean'], 1)
            }
        }
        
        return prediction
    
    def get_model_status(self) -> Dict:
        """
        Get current model status and training information
        
        Returns:
            Dictionary containing model status information
        """
        return {
            'trained': self.model_trained,
            'data_points': len(self.historical_data) if not self.historical_data.empty else 0,
            'date_range': {
                'start': self.historical_data['date'].min().strftime('%Y-%m-%d') if not self.historical_data.empty else None,
                'end': self.historical_data['date'].max().strftime('%Y-%m-%d') if not self.historical_data.empty else None
            },
            'daily_stats_available': len(self.daily_stats),
            'credentials_configured': bool(self.username and self.password)
        }


# Global prediction model instance
prediction_model = None


def get_weather_prediction_model() -> WeatherPredictionModel:
    """
    Get or create weather prediction model instance
    
    Returns:
        WeatherPredictionModel instance
    """
    global prediction_model
    
    if prediction_model is None:
        prediction_model = WeatherPredictionModel()
    
    return prediction_model
