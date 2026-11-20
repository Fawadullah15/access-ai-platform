import pytest
from httpx import AsyncClient
from app.core.config import settings
from app.db.session import check_db_connection


@pytest.mark.asyncio
async def test_root_endpoint(client: AsyncClient):
    response = await client.get("/")
    assert response.status_code == 200
    data = response.json()
    assert data["name"] == "AccessAI"
    assert data["status"] == "online"
    assert "tagline" in data
    assert data["api_v1"] == "/api/v1"


@pytest.mark.asyncio
async def test_health_liveness_endpoint(client: AsyncClient):
    response = await client.get("/health")
    assert response.status_code == 200
    data = response.json()
    assert data["status"] == "healthy"
    assert "timestamp" in data


@pytest.mark.asyncio
async def test_ready_readiness_endpoint(client: AsyncClient):
    response = await client.get("/ready")
    assert response.status_code in (200, 503)
    data = response.json()
    assert "status" in data
    assert "database" in data
    assert data["ai_provider"] == "mock"


@pytest.mark.asyncio
async def test_database_connectivity_check():
    # Verify the check_db_connection function executes cleanly
    is_connected = await check_db_connection()
    # When local database is configured, should return boolean without raising uncaught exceptions
    assert isinstance(is_connected, bool)


def test_settings_validation():
    assert settings.APP_NAME == "AccessAI"
    assert settings.AI_PROVIDER == "mock"
    assert settings.ALGORITHM == "HS256"
    assert settings.ACCESS_TOKEN_EXPIRE_MINUTES > 0
    assert isinstance(settings.ALLOWED_ORIGINS, list)
    assert len(settings.ALLOWED_ORIGINS) > 0
