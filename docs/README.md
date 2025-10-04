# Climate Curious

A weather probability application that uses Earth observation data to predict weather conditions for specific locations and dates.

# Objective

ClimateCurious aims to provide accurate weather probability predictions for any location and date using Earth observation data. The application helps users understand the likelihood of extreme weather conditions such as very hot temperatures, heavy precipitation, strong winds, and uncomfortable weather patterns. By leveraging historical data and statistical analysis, Climate Curious enables better planning and decision-making for outdoor activities, travel, and climate-aware lifestyle choices.


## Project Structure

```
ClimateCurious/
├── backend/                 # Python FastAPI backend
│   ├── app/                # Main application code
│   │   ├── api/           # API endpoints and routing
│   │   ├── services/      # Business logic services
│   │   ├── utils/         # Utility functions and helpers
│   │   ├── config.py      # Configuration management
│   │   ├── model.py       # Data models (Pydantic)
│   │   └── main.py        # Application entry point
│   ├── venv/              # Python virtual environment
│   └── requirements.txt   # Python dependencies
├── frontend/              # React frontend application
│   ├── src/
│   │   ├── components/    # React components
│   │   ├── services/      # API client services
│   │   └── app.jsx        # Main application component
│   └── package.json       # Node.js dependencies
└── docs/                  # Documentation
```

## Quick Start

### Backend Setup
```bash
cd backend
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate
pip install -r app/requirements.txt
cp .env.example .env  # Configure environment variables
cd app
python main.py
```

### Frontend Setup
```bash
cd frontend
npm install
npm run dev
```

## Environment Configuration

Create a `.env` file in the `backend/` directory with the following variables:

```env
# Application Configuration
APP_NAME="Climate Curious API"
APP_VERSION="1.0.0"
DEBUG=false

# Server Configuration
HOST=0.0.0.0
PORT=8000

# CORS Configuration
ALLOWED_ORIGINS="http://localhost:3000,http://127.0.0.1:3000"
ALLOW_CREDENTIALS=true
ALLOW_METHODS="*"
ALLOW_HEADERS="*"

# API Configuration
API_KEY=your_api_key_here
BASE_URL=https://api.gov

# Data Configuration
DATA_SOURCE="Earth Observation Data"
DEFAULT_TIMEOUT=10

# Weather Condition Thresholds
VERY_HOT_THRESHOLD=90
VERY_COLD_THRESHOLD=32
VERY_WINDY_THRESHOLD=20
VERY_WET_THRESHOLD=0.5
VERY_UNCOMFORTABLE_THRESHOLD=80
```

## Development

### Backend Development
- **Entry Point**: `backend/app/main.py`
- **API Endpoints**: `backend/app/api/endpoints.py`
- **Configuration**: `backend/app/config.py`
- **Business Logic**: `backend/app/services/`
- **Data Models**: `backend/app/model.py`

### Frontend Development
- **Main App**: `frontend/src/app.jsx`
- **Components**: `frontend/src/components/`
- **API Client**: `frontend/src/services/api.js`

## API Documentation

Once the backend is running, visit:
- **Interactive API Docs**: http://localhost:8000/docs
- **ReDoc Documentation**: http://localhost:8000/redoc

## Contributing

1. Follow the existing code structure
2. Add proper documentation for new features
3. Use environment variables for configuration
4. Implement proper error handling
5. Add tests for new functionality

## License

This project is licensed under the MIT License.
