"""
Application configuration management
Environment variable handling
API endpoint configurations
External service API keys and URLs
CORS and security settings
"""

import os
from typing import List
from dotenv import load_dotenv

# Load environment variables from .env file
load_dotenv()


class Settings:
    """Application configuration settings loaded from environment variables"""
    
    # API Configuration
    APP_NAME: str = os.getenv("APP_NAME", "Climate Curious API")
    APP_VERSION: str = os.getenv("APP_VERSION", "1.0.0")
    DEBUG: bool = os.getenv("DEBUG", "false").lower() == "true"
    
    # Server Configuration
    HOST: str = os.getenv("HOST", "0.0.0.0")
    PORT: int = int(os.getenv("PORT", "8000"))
    
    # CORS Configuration
    ALLOWED_ORIGINS: List[str] = os.getenv("ALLOWED_ORIGINS", "http://localhost:3000,http://127.0.0.1:3000").split(",")
    ALLOW_CREDENTIALS: bool = os.getenv("ALLOW_CREDENTIALS", "true").lower() == "true"
    ALLOW_METHODS: List[str] = os.getenv("ALLOW_METHODS", "*").split(",")
    ALLOW_HEADERS: List[str] = os.getenv("ALLOW_HEADERS", "*").split(",")
    
    # Meteomatics API Configuration
    METEOMATICS_USERNAME: str = os.getenv("METEOMATICS_USERNAME", "")
    METEOMATICS_PASSWORD: str = os.getenv("METEOMATICS_PASSWORD", "")
    
    # Legacy API Configuration (kept for backward compatibility)
    API_KEY: str = os.getenv("API_KEY", "")
    BASE_URL: str = os.getenv("BASE_URL", "")
    
    # Data Configuration
    DATA_SOURCE: str = os.getenv("DATA_SOURCE", "Meteomatics Weather API")
    DEFAULT_TIMEOUT: int = int(os.getenv("DEFAULT_TIMEOUT", "10"))
    
    # Weather Condition Thresholds
    VERY_HOT_THRESHOLD: float = float(os.getenv("VERY_HOT_THRESHOLD", "90"))
    VERY_COLD_THRESHOLD: float = float(os.getenv("VERY_COLD_THRESHOLD", "32"))
    VERY_WINDY_THRESHOLD: float = float(os.getenv("VERY_WINDY_THRESHOLD", "20"))
    VERY_WET_THRESHOLD: float = float(os.getenv("VERY_WET_THRESHOLD", "0.5"))
    VERY_UNCOMFORTABLE_THRESHOLD: float = float(os.getenv("VERY_UNCOMFORTABLE_THRESHOLD", "80"))


# Global settings instance
settings = Settings()