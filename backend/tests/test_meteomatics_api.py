"""
Simple test script to verify Meteomatics API is working
Tests basic API connection and data retrieval
"""

import asyncio
import datetime as dt
import sys
import os
import pytest

# Add the app directory to Python path so we can import our modules
app_path = os.path.join(os.path.dirname(__file__), '..', 'app')
sys.path.insert(0, app_path)

from config import settings
from utils.meteomatics_client import get_meteomatics_client, METEOMATICS_AVAILABLE
from services.weather_service import weather_service


@pytest.mark.asyncio
async def test_meteomatics_api():
    """Simple test to verify Meteomatics API is working"""
    print("Testing Meteomatics API Integration")
    print("=" * 50)
    
    # Check if package is available
    if not METEOMATICS_AVAILABLE:
        print("Meteomatics package not available")
        print("   Install with: pip install meteomatics")
        pytest.skip("Meteomatics package not available")
    
    print("Meteomatics package is available")
    
    # Check credentials
    if not settings.METEOMATICS_USERNAME or not settings.METEOMATICS_PASSWORD:
        print("Meteomatics credentials not configured")
        print("Set METEOMATICS_USERNAME and METEOMATICS_PASSWORD in .env file")
        pytest.skip("Meteomatics credentials not configured")
    
    print("Meteomatics credentials are configured")
    print(f"   Username: {settings.METEOMATICS_USERNAME}")
    
    try:
        # Initialize client
        client = get_meteomatics_client()
        print("✅ Meteomatics client initialized")
        
        # Test location: New York City
        lat, lon = 40.7128, -74.0060
        
        # Test date range: next 6 hours
        start_date = dt.datetime.utcnow().replace(minute=0, second=0, microsecond=0)
        end_date = start_date + dt.timedelta(hours=6)
        
        print(f"📍 Testing location: New York City ({lat}, {lon})")
        print(f"📅 Date range: {start_date} to {end_date}")
        
        # Get weather data
        weather_data = client.get_weather_data(
            coordinates=[(lat, lon)],
            start_date=start_date,
            end_date=end_date
        )
        
        if weather_data.empty:
            print("❌ No weather data retrieved")
            assert False, "No weather data retrieved"
        
        print(f"Retrieved {len(weather_data)} weather data points")
        print(f"Data columns: {list(weather_data.columns)}")
        
        # Show sample data
        print("\n📋 Sample weather data:")
        print(weather_data.head())
        
        # Test weather service (await the async function)
        print("\n Testing weather service...")
        result = await weather_service.get_weather_probability(
            lat=lat,
            lon=lon,
            date_str=(start_date + dt.timedelta(days=1)).strftime("%Y-%m-%d"),
            conditions=["very_hot", "very_cold"]
        )
        
        print("Weather service is working")
        print(f"Tested conditions: {list(result['conditions'].keys())}")
        
        print("\n All tests passed! Meteomatics API is working correctly.")
        assert True  # Test passed
        
    except Exception as e:
        print(f"Error: {str(e)}")
        assert False, f"Test failed with error: {str(e)}"


def main():
    """Main function to run the async test"""
    return asyncio.run(test_meteomatics_api())


if __name__ == "__main__":
    success = main()
    sys.exit(0 if success else 1)
