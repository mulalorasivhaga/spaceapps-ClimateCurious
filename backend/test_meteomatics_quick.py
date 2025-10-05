"""
Quick Meteomatics API test - no async, no pytest complications
"""
import datetime as dt
import sys
import os

# Add the app directory to Python path
app_path = os.path.join(os.path.dirname(__file__), 'app')
sys.path.insert(0, app_path)

def test_meteomatics():
    """Quick test of Meteomatics API"""
    print("🧪 Quick Meteomatics API Test")
    print("=" * 40)
    
    try:
        from config import settings
        from utils.meteomatics_client import get_meteomatics_client, METEOMATICS_AVAILABLE
        
        # Check if package is available
        if not METEOMATICS_AVAILABLE:
            print("❌ Meteomatics package not available")
            print("   Install with: pip install meteomatics")
            return False
        
        print("✅ Meteomatics package is available")
        
        # Check credentials
        if not settings.METEOMATICS_USERNAME or not settings.METEOMATICS_PASSWORD:
            print("❌ Meteomatics credentials not configured")
            print("   Set METEOMATICS_USERNAME and METEOMATICS_PASSWORD in .env file")
            print("   Create .env file from env.example if needed")
            return False
        
        print("✅ Meteomatics credentials are configured")
        print(f"   Username: {settings.METEOMATICS_USERNAME}")
        
        # Initialize client
        client = get_meteomatics_client()
        print("✅ Meteomatics client initialized")
        
        # Test location: New York City
        lat, lon = 40.7128, -74.0060
        
        # Test date range: next 3 hours
        start_date = dt.datetime.now(dt.timezone.utc).replace(minute=0, second=0, microsecond=0)
        end_date = start_date + dt.timedelta(hours=3)
        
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
            return False
        
        print(f"✅ Retrieved {len(weather_data)} weather data points")
        print(f"📊 Data columns: {list(weather_data.columns)}")
        
        # Show sample data
        print("\n📋 Sample weather data:")
        print(weather_data.head())
        
        print("\n🎉 SUCCESS! Meteomatics API is working correctly.")
        return True
        
    except Exception as e:
        print(f"❌ Error: {str(e)}")
        import traceback
        traceback.print_exc()
        return False

if __name__ == "__main__":
    success = test_meteomatics()
    if success:
        print("\n✅ Test completed successfully!")
    else:
        print("\n❌ Test failed!")
    sys.exit(0 if success else 1)
