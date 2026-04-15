"""
Example backend tests
"""

import pytest
from fastapi.testclient import TestClient
from app.main import app
from app.core.attribution import AttributionEngine

client = TestClient(app)


class TestHealthCheck:
    """Health check endpoint tests"""
    
    def test_health_check(self):
        response = client.get("/api/health")
        assert response.status_code == 200
        data = response.json()
        assert data["status"] == "healthy"
        assert data["version"]


class TestDatasetGeneration:
    """Dataset generation tests"""
    
    def test_generate_dataset(self):
        payload = {
            "num_users": 1000,
            "channels": ["email", "paid_search"],
            "random_seed": 42
        }
        response = client.post("/api/analysis/generate-dataset", json=payload)
        assert response.status_code == 200
        data = response.json()
        assert data["num_users"] == 1000
        assert data["total_conversions"] > 0
        assert data["conversion_rate"] > 0
        assert data["total_spend"] > 0

    def test_dataset_generation_with_invalid_num_users(self):
        payload = {
            "num_users": 50,  # Below minimum
            "channels": ["email"],
            "random_seed": 42
        }
        response = client.post("/api/analysis/generate-dataset", json=payload)
        assert response.status_code == 422  # Validation error


class TestAnalysisEndpoints:
    """Attribution analysis tests"""
    
    def test_run_analysis(self):
        payload = {
            "num_users": 100,
            "channels": ["email", "paid_search"],
            "random_seed": 42
        }
        response = client.post("/api/analysis/analyze", json=payload)
        assert response.status_code == 200
        data = response.json()
        assert "last_touch" in data
        assert "first_touch" in data
        assert "linear" in data

    def test_budget_recommendation(self):
        payload = {
            "num_users": 100,
            "channels": ["email", "paid_search"],
            "random_seed": 42
        }
        response = client.post("/api/analysis/budget-recommendation", json=payload)
        assert response.status_code == 200
        data = response.json()
        assert "total_budget" in data
        assert "recommendations" in data
        assert "expected_conversion_lift_pct" in data


class TestAttributionEngine:
    """Attribution engine unit tests"""
    
    def test_engine_initialization(self):
        channels = ["email", "social"]
        engine = AttributionEngine(channels=channels)
        assert engine.channels == channels

    def test_dataset_generation(self):
        engine = AttributionEngine(channels=["email", "social"])
        df = engine.generate_synthetic_data(num_users=100, random_seed=42)
        assert len(df) == 100
        assert "converted" in df.columns
        assert "touchpoints" in df.columns

    def test_linear_attribution(self):
        engine = AttributionEngine(channels=["email", "social"])
        df = engine.generate_synthetic_data(num_users=100, random_seed=42)
        conversions, spend = engine.linear_attribution(df)
        assert "email" in conversions or "social" in conversions

    def test_calculate_metrics(self):
        engine = AttributionEngine(channels=["email", "social"])
        conversions = {"email": 10, "social": 20}
        spend = {"email": 100, "social": 200}
        metrics = engine.calculate_metrics(conversions, spend)
        
        assert metrics["email"]["conversions"] == 10
        assert metrics["email"]["spend"] == 100
        assert metrics["email"]["roas"] == 0.1
        assert metrics["email"]["cpa"] == 10.0


if __name__ == "__main__":
    pytest.main([__file__, "-v"])
