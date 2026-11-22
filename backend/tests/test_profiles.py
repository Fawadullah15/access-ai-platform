import uuid
import pytest
from httpx import AsyncClient


async def get_auth_token(client: AsyncClient, email: str, full_name: str = None) -> str:
    password = "TestPassword123!"
    payload = {"email": email, "password": password}
    if full_name:
        payload["full_name"] = full_name
    await client.post("/api/v1/auth/register", json=payload)
    login_res = await client.post("/api/v1/auth/login", json={"email": email, "password": password})
    return login_res.json()["access_token"]


@pytest.mark.asyncio
async def test_profile_retrieval_after_signup_with_name(client: AsyncClient):
    email = f"profile_test_{uuid.uuid4().hex[:8]}@accessai.pk"
    token = await get_auth_token(client, email, full_name="Ayesha Siddiqui")

    response = await client.get(
        "/api/v1/users/me/profile",
        headers={"Authorization": f"Bearer {token}"}
    )
    assert response.status_code == 200
    data = response.json()
    assert data["full_name"] == "Ayesha Siddiqui"
    assert data["country"] == "Pakistan"
    assert data["email"] == email


@pytest.mark.asyncio
async def test_profile_creation_for_user_without_initial_profile(client: AsyncClient):
    email = f"no_init_prof_{uuid.uuid4().hex[:8]}@accessai.pk"
    # Sign up without full_name
    token = await get_auth_token(client, email)

    # Initially, GET should return 404 ProfileNotFound
    get_res = await client.get(
        "/api/v1/users/me/profile",
        headers={"Authorization": f"Bearer {token}"}
    )
    assert get_res.status_code == 404

    # Create profile
    profile_payload = {
        "full_name": "Hamza Tariq",
        "age": 22,
        "province": "Khyber Pakhtunkhwa",
        "city": "Peshawar",
        "institution": "University of Peshawar",
        "education_level": "Undergraduate",
        "field_of_study": "Computer Science",
        "graduation_year": 2026,
        "cgpa": 3.65,
        "skills": ["Python", "FastAPI", "React"],
        "interests": ["Machine Learning", "Scholarships"],
        "preferred_language": "ps",
        "income_bracket": "40k_to_80k"
    }
    create_res = await client.post(
        "/api/v1/users/me/profile",
        json=profile_payload,
        headers={"Authorization": f"Bearer {token}"}
    )
    assert create_res.status_code == 201
    created_data = create_res.json()
    assert created_data["full_name"] == "Hamza Tariq"
    assert float(created_data["cgpa"]) == 3.65
    assert created_data["education_level"] == "Undergraduate"
    assert created_data["province"] == "Khyber Pakhtunkhwa"
    assert created_data["skills"] == ["Python", "FastAPI", "React"]
    assert created_data["income_bracket"] == "40k_to_80k"
    assert "monthly_household_income" not in created_data


@pytest.mark.asyncio
async def test_profile_update(client: AsyncClient):
    email = f"update_prof_{uuid.uuid4().hex[:8]}@accessai.pk"
    token = await get_auth_token(client, email, full_name="Original Name")

    update_payload = {
        "full_name": "Updated Name Khan",
        "cgpa": 3.85,
        "province": "Punjab",
        "city": "Lahore",
        "education_level": "Graduate"
    }
    response = await client.put(
        "/api/v1/users/me/profile",
        json=update_payload,
        headers={"Authorization": f"Bearer {token}"}
    )
    assert response.status_code == 200
    data = response.json()
    assert data["full_name"] == "Updated Name Khan"
    assert float(data["cgpa"]) == 3.85
    assert data["province"] == "Punjab"
    assert data["city"] == "Lahore"
    assert data["education_level"] == "Graduate"


@pytest.mark.asyncio
async def test_invalid_cgpa_rejected(client: AsyncClient):
    email = f"invalid_cgpa_{uuid.uuid4().hex[:8]}@accessai.pk"
    token = await get_auth_token(client, email, full_name="CGPA Tester")

    # CGPA > 4.0 must fail validation
    res_high = await client.put(
        "/api/v1/users/me/profile",
        json={"cgpa": 4.50},
        headers={"Authorization": f"Bearer {token}"}
    )
    assert res_high.status_code == 422

    # CGPA < 0.0 must fail validation
    res_low = await client.put(
        "/api/v1/users/me/profile",
        json={"cgpa": -0.5},
        headers={"Authorization": f"Bearer {token}"}
    )
    assert res_low.status_code == 422


@pytest.mark.asyncio
async def test_invalid_age_rejected(client: AsyncClient):
    email = f"invalid_age_{uuid.uuid4().hex[:8]}@accessai.pk"
    token = await get_auth_token(client, email, full_name="Age Tester")

    # Age < 10 must fail validation
    res_under = await client.put(
        "/api/v1/users/me/profile",
        json={"age": 5},
        headers={"Authorization": f"Bearer {token}"}
    )
    assert res_under.status_code == 422


@pytest.mark.asyncio
async def test_user_isolation_between_accounts(client: AsyncClient):
    # Register User A
    email_a = f"usera_{uuid.uuid4().hex[:8]}@accessai.pk"
    token_a = await get_auth_token(client, email_a, full_name="User Alpha")

    # Register User B
    email_b = f"userb_{uuid.uuid4().hex[:8]}@accessai.pk"
    token_b = await get_auth_token(client, email_b, full_name="User Beta")

    # User A requests /me/profile -> must receive User Alpha's profile
    res_a = await client.get(
        "/api/v1/users/me/profile",
        headers={"Authorization": f"Bearer {token_a}"}
    )
    assert res_a.status_code == 200
    assert res_a.json()["full_name"] == "User Alpha"
    assert res_a.json()["email"] == email_a

    # User B requests /me/profile -> must receive User Beta's profile
    res_b = await client.get(
        "/api/v1/users/me/profile",
        headers={"Authorization": f"Bearer {token_b}"}
    )
    assert res_b.status_code == 200
    assert res_b.json()["full_name"] == "User Beta"
    assert res_b.json()["email"] == email_b

    # Ensure profiles have different UUIDs and user_ids
    assert res_a.json()["id"] != res_b.json()["id"]
    assert res_a.json()["user_id"] != res_b.json()["user_id"]


@pytest.mark.asyncio
async def test_income_bracket_validation_and_privacy(client: AsyncClient):
    email = f"income_{uuid.uuid4().hex[:8]}@accessai.pk"
    token = await get_auth_token(client, email, full_name="Income Test User")

    # Valid bracket: below_40k
    res_ok = await client.put(
        "/api/v1/users/me/profile",
        json={"full_name": "Income Test User", "income_bracket": "below_40k"},
        headers={"Authorization": f"Bearer {token}"}
    )
    assert res_ok.status_code == 200
    assert res_ok.json()["income_bracket"] == "below_40k"
    assert "monthly_household_income" not in res_ok.json()

    # Valid bracket: prefer_not_to_say
    res_pnts = await client.put(
        "/api/v1/users/me/profile",
        json={"income_bracket": "prefer_not_to_say"},
        headers={"Authorization": f"Bearer {token}"}
    )
    assert res_pnts.status_code == 200
    assert res_pnts.json()["income_bracket"] == "prefer_not_to_say"

    # Invalid bracket: must be rejected with 422
    res_invalid = await client.put(
        "/api/v1/users/me/profile",
        json={"income_bracket": "over_1_million_unsupported"},
        headers={"Authorization": f"Bearer {token}"}
    )
    assert res_invalid.status_code == 422
