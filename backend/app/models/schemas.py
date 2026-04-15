"""
Pydantic models for API request/response validation
"""

from pydantic import BaseModel, Field, ConfigDict
from typing import List, Dict, Optional
from enum import Enum


class AttributionModelType(str, Enum):
    """Supported attribution models"""
    LAST_TOUCH = "last_touch"
    FIRST_TOUCH = "first_touch"
    LINEAR = "linear"
    ALL = "all"


class ChannelConfig(BaseModel):
    """Configuration for a channel"""
    name: str
    conversion_probability: float = Field(..., ge=0, le=1)
    average_spend: float = Field(..., ge=0)


class DatasetGenerationRequest(BaseModel):
    """Request to generate synthetic dataset"""
    num_users: int = Field(5000, ge=100, le=100000)
    channels: List[str] = Field(default=["influencer_marketing", "paid_search", "email", "social_media"])
    channel_configs: Optional[Dict[str, dict]] = None
    random_seed: int = 42


class ChannelMetrics(BaseModel):
    """Metrics for a single channel"""
    conversions: float
    spend: float
    cpa: Optional[float]
    roas: float


class AttributionResults(BaseModel):
    """Results from attribution analysis"""
    model_config = ConfigDict(protected_namespaces=())
    
    model_type: AttributionModelType
    channels: List[str]
    channel_metrics: Dict[str, ChannelMetrics]
    total_conversions: float
    total_spend: float
    portfolio_roas: float


class AllAttributionResults(BaseModel):
    """Results from all attribution models"""
    last_touch: AttributionResults
    first_touch: AttributionResults
    linear: AttributionResults


class BudgetAllocationRecommendation(BaseModel):
    """Budget allocation recommendation for a channel"""
    channel: str
    current_spend: float
    current_pct: float
    recommended_spend: float
    recommended_pct: float
    change_amount: float
    change_pct: float


class BudgetRecommendation(BaseModel):
    """Complete budget allocation recommendation"""
    total_budget: float
    recommendations: Dict[str, BudgetAllocationRecommendation]
    expected_conversion_lift_pct: float
    expected_roas_improvement_pct: float


class DatasetInfo(BaseModel):
    """Information about generated dataset"""
    num_users: int
    total_conversions: int
    conversion_rate: float
    total_spend: float
    average_spend_per_user: float
    average_touchpoints: float


class AnalysisRequest(BaseModel):
    """Request to run complete analysis"""
    num_users: int = Field(5000, ge=100, le=100000)
    channels: List[str] = Field(default=["influencer_marketing", "paid_search", "email", "social_media"])
    channel_configs: Optional[Dict[str, dict]] = None
    attribution_models: List[AttributionModelType] = Field(
        default=[AttributionModelType.LAST_TOUCH, AttributionModelType.FIRST_TOUCH, AttributionModelType.LINEAR]
    )
    random_seed: int = 42


class VizualizationExportRequest(BaseModel):
    """Request to export visualizations"""
    models: List[AttributionModelType] = Field(default=[AttributionModelType.LINEAR])
    format: str = Field("png", pattern="^(png|pdf|svg)$")


class HealthResponse(BaseModel):
    """Health check response"""
    status: str
    version: str
    attribution_models_available: List[str]
