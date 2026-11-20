import uuid
from datetime import timedelta
import pytest
from httpx import AsyncClient
from app.core.security import (
    verify_password,
    get_password_hash,
    create_access_token
)


@pytest.mark.asyncio
async def test_register_success(client: AsyncClient):
    unique_email = f"student_{uuid.uuid4().hex[:8]}@accessai.pk"
    payload = {
        "email": unique_email,
        "password": "StrongPassword123!",
        "full_name": "Ahmad Khan",
        "preferred_language": "ps"
    }
    response = await client.post("/api/v1/auth/register", json=payload)
    assert response.status_code == 201
    data = response.json()
    assert data["email"] == unique_email
    assert data["role"] == "user"
    assert data["is_active"] is True
    assert "password" not in data
    assert "password_hash" not in data


@pytest.mark.asyncio
async def test_register_duplicate_email_fails(client: AsyncClient):
    unique_email = f"dup_{uuid.uuid4().hex[:8]}@accessai.pk"
    payload = {
        "email": unique_email,
        "password": "StrongPassword123!",
        "full_name": "Fatima Bibi"
    }
    res1 = await client.post("/api/v1/auth/register", json=payload)
    assert res1.status_code == 201

    # Second attempt with same email must fail
    res2 = await client.post("/api/v1/auth/register", json=payload)
    assert res2.status_code == 400
    assert "already exists" in res2.json()["detail"]


@pytest.mark.asyncio
async def test_register_short_password_fails(client: AsyncClient):
    payload = {
        "email": f"short_{uuid.uuid4().hex[:8]}@accessai.pk",
        "password": "short",  # Less than 8 characters
        "full_name": "Test User"
    }
    response = await client.post("/api/v1/auth/register", json=payload)
    assert response.status_code == 422


@pytest.mark.asyncio
async def test_password_hashing_security():
    plain = "SuperSecretPassword123"
    hashed = get_password_hash(plain)
    
    # Hash must not contain plaintext
    assert plain not in hashed
    # Must use bcrypt format ($2b$)
    assert hashed.startswith("$2b$") or hashed.startswith("$2a$")
    # Must verify correctly
    assert verify_password(plain, hashed) is True
    # Must reject wrong password
    assert verify_password("WrongPassword!", hashed) is False


@pytest.mark.asyncio
async def test_login_success_returns_jwt(client: AsyncClient):
    email = f"login_{uuid.uuid4().hex[:8]}@accessai.pk"
    password = "CorrectPassword123!"
    
    # 1. Register
    await client.post("/api/v1/auth/register", json={
        "email": email,
        "password": password,
        "full_name": "Tariq Ali"
    })

    # 2. Login
    response = await client.post("/api/v1/auth/login", json={
        "email": email,
        "password": password
    })
    assert response.status_code == 200
    data = response.json()
    assert "access_token" in data
    assert data["token_type"] == "bearer"
    assert data["expires_in"] == 3600


@pytest.mark.asyncio
async def test_login_invalid_password_fails(client: AsyncClient):
    email = f"badpass_{uuid.uuid4().hex[:8]}@accessai.pk"
    password = "CorrectPassword123!"
    
    await client.post("/api/v1/auth/register", json={
        "email": email,
        "password": password,
        "full_name": "Zubair Shah"
    })

    response = await client.post("/api/v1/auth/login", json={
        "email": email,
        "password": "WrongPassword123!"
    })
    assert response.status_code == 401
    assert "Incorrect email or password" in response.json()["detail"]


@pytest.mark.asyncio
async def test_login_nonexistent_user_fails(client: AsyncClient):
    response = await client.post("/api/v1/auth/login", json={
        "email": "nonexistent_random_user@accessai.pk",
        "password": "SomePassword123!"
    })
    assert response.status_code == 401


@pytest.mark.asyncio
async def test_protected_me_endpoint_with_valid_token(client: AsyncClient):
    email = f"me_{uuid.uuid4().hex[:8]}@accessai.pk"
    password = "Password123!"
    
    reg_res = await client.post("/api/v1/auth/register", json={
        "email": email,
        "password": password,
        "full_name": "Bilal Khan"
    })
    user_id = reg_res.json()["id"]

    login_res = await client.post("/api/v1/auth/login", json={
        "email": email,
        "password": password
    })
    token = login_res.json()["access_token"]

    # Call /api/v1/auth/me
    response = await client.get(
        "/api/v1/auth/me",
        headers={"Authorization": f"Bearer {token}"}
    )
    assert response.status_code == 200
    assert response.json()["id"] == user_id
    assert response.json()["email"] == email


@pytest.mark.asyncio
async def test_protected_endpoint_missing_token_fails(client: AsyncClient):
    response = await client.get("/api/v1/auth/me")
    assert response.status_code in (401, 403)


@pytest.mark.asyncio
async def test_protected_endpoint_expired_token_fails(client: AsyncClient):
    expired_token = create_access_token(
        data={"sub": str(uuid.uuid4()), "email": "expired@test.pk", "role": "user"},
        expires_delta=timedelta(seconds=-10)  # Expired in past
    )
    response = await client.get(
        "/api/v1/auth/me",
        headers={"Authorization": f"Bearer {expired_token}"}
    )
    assert response.status_code == 401
    assert "expired" in response.json()["detail"].lower()


@pytest.mark.asyncio
async def test_protected_endpoint_invalid_signature_fails(client: AsyncClient):
    # Fake token with invalid signature
    fake_token = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxMjM0NTY3ODkwIn0.dozjgN_fake_signature"
    response = await client.get(
        "/api/v1/auth/me",
        headers={"Authorization": f"Bearer {fake_token}"}
    )
    assert response.status_code == 401


@pytest.mark.asyncio
async def test_logout_endpoint(client: AsyncClient):
    email = f"logout_{uuid.uuid4().hex[:8]}@accessai.pk"
    password = "Password123!"
    
    await client.post("/api/v1/auth/register", json={
        "email": email,
        "password": password
    })
    login_res = await client.post("/api/v1/auth/login", json={
        "email": email,
        "password": password
    })
    token = login_res.json()["access_token"]

    response = await client.post(
        "/api/v1/auth/logout",
        headers={"Authorization": f"Bearer {token}"}
    )
    assert response.status_code == 200
    assert "Logged out successfully" in response.json()["message"]
