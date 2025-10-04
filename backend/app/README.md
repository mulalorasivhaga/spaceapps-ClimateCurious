# Backend API Documentation

## Overview

This is the FastAPI backend for the Climate Curious application. It provides weather probability calculations using Earth observation data.

## File Structure & Responsibilities

### Core Application Files

#### `main.py` - Application Entry Point
- **Purpose**: Main FastAPI application configuration and startup
- **Responsibilities**:
  - Creates FastAPI app instance
  - Configures CORS middleware
  - Includes API routes
  - Defines health check and root endpoints
  - Handles application startup with uvicorn
- **Key Components**:
  - FastAPI app initialization
  - CORS configuration from settings
  - Router inclusion with `/api` prefix
  - Health check endpoint for monitoring

#### `config.py` - Configuration Management
- **Purpose**: Centralized configuration using environment variables
- **Responsibilities**:
  - Loads environment variables from `.env` file
  - Provides default values for all settings
  - Exposes configuration through `Settings` class
- **Configuration Categories**:
  - **API Configuration**: App name, version, debug mode
  - **Server Configuration**: Host, port settings
  - **CORS Configuration**: Allowed origins, methods, headers
  - **API Configuration**: API key, base URL
  - **Data Configuration**: Data source, timeout settings
  - **Weather Thresholds**: Temperature, wind, precipitation limits

### API Layer

#### `api/endpoints.py` - API Route Definitions
- **Purpose**: Defines all REST API endpoints
- **Responsibilities**:
  - Weather probability calculations
  - Historical weather data retrieval
  - Location search and information
  - Data export functionality (CSV/JSON)
- **Current Status**: Endpoints return 501 (Not Implemented) with clear error messages
- **Endpoints**:
  - `GET /api/weather/probability` - Weather probability for location/date
  - `GET /api/weather/historical` - Historical weather data
  - `GET /api/weather/conditions` - Available weather conditions
  - `GET /api/location/info` - Location information by coordinates
  - `GET /api/location/search` - Search locations by name
  - `GET /api/export/csv` - Export weather data as CSV
  - `GET /api/export/json` - Export weather data as JSON

### Data Layer

#### `model.py` - Data Models (Pydantic)
- **Purpose**: Define data structures for API requests and responses
- **Responsibilities**:
  - Request/response models for weather data
  - Location information models
  - Historical data models
  - Export data models
  - Error response models
- **Current Status**: Empty - needs implementation
- **TODO**: Add Pydantic models for all API endpoints

### Business Logic Layer

#### `services/` - Business Logic Services
- **Purpose**: Contains business logic separated from API endpoints
- **Files**:
  - `weather_service.py` - Weather data processing and calculations
  - `location_service.py` - Location-based services and geocoding
  - `data_export_service.py` - Data export and formatting
- **Current Status**: Empty - needs implementation
- **Responsibilities**:
  - **Weather Service**: API integration, probability calculations
  - **Location Service**: Geocoding, coordinate validation, timezone handling
  - **Export Service**: CSV/JSON generation, file naming, metadata

### Utility Layer

#### `utils/` - Utility Functions
- **Purpose**: Reusable utility functions and helpers
- **Files**:
  - `calculations.py` - Mathematical and statistical calculations
  - `api_client.py` - API integration client
  - `validators.py` - Input validation utilities
- **Current Status**: Empty - needs implementation
- **Responsibilities**:
  - **Calculations**: Weather probability algorithms, statistical analysis
  - **Client**: API authentication, rate limiting, error handling
  - **Validators**: Coordinate validation, date parsing, parameter validation

## Development Workflow

### Adding New Endpoints
1. **Define the endpoint** in `api/endpoints.py`
2. **Create request/response models** in `model.py`
3. **Implement business logic** in appropriate service file
4. **Add utility functions** if needed in `utils/`
5. **Update configuration** in `config.py` if new settings required

### Adding New Services
1. **Create service class** in `services/`
2. **Implement business logic** with proper error handling
3. **Add service methods** for data processing
4. **Import and use** in `api/endpoints.py`

### Adding New Utilities
1. **Create utility functions** in `utils/`
2. **Add proper documentation** and type hints
3. **Import and use** in services or endpoints

## Environment Variables

All configuration is managed through environment variables. See the main README.md for the complete list of required variables.

## Running the Application

```bash
# Activate virtual environment
source venv/bin/activate  # On Windows: venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Set up environment variables
cp .env.example .env  # Edit .env with your values

# Run the application
cd app
python main.py
```

## API Documentation

- **Interactive Docs**: http://localhost:8000/docs
- **ReDoc**: http://localhost:8000/redoc
- **OpenAPI JSON**: http://localhost:8000/openapi.json

## Testing

```bash
# Run tests
pytest

# Run with coverage
pytest --cov=app
```

## Code Style

- Follow PEP 8 guidelines
- Use type hints for all function parameters and return values
- Add comprehensive docstrings for all functions and classes
- Use meaningful variable and function names
- Handle errors gracefully with appropriate HTTP status codes

## Security Considerations

- All sensitive data (API keys, secrets) must be stored in environment variables
- Never commit `.env` files to version control
- Use proper input validation for all API endpoints
- Implement rate limiting for external API calls
- Add proper CORS configuration for production
