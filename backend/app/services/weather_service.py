"""
Weather data processing service
Integrates with Meteomatics Weather API for real-time and historical data
Handles weather probability calculations based on historical data
Processes temperature, precipitation, wind speed, and humidity data
Implements statistical analysis for probability calculations
Manages data caching and rate limiting for external API calls

Provides weather prediction capabilities using machine learning models
"""

import datetime as dt
import logging
from typing import Dict, List, Any, Optional
from utils.meteomatics_client import get_meteomatics_client, METEOMATICS_AVAILABLE
from utils.weather_prediction_model import get_weather_prediction_model
from config import settings

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)


class WeatherService:
    """
    Service for weather data processing and probability calculations
    Provides methods for retrieving weather data and calculating probabilities
    """
    
    def __init__(self):
        """Initialize weather service"""
        self.client = None
        self.prediction_model = None
        self._initialize_client()
        self._initialize_prediction_model()
    
    def _initialize_client(self):
        """Initialize Meteomatics client if available"""
        try:
            if METEOMATICS_AVAILABLE:
                self.client = get_meteomatics_client()
                logger.info("Weather service initialized with Meteomatics API")
            else:
                logger.warning("Meteomatics API not available. Weather service running in mock mode.")
        except Exception as e:
            logger.error(f"Failed to initialize weather service: {str(e)}")
            self.client = None
    
    def _initialize_prediction_model(self):
        """Initialize weather prediction model"""
        try:
            self.prediction_model = get_weather_prediction_model()
            logger.info("Weather prediction model initialized")
        except Exception as e:
            logger.error(f"Failed to initialize prediction model: {str(e)}")
            self.prediction_model = None
    
    async def get_weather_probability(
        self,
        lat: float,
        lon: float,
        date_str: str,
        conditions: Optional[List[str]] = None
    ) -> Dict[str, Any]:
        """
        Get weather probability data for a specific location and date
        
        Args:
            lat: Latitude
            lon: Longitude
            date_str: Date in YYYY-MM-DD format
            conditions: List of weather conditions to analyze
            
        Returns:
            Dictionary with weather probability data
        """
        try:
            # Parse date
            target_date = dt.datetime.strptime(date_str, "%Y-%m-%d")
            
            if not self.client:
                return self._get_mock_probability_data(lat, lon, date_str, conditions)
            
            # Default conditions if none provided
            if conditions is None:
                conditions = ["very_hot", "very_cold", "very_windy", "very_wet", "very_uncomfortable"]
            
            results = {
                "location": {"lat": lat, "lon": lon},
                "date": date_str,
                "conditions": {},
                "summary": {}
            }
            
            # Calculate probability for each condition
            for condition in conditions:
                try:
                    probability_data = self.client.calculate_weather_probability(
                        lat=lat,
                        lon=lon,
                        target_date=target_date,
                        condition=condition
                    )
                    results["conditions"][condition] = probability_data
                except Exception as e:
                    logger.error(f"Error calculating probability for {condition}: {str(e)}")
                    results["conditions"][condition] = {
                        "probability": 0.0,
                        "confidence": 0.0,
                        "error": str(e)
                    }
            
            # Calculate summary statistics
            probabilities = [data.get("probability", 0.0) for data in results["conditions"].values()]
            if probabilities:
                results["summary"] = {
                    "average_probability": sum(probabilities) / len(probabilities),
                    "max_probability": max(probabilities),
                    "min_probability": min(probabilities),
                    "total_conditions": len(conditions)
                }
            
            return results
            
        except Exception as e:
            logger.error(f"Error in get_weather_probability: {str(e)}")
            raise
    
    async def get_historical_weather(
        self,
        lat: float,
        lon: float,
        start_date_str: str,
        end_date_str: str
    ) -> Dict[str, Any]:
        """
        Get historical weather data for a location
        
        Args:
            lat: Latitude
            lon: Longitude
            start_date_str: Start date in YYYY-MM-DD format
            end_date_str: End date in YYYY-MM-DD format
            
        Returns:
            Dictionary with historical weather data
        """
        try:
            # Parse dates
            start_date = dt.datetime.strptime(start_date_str, "%Y-%m-%d")
            end_date = dt.datetime.strptime(end_date_str, "%Y-%m-%d")
            
            if not self.client:
                return self._get_mock_historical_data(lat, lon, start_date_str, end_date_str)
            
            # Get historical data
            historical_data = self.client.get_historical_weather(
                lat=lat,
                lon=lon,
                start_date=start_date,
                end_date=end_date
            )
            
            # Convert DataFrame to dictionary
            if not historical_data.empty:
                data_dict = historical_data.to_dict('records')
                return {
                    "location": {"lat": lat, "lon": lon},
                    "start_date": start_date_str,
                    "end_date": end_date_str,
                    "data_points": len(data_dict),
                    "data": data_dict
                }
            else:
                return {
                    "location": {"lat": lat, "lon": lon},
                    "start_date": start_date_str,
                    "end_date": end_date_str,
                    "data_points": 0,
                    "data": [],
                    "message": "No historical data available for the specified period"
                }
                
        except Exception as e:
            logger.error(f"Error in get_historical_weather: {str(e)}")
            raise
    
    def _get_mock_probability_data(
        self,
        lat: float,
        lon: float,
        date_str: str,
        conditions: Optional[List[str]] = None
    ) -> Dict[str, Any]:
        """
        Generate mock weather probability data when API is not available
        
        Args:
            lat: Latitude
            lon: Longitude
            date_str: Date string
            conditions: List of conditions
            
        Returns:
            Mock probability data
        """
        if conditions is None:
            conditions = ["very_hot", "very_cold", "very_windy", "very_wet", "very_uncomfortable"]
        
        import random
        
        results = {
            "location": {"lat": lat, "lon": lon},
            "date": date_str,
            "conditions": {},
            "summary": {},
            "source": "mock_data"
        }
        
        # Generate mock probabilities
        for condition in conditions:
            probability = random.uniform(0.1, 0.8)
            results["conditions"][condition] = {
                "probability": round(probability, 3),
                "confidence": 0.5,
                "sample_size": 30,
                "message": "Mock data - API not available"
            }
        
        # Calculate summary
        probabilities = [data["probability"] for data in results["conditions"].values()]
        results["summary"] = {
            "average_probability": round(sum(probabilities) / len(probabilities), 3),
            "max_probability": round(max(probabilities), 3),
            "min_probability": round(min(probabilities), 3),
            "total_conditions": len(conditions)
        }
        
        return results
    
    def _get_mock_historical_data(
        self,
        lat: float,
        lon: float,
        start_date_str: str,
        end_date_str: str
    ) -> Dict[str, Any]:
        """
        Generate mock historical weather data when API is not available
        
        Args:
            lat: Latitude
            lon: Longitude
            start_date_str: Start date string
            end_date_str: End date string
            
        Returns:
            Mock historical data
        """
        import random
        from datetime import timedelta
        
        start_date = dt.datetime.strptime(start_date_str, "%Y-%m-%d")
        end_date = dt.datetime.strptime(end_date_str, "%Y-%m-%d")
        
        # Generate mock data points
        data_points = []
        current_date = start_date
        
        while current_date <= end_date:
            data_points.append({
                "datetime": current_date.isoformat(),
                "t_2m:C": round(random.uniform(-10, 35), 1),
                "precip_1h:mm": round(random.uniform(0, 10), 2),
                "wind_speed_10m:ms": round(random.uniform(0, 15), 2),
                "wind_dir_10m:d": round(random.uniform(0, 360), 1),
                "rel_hum_2m:p": round(random.uniform(30, 100), 1),
                "msl_pressure:Pa": round(random.uniform(98000, 102000), 0)
            })
            current_date += timedelta(hours=1)
        
        return {
            "location": {"lat": lat, "lon": lon},
            "start_date": start_date_str,
            "end_date": end_date_str,
            "data_points": len(data_points),
            "data": data_points[:100],  # Limit to 100 points for response size
            "source": "mock_data"
        }
    
    async def predict_weather(
        self,
        lat: float,
        lon: float,
        target_date: str,
        years_back: int = 5
    ) -> Dict[str, Any]:
        """
        Predict weather for a specific location and date using machine learning model
        
        Args:
            lat: Latitude coordinate
            lon: Longitude coordinate
            target_date: Target date in YYYY-MM-DD format
            years_back: Number of years of historical data to use for training
            
        Returns:
            Dictionary with weather prediction and historical comparison
        """
        try:
            if not self.prediction_model:
                raise ValueError("prediction_model_error: Weather prediction model is not available")
            
            # Check if credentials are configured
            if not self.prediction_model.username or not self.prediction_model.password:
                raise ValueError("credentials_missing: Metomatics API credentials are not configured")
            
            # Train model if not already trained or if location changed
            if not self.prediction_model.model_trained:
                logger.info(f"Training prediction model for location ({lat}, {lon})")
                self.prediction_model.train_model(lat=lat, lon=lon, years_back=years_back)
            
            # Generate prediction
            prediction = self.prediction_model.predict_weather(target_date)
            
            # Add location information
            prediction['location'] = {"lat": lat, "lon": lon}
            
            return prediction
            
        except Exception as e:
            logger.error(f"Error in predict_weather: {str(e)}")
            raise
    
    async def get_prediction_model_status(self) -> Dict[str, Any]:
        """
        Get status information about the prediction model
        
        Returns:
            Dictionary with model status information
        """
        try:
            if not self.prediction_model:
                return {
                    "available": False,
                    "error": "Prediction model not initialized"
                }
            
            status = self.prediction_model.get_model_status()
            status["available"] = True
            return status
            
        except Exception as e:
            logger.error(f"Error getting prediction model status: {str(e)}")
            return {
                "available": False,
                "error": str(e)
            }
    


# Global weather service instance
weather_service = WeatherService()