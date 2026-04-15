"""
Analysis endpoints for marketing attribution
"""

from fastapi import APIRouter, HTTPException
from typing import Dict
import numpy as np
import io
import base64

from app.core.attribution import AttributionEngine
from app.models.schemas import (
    DatasetGenerationRequest,
    DatasetInfo,
    AnalysisRequest,
    AllAttributionResults,
    AttributionResults,
    ChannelMetrics,
    BudgetRecommendation,
    BudgetAllocationRecommendation,
    AttributionModelType
)

router = APIRouter()

# Store generated data in memory (for production, use database)
_datasets: Dict = {}
_analysis_results: Dict = {}


@router.post("/generate-dataset", response_model=DatasetInfo)
async def generate_dataset(request: DatasetGenerationRequest) -> DatasetInfo:
    """
    Generate synthetic multi-touch attribution dataset
    
    Parameters:
    - num_users: Number of users to generate (100-100,000)
    - channels: List of channel names
    - channel_configs: Optional custom channel configurations
    - random_seed: Seed for reproducibility
    """
    try:
        engine = AttributionEngine(
            channels=request.channels,
            channel_config=request.channel_configs
        )
        
        df = engine.generate_synthetic_data(
            num_users=request.num_users,
            random_seed=request.random_seed
        )
        
        # Store dataset
        dataset_id = f"dataset_{request.random_seed}"
        _datasets[dataset_id] = {
            'engine': engine,
            'df': df,
            'config': request
        }
        
        conversion_rate = df['converted'].mean()
        total_spend = df['total_spend'].sum()
        total_conversions = df['converted'].sum()
        
        return DatasetInfo(
            num_users=request.num_users,
            total_conversions=int(total_conversions),
            conversion_rate=conversion_rate,
            total_spend=float(total_spend),
            average_spend_per_user=float(df['total_spend'].mean()),
            average_touchpoints=float(df['num_touchpoints'].mean())
        )
    except Exception as e:
        raise HTTPException(status_code=400, detail=f"Dataset generation failed: {str(e)}")


@router.post("/analyze", response_model=AllAttributionResults)
async def run_analysis(request: AnalysisRequest) -> AllAttributionResults:
    """
    Run complete attribution analysis with all models
    
    Parameters:
    - num_users: Number of users to analyze
    - channels: List of channels to analyze
    - channel_configs: Optional custom channel configurations
    - attribution_models: List of models to run (last_touch, first_touch, linear)
    - random_seed: Seed for reproducibility
    """
    try:
        engine = AttributionEngine(
            channels=request.channels,
            channel_config=request.channel_configs
        )
        
        df = engine.generate_synthetic_data(
            num_users=request.num_users,
            random_seed=request.random_seed
        )
        
        results = engine.analyze_all_models(df)
        
        # Format results
        def format_results(model_results, model_type):
            metrics_data = model_results['metrics']
            total_conversions = sum(m['conversions'] for m in metrics_data.values())
            total_spend = sum(m['spend'] for m in metrics_data.values())
            portfolio_roas = total_conversions / total_spend if total_spend > 0 else 0
            
            channel_metrics = {
                channel: ChannelMetrics(**metrics_data[channel])
                for channel in request.channels
            }
            
            return AttributionResults(
                model_type=model_type,
                channels=request.channels,
                channel_metrics=channel_metrics,
                total_conversions=float(total_conversions),
                total_spend=float(total_spend),
                portfolio_roas=float(portfolio_roas)
            )
        
        return AllAttributionResults(
            last_touch=format_results(results['last_touch'], AttributionModelType.LAST_TOUCH),
            first_touch=format_results(results['first_touch'], AttributionModelType.FIRST_TOUCH),
            linear=format_results(results['linear'], AttributionModelType.LINEAR)
        )
    except Exception as e:
        raise HTTPException(status_code=400, detail=f"Analysis failed: {str(e)}")


@router.post("/budget-recommendation", response_model=BudgetRecommendation)
async def get_budget_recommendation(request: AnalysisRequest) -> BudgetRecommendation:
    """
    Get budget allocation recommendation based on linear attribution
    
    Parameters:
    - num_users: Number of users to analyze
    - channels: List of channels to analyze
    - channel_configs: Optional custom channel configurations
    - random_seed: Seed for reproducibility
    """
    try:
        engine = AttributionEngine(
            channels=request.channels,
            channel_config=request.channel_configs
        )
        
        df = engine.generate_synthetic_data(
            num_users=request.num_users,
            random_seed=request.random_seed
        )
        
        # Run linear attribution analysis
        lin_conv, lin_spend = engine.linear_attribution(df)
        lin_metrics = engine.calculate_metrics(lin_conv, lin_spend)
        
        # Get total budget
        total_budget = sum(lin_spend.values())
        
        # Get recommendations
        recommendations_dict = engine.recommend_allocation(lin_metrics, total_budget)
        
        # Calculate projections
        current_conversions = sum(lin_conv.values())
        projected_conversions = 0
        
        for channel in request.channels:
            projected_conv = recommendations_dict[channel]['recommended_spend'] / lin_metrics[channel]['cpa']
            projected_conversions += projected_conv
        
        current_roas = current_conversions / total_budget if total_budget > 0 else 0
        projected_roas = projected_conversions / total_budget if total_budget > 0 else 0
        
        conversion_lift = ((projected_conversions - current_conversions) / current_conversions * 100) if current_conversions > 0 else 0
        roas_improvement = ((projected_roas - current_roas) / current_roas * 100) if current_roas > 0 else 0
        
        # Format recommendations
        recommendations = {
            channel: BudgetAllocationRecommendation(**rec_data)
            for channel, rec_data in recommendations_dict.items()
        }
        
        return BudgetRecommendation(
            total_budget=float(total_budget),
            recommendations=recommendations,
            expected_conversion_lift_pct=float(conversion_lift),
            expected_roas_improvement_pct=float(roas_improvement)
        )
    except Exception as e:
        raise HTTPException(status_code=400, detail=f"Budget recommendation failed: {str(e)}")


@router.get("/channels")
async def get_available_channels():
    """Get default available channels"""
    return {
        "channels": ["influencer_marketing", "paid_search", "email", "social_media"],
        "description": "Default marketing channels for attribution analysis"
    }


@router.get("/models")
async def get_available_models():
    """Get available attribution models"""
    return {
        "models": [
            {
                "id": "last_touch",
                "name": "Last-Touch Attribution",
                "description": "All credit to the last channel in user journey"
            },
            {
                "id": "first_touch",
                "name": "First-Touch Attribution",
                "description": "All credit to the first channel in user journey"
            },
            {
                "id": "linear",
                "name": "Linear Attribution",
                "description": "Credit equally distributed across all channels"
            }
        ]
    }
