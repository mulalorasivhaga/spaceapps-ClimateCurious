"""
Meteomatics API client for weather data retrieval
Handles authentication and data fetching from Meteomatics Weather API
Provides weather probability calculations based on historical data
Manages rate limiting and error handling for API requests
"""

import datetime as dt
import pandas as pd
import logging
from typing import List, Tuple, Dict, Any, Optional
from config import settings

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

try:
    import meteomatics.api as api
    METEOMATICS_AVAILABLE = True
except ImportError:
    logger.warning("Meteomatics package not available. Install with: pip install meteomatics")
    METEOMATICS_AVAILABLE = False


class MeteomaticsClient:
    """
    Client for interacting with Meteomatics Weather API
    Provides methods for retrieving weather data and calculating probabilities
    """
    
    def __init__(self, username: Optional[str] = None, password: Optional[str] = None):
        """
        Initialize Meteomatics client with credentials
        
        Args:
            username: Meteomatics API username
            password: Meteomatics API password
        """
        if not METEOMATICS_AVAILABLE:
            raise ImportError("Meteomatics package not available. Install with: pip install meteomatics")
        
        self.username = username or settings.METEOMATICS_USERNAME
        self.password = password or settings.METEOMATICS_PASSWORD
        self.model = 'mix'  # Default model for best available data
        
        if not self.username or not self.password:
            raise ValueError("Meteomatics credentials not provided. Set METEOMATICS_USERNAME and METEOMATICS_PASSWORD environment variables.")
    
    def get_weather_data(
        self,
        coordinates: List[Tuple[float, float]],
        start_date: dt.datetime,
        end_date: dt.datetime,
        parameters: Optional[List[str]] = None,
        interval: dt.timedelta = dt.timedelta(hours=1)
    ) -> pd.DataFrame:
        """
        Retrieve weather data for specified coordinates and time range
        
        Args:
            coordinates: List of (latitude, longitude) tuples
            start_date: Start datetime for data retrieval
            end_date: End datetime for data retrieval
            parameters: List of weather parameters to retrieve
            interval: Time interval between data points
            
        Returns:
            DataFrame with weather data
        """
        if parameters is None:
            parameters = [
                't_2m:C',           # Temperature at 2m in Celsius
                'precip_1h:mm',     # Precipitation in mm
                'wind_speed_10m:ms', # Wind speed at 10m in m/s
                'wind_dir_10m:d',   # Wind direction at 10m in degrees
                'msl_pressure:Pa'   # Mean sea level pressure in Pascal
            ]
        
        try:
            logger.info(f"Fetching weather data for {len(coordinates)} locations from {start_date} to {end_date}")
            
            df = api.query_time_series(
                coordinate_list=coordinates,
                startdate=start_date,
                enddate=end_date,
                interval=interval,
                parameters=parameters,
                username=self.username,
                password=self.password,
                model=self.model
            )
            
            logger.info(f"Successfully retrieved {len(df)} weather data points")
            return df
            
        except Exception as e:
            logger.error(f"Error fetching weather data: {str(e)}")
            raise
    
    def get_historical_weather(
        self,
        lat: float,
        lon: float,
        start_date: dt.datetime,
        end_date: dt.datetime,
        days_back: int = 30
    ) -> pd.DataFrame:
        """
        Get historical weather data for probability calculations
        
        Args:
            lat: Latitude
            lon: Longitude
            start_date: Start date for analysis
            end_date: End date for analysis
            days_back: Number of days to look back for historical data
            
        Returns:
            DataFrame with historical weather data
        """
        # Calculate historical period
        historical_start = start_date - dt.timedelta(days=days_back)
        historical_end = start_date - dt.timedelta(days=1)
        
        coordinates = [(lat, lon)]
        
        return self.get_weather_data(
            coordinates=coordinates,
            start_date=historical_start,
            end_date=historical_end
        )
    
    def calculate_weather_probability(
        self,
        lat: float,
        lon: float,
        target_date: dt.datetime,
        condition: str,
        days_back: int = 30
    ) -> Dict[str, Any]:
        """
        Calculate probability of specific weather condition
        
        Args:
            lat: Latitude
            lon: Longitude
            target_date: Target date for probability calculation
            condition: Weather condition to analyze
            days_back: Number of historical days to analyze
            
        Returns:
            Dictionary with probability and statistics
        """
        try:
            # Get historical data
            historical_data = self.get_historical_weather(
                lat=lat,
                lon=lon,
                start_date=target_date,
                end_date=target_date,
                days_back=days_back
            )
            
            if historical_data.empty:
                return {
                    "probability": 0.0,
                    "confidence": 0.0,
                    "sample_size": 0,
                    "message": "No historical data available"
                }
            
            # Calculate probability based on condition
            probability = self._calculate_condition_probability(historical_data, condition)
            
            # Calculate confidence based on sample size
            sample_size = len(historical_data)
            confidence = min(sample_size / days_back, 1.0)
            
            return {
                "probability": probability,
                "confidence": confidence,
                "sample_size": sample_size,
                "condition": condition,
                "location": {"lat": lat, "lon": lon},
                "target_date": target_date.isoformat(),
                "historical_period": f"{days_back} days"
            }
            
        except Exception as e:
            logger.error(f"Error calculating weather probability: {str(e)}")
            raise
    
    def _calculate_condition_probability(self, data: pd.DataFrame, condition: str) -> float:
        """
        Calculate probability of specific weather condition based on historical data
        
        Args:
            data: Historical weather data DataFrame
            condition: Weather condition to analyze
            
        Returns:
            Probability as float between 0 and 1
        """
        if data.empty:
            return 0.0
        
        # Define condition thresholds
        thresholds = {
            "very_hot": settings.VERY_HOT_THRESHOLD,
            "very_cold": settings.VERY_COLD_THRESHOLD,
            "very_windy": settings.VERY_WINDY_THRESHOLD,
            "very_wet": settings.VERY_WET_THRESHOLD,
            "very_uncomfortable": settings.VERY_UNCOMFORTABLE_THRESHOLD
        }
        
        if condition not in thresholds:
            return 0.0
        
        threshold = thresholds[condition]
        
        # Calculate probability based on condition
        if condition == "very_hot":
            # Temperature above threshold
            if 't_2m:C' in data.columns:
                # Convert to Fahrenheit for comparison
                temp_f = data['t_2m:C'] * 9/5 + 32
                occurrences = (temp_f > threshold).sum()
            else:
                return 0.0
                
        elif condition == "very_cold":
            # Temperature below threshold
            if 't_2m:C' in data.columns:
                # Convert to Fahrenheit for comparison
                temp_f = data['t_2m:C'] * 9/5 + 32
                occurrences = (temp_f < threshold).sum()
            else:
                return 0.0
                
        elif condition == "very_windy":
            # Wind speed above threshold
            if 'wind_speed_10m:ms' in data.columns:
                # Convert m/s to mph for comparison
                wind_mph = data['wind_speed_10m:ms'] * 2.237
                occurrences = (wind_mph > threshold).sum()
            else:
                return 0.0
                
        elif condition == "very_wet":
            # Precipitation above threshold
            if 'precip_1h:mm' in data.columns:
                # Convert mm to inches for comparison
                precip_inches = data['precip_1h:mm'] * 0.0393701
                occurrences = (precip_inches > threshold).sum()
            else:
                return 0.0
                
        elif condition == "very_uncomfortable":
            # Heat index calculation (simplified) - using temperature only for now
            # Note: Humidity parameter not available in model mix
            if 't_2m:C' in data.columns:
                temp_f = data['t_2m:C'] * 9/5 + 32
                # Simplified discomfort calculation based on temperature only
                # Assume high humidity conditions (conservative estimate)
                heat_index = temp_f + 5  # Add 5°F as humidity adjustment
                occurrences = (heat_index > threshold).sum()
            else:
                return 0.0
        else:
            return 0.0
        
        # Calculate probability
        total_observations = len(data)
        if total_observations == 0:
            return 0.0
        
        return occurrences / total_observations


# Global client instance
meteomatics_client = None

def get_meteomatics_client() -> MeteomaticsClient:
    """
    Get or create Meteomatics client instance
    
    Returns:
        MeteomaticsClient instance
    """
    global meteomatics_client
    
    if meteomatics_client is None:
        if not METEOMATICS_AVAILABLE:
            raise ImportError("Meteomatics package not available. Install with: pip install meteomatics")
        
        if not settings.METEOMATICS_USERNAME or not settings.METEOMATICS_PASSWORD:
            raise ValueError("Meteomatics credentials not configured. Set METEOMATICS_USERNAME and METEOMATICS_PASSWORD environment variables.")
        
        meteomatics_client = MeteomaticsClient()
    
    return meteomatics_client
