"""
Core API endpoints for weather probability calculations
Handles weather probability requests with location and date parameters
Provides historical weather data retrieval endpoints
Manages weather condition definitions and thresholds
Implements location search and information endpoints
Handles data export functionality (CSV/JSON formats)
Integrates with Meteomatics Weather API for real-time data
"""
from config import settings
from services.weather_service import weather_service
from fastapi import APIRouter, HTTPException, Query
from typing import List, Optional
from datetime import date
import logging

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

# Create router instance
router = APIRouter()

@router.get("/weather/probability")
async def get_weather_probability(
    lat: float = Query(..., description="Latitude"),
    lon: float = Query(..., description="Longitude"),
    date: str = Query(..., description="Date in YYYY-MM-DD format"),
    conditions: Optional[str] = Query(None, description="Comma-separated list of conditions")
):
    """
    Get weather probability data for a specific location and date
    """
    try:
        # Parse conditions if provided
        conditions_list = conditions.split(',') if conditions else None
        
        # Get weather probability data
        result = await weather_service.get_weather_probability(
            lat=lat,
            lon=lon,
            date_str=date,
            conditions=conditions_list
        )
        
        return result
        
    except ValueError as e:
        logger.error(f"Invalid input parameters: {str(e)}")
        raise HTTPException(status_code=400, detail=str(e))
    except Exception as e:
        logger.error(f"Error getting weather probability: {str(e)}")
        raise HTTPException(status_code=500, detail="Internal server error")

@router.get("/weather/historical")
async def get_historical_weather(
    lat: float = Query(..., description="Latitude"),
    lon: float = Query(..., description="Longitude"),
    start_date: str = Query(..., description="Start date in YYYY-MM-DD format"),
    end_date: str = Query(..., description="End date in YYYY-MM-DD format")
):
    """
    Get historical weather data for a location
    """
    try:
        # Get historical weather data
        result = await weather_service.get_historical_weather(
            lat=lat,
            lon=lon,
            start_date_str=start_date,
            end_date_str=end_date
        )
        
        return result
        
    except ValueError as e:
        logger.error(f"Invalid input parameters: {str(e)}")
        raise HTTPException(status_code=400, detail=str(e))
    except Exception as e:
        logger.error(f"Error getting historical weather: {str(e)}")
        raise HTTPException(status_code=500, detail="Internal server error")

@router.get("/weather/conditions")
async def get_available_conditions():
    """
    Get list of available weather conditions
    """
    return {
        "conditions": [
            {
                "id": "very_hot",
                "name": "Very Hot",
                "description": "Temperature above 90°F (32°C)",
                "threshold": settings.VERY_HOT_THRESHOLD
            },
            {
                "id": "very_cold",
                "name": "Very Cold", 
                "description": "Temperature below 32°F (0°C)",
                "threshold": settings.VERY_COLD_THRESHOLD
            },
            {
                "id": "very_windy",
                "name": "Very Windy",
                "description": "Wind speed above 20 mph (32 km/h)",
                "threshold": settings.VERY_WINDY_THRESHOLD
            },
            {
                "id": "very_wet",
                "name": "Very Wet",
                "description": "Precipitation above 0.5 inches (12.7 mm)",
                "threshold": settings.VERY_WET_THRESHOLD
            },
            {
                "id": "very_uncomfortable",
                "name": "Very Uncomfortable",
                "description": "Combined heat and humidity index above 80",
                "threshold": settings.VERY_UNCOMFORTABLE_THRESHOLD
            }
        ]
    }

@router.get("/location/info")
async def get_location_info(
    lat: float = Query(..., description="Latitude"),
    lon: float = Query(..., description="Longitude")
):
    """
    Get location information by coordinates
    """
    try:
        # For now, return basic location info
        # In the future, this could integrate with a geocoding service
        return {
            "coordinates": {"lat": lat, "lon": lon},
            "message": "Location information lookup not yet implemented",
            "suggestion": "Consider integrating with a geocoding service like OpenCage or Google Maps API"
        }
    except Exception as e:
        logger.error(f"Error getting location info: {str(e)}")
        raise HTTPException(status_code=500, detail="Internal server error")

@router.get("/location/search")
async def search_locations(
    q: str = Query(..., description="Search query")
):
    """
    Search for locations by name
    """
    try:
        # For now, return a placeholder response
        # In the future, this could integrate with a geocoding service
        return {
            "query": q,
            "results": [],
            "message": "Location search not yet implemented",
            "suggestion": "Consider integrating with a geocoding service like OpenCage or Google Maps API"
        }
    except Exception as e:
        logger.error(f"Error searching locations: {str(e)}")
        raise HTTPException(status_code=500, detail="Internal server error")

@router.get("/export/csv")
async def export_csv(
    lat: float = Query(..., description="Latitude"),
    lon: float = Query(..., description="Longitude"),
    start_date: str = Query(..., description="Start date in YYYY-MM-DD format"),
    end_date: str = Query(..., description="End date in YYYY-MM-DD format")
):
    """
    Export weather data as CSV
    """
    try:
        # Get historical data
        historical_data = await weather_service.get_historical_weather(
            lat=lat,
            lon=lon,
            start_date_str=start_date,
            end_date_str=end_date
        )
        
        # Convert to CSV format (simplified)
        if historical_data.get("data"):
            import csv
            import io
            
            output = io.StringIO()
            writer = csv.writer(output)
            
            # Write header
            if historical_data["data"]:
                writer.writerow(historical_data["data"][0].keys())
                
                # Write data rows
                for row in historical_data["data"]:
                    writer.writerow(row.values())
            
            csv_content = output.getvalue()
            output.close()
            
            return {
                "format": "csv",
                "location": {"lat": lat, "lon": lon},
                "start_date": start_date,
                "end_date": end_date,
                "data_points": len(historical_data["data"]),
                "content": csv_content
            }
        else:
            return {
                "format": "csv",
                "location": {"lat": lat, "lon": lon},
                "start_date": start_date,
                "end_date": end_date,
                "data_points": 0,
                "content": "",
                "message": "No data available for export"
            }
            
    except Exception as e:
        logger.error(f"Error exporting CSV: {str(e)}")
        raise HTTPException(status_code=500, detail="Internal server error")

@router.get("/export/json")
async def export_json(
    lat: float = Query(..., description="Latitude"),
    lon: float = Query(..., description="Longitude"),
    start_date: str = Query(..., description="Start date in YYYY-MM-DD format"),
    end_date: str = Query(..., description="End date in YYYY-MM-DD format")
):
    """
    Export weather data as JSON
    """
    try:
        # Get historical data
        historical_data = await weather_service.get_historical_weather(
            lat=lat,
            lon=lon,
            start_date_str=start_date,
            end_date_str=end_date
        )
        
        return {
            "format": "json",
            "location": {"lat": lat, "lon": lon},
            "start_date": start_date,
            "end_date": end_date,
            "data_points": historical_data.get("data_points", 0),
            "data": historical_data.get("data", [])
        }
        
    except Exception as e:
        logger.error(f"Error exporting JSON: {str(e)}")
        raise HTTPException(status_code=500, detail="Internal server error")

@router.get("/weather/predict")
async def predict_weather(
    lat: float = Query(..., description="Latitude"),
    lon: float = Query(..., description="Longitude"),
    date: str = Query(..., description="Target date in YYYY-MM-DD format"),
    years_back: int = Query(5, description="Number of years of historical data to use for training")
):
    """
    Predict weather for a specific location and date using machine learning model
    """
    try:
        # Get weather prediction
        result = await weather_service.predict_weather(
            lat=lat,
            lon=lon,
            target_date=date,
            years_back=years_back
        )
        
        return result
        
    except ValueError as e:
        logger.error(f"Invalid input parameters: {str(e)}")
        raise HTTPException(status_code=400, detail=str(e))
    except Exception as e:
        logger.error(f"Error predicting weather: {str(e)}")
        raise HTTPException(status_code=500, detail="Internal server error")

@router.get("/weather/prediction/status")
async def get_prediction_model_status():
    """
    Get status information about the weather prediction model
    """
    try:
        result = await weather_service.get_prediction_model_status()
        return result
        
    except Exception as e:
        logger.error(f"Error getting prediction model status: {str(e)}")
        raise HTTPException(status_code=500, detail="Internal server error")