"""
Health check endpoints
"""

from fastapi import APIRouter
from app.models.schemas import HealthResponse
from app import __version__

router = APIRouter()


@router.get("/health", response_model=HealthResponse)
async def health_check():
    """Health check endpoint"""
    return HealthResponse(
        status="healthy",
        version=__version__,
        attribution_models_available=["last_touch", "first_touch", "linear"]
    )
