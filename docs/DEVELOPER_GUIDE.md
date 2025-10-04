# Developer Guide

## Getting Started

### Prerequisites
- Python 3.13+
- Node.js 18+
- npm or yarn

### Initial Setup

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd ClimateCurious
   ```

2. **Backend Setup**
   ```bash
   cd backend
   python -m venv venv
   source venv/bin/activate  # On Windows: venv\Scripts\activate
   pip install -r app/requirements.txt
   cp env.example .env
   # Edit .env with your configuration
   ```

3. **Frontend Setup**
   ```bash
   cd frontend
   npm install
   ```

## File Structure Guide

### Backend Files

#### `main.py` - Application Entry Point
- **What it does**: Starts the FastAPI application
- **When to modify**: Adding middleware, changing app configuration
- **Key imports**: FastAPI, CORS middleware, settings

#### `config.py` - Configuration Management
- **What it does**: Loads environment variables and provides settings
- **When to modify**: Adding new configuration options
- **Key components**: Settings class, environment variable loading

#### `api/endpoints.py` - API Routes
- **What it does**: Defines all REST API endpoints
- **When to modify**: Adding new endpoints, modifying existing ones
- **Key components**: Router, endpoint functions, HTTP status codes

#### `model.py` - Data Models
- **What it does**: Defines Pydantic models for request/response validation
- **When to modify**: Adding new data structures, validation rules
- **Key components**: Pydantic models, validation schemas

#### `services/` - Business Logic
- **What it does**: Contains business logic separated from API layer
- **When to modify**: Implementing core functionality
- **Key files**:
  - `weather_service.py` - Weather data processing
  - `location_service.py` - Location-based services
  - `data_export_service.py` - Data export functionality

#### `utils/` - Utility Functions
- **What it does**: Reusable helper functions
- **When to modify**: Adding common functionality
- **Key files**:
  - `calculations.py` - Mathematical calculations
  - `api_client.py` - API integration
  - `validators.py` - Input validation

### Frontend Files

#### `app.jsx` - Main Application Component
- **What it does**: Root React component
- **When to modify**: Adding global state, routing, main layout

#### `services/api.js` - API Client
- **What it does**: Handles HTTP requests to backend
- **When to modify**: Adding new API calls, modifying request handling

#### `components/` - React Components
- **What it does**: Reusable UI components
- **When to modify**: Adding new UI elements, modifying existing ones

## Development Workflow

### Adding a New API Endpoint

1. **Define the endpoint** in `api/endpoints.py`
   ```python
   @router.get("/new-endpoint")
   async def new_endpoint(param: str):
       # Implementation
       pass
   ```

2. **Create data models** in `model.py`
   ```python
   class NewRequest(BaseModel):
       param: str
   
   class NewResponse(BaseModel):
       result: str
   ```

3. **Implement business logic** in appropriate service file
   ```python
   class NewService:
       async def process_data(self, param: str) -> str:
           # Business logic
           return result
   ```

4. **Update the endpoint** to use the service
   ```python
   @router.get("/new-endpoint")
   async def new_endpoint(param: str):
       service = NewService()
       result = await service.process_data(param)
       return {"result": result}
   ```

### Adding a New Frontend Component

1. **Create the component** in `components/`
   ```jsx
   // components/NewComponent/NewComponent.jsx
   import React from 'react';
   
   const NewComponent = ({ prop }) => {
     return (
       <div>
         <h1>{prop}</h1>
       </div>
     );
   };
   
   export default NewComponent;
   ```

2. **Add CSS** if needed
   ```css
   /* components/NewComponent/NewComponent.css */
   .new-component {
     /* styles */
   }
   ```

3. **Import and use** in parent component
   ```jsx
   import NewComponent from './components/NewComponent/NewComponent';
   
   // Use in JSX
   <NewComponent prop="value" />
   ```

## Configuration

### Environment Variables

All configuration is managed through environment variables. See `backend/env.example` for the complete list.

### Adding New Configuration

1. **Add to `config.py`**
   ```python
   NEW_SETTING: str = os.getenv("NEW_SETTING", "default_value")
   ```

2. **Add to `env.example`**
   ```env
   NEW_SETTING=your_value_here
   ```

3. **Use in code**
   ```python
   from config import settings
   value = settings.NEW_SETTING
   ```

## Testing

### Backend Testing
```bash
cd backend
python -m pytest
```

### Frontend Testing
```bash
cd frontend
npm test
```

## Code Style

### Python (Backend)
- Follow PEP 8 guidelines
- Use type hints for all functions
- Add comprehensive docstrings
- Use meaningful variable names

### JavaScript (Frontend)
- Use ESLint configuration
- Follow React best practices
- Use meaningful component and variable names
- Add PropTypes or TypeScript for type safety

## Debugging

### Backend Debugging
- Use `DEBUG=true` in environment variables
- Check logs in terminal
- Use FastAPI's interactive docs at `/docs`

### Frontend Debugging
- Use browser developer tools
- Check console for errors
- Use React Developer Tools extension

## Common Issues

### Backend Issues
- **Import errors**: Check virtual environment activation
- **Configuration errors**: Verify `.env` file exists and is properly formatted
- **Port conflicts**: Change `PORT` in environment variables

### Frontend Issues
- **API connection errors**: Check backend is running and CORS is configured
- **Build errors**: Check Node.js version and dependencies
- **Runtime errors**: Check browser console for error messages

## Deployment

### Backend Deployment
1. Set production environment variables
2. Install dependencies in production environment
3. Run with production WSGI server (gunicorn, uvicorn)

### Frontend Deployment
1. Build production bundle: `npm run build`
2. Serve static files with web server (nginx, Apache)
3. Configure API URL for production backend

## Contributing

1. Create feature branch from main
2. Make changes following code style guidelines
3. Add tests for new functionality
4. Update documentation as needed
5. Submit pull request with clear description

## Resources

- [FastAPI Documentation](https://fastapi.tiangolo.com/)
- [React Documentation](https://reactjs.org/docs/)
- [API Documentation](https://api.gov/)
- [Pydantic Documentation](https://pydantic-docs.helpmanual.io/)
