"""
Pytest configuration and fixtures for Climate Curious Backend tests
Provides shared test utilities and configuration
"""

import pytest
import sys
import os
from pathlib import Path

# Add the app directory to Python path for imports
backend_dir = Path(__file__).parent.parent
app_dir = backend_dir / "app"
sys.path.insert(0, str(app_dir))

@pytest.fixture
def sample_coordinates():
    """Sample coordinates for testing"""
    return [
        (40.7128, -74.0060),  # New York City
        (51.5074, -0.1278),   # London
        (35.6762, 139.6503),  # Tokyo
        (-33.8688, 151.2093), # Sydney
    ]

@pytest.fixture
def sample_weather_conditions():
    """Sample weather conditions for testing"""
    return [
        "very_hot",
        "very_cold", 
        "very_windy",
        "very_wet",
        "very_uncomfortable"
    ]

@pytest.fixture
def sample_date_range():
    """Sample date range for testing"""
    import datetime as dt
    end_date = dt.datetime.utcnow().replace(minute=0, second=0, microsecond=0)
    start_date = end_date - dt.timedelta(days=7)
    return start_date, end_date

