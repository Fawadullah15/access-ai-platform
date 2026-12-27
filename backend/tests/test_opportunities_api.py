import pytest
import uuid
from httpx import AsyncClient
from datetime import date, timedelta
from pathlib import Path
from sqlalchemy.ext.asyncio import AsyncSession
from app.models.opportunity import Opportunity
from app.models.user import User
from app.core.security import get_password_hash
from app.services.ingestion_service import OpportunityIngestionService


@pytest.fixture(autouse=True)
async def seed_test_opportunities(db_session: AsyncSession):
    from sqlalchemy import select
    # Check if admin already exists
    stmt = select(User).where(User.email == "admin@accessai.pk")
    existing_admin = (await db_session.execute(stmt)).scalar_one_or_none()
    if not existing_admin:
        admin = User(
            email="admin@accessai.pk",
            password_hash=get_password_hash("AdminSecure2026!"),
            role="admin",
            is_active=True
        )
        db_session.add(admin)
        await db_session.flush()

    # Import seed opportunities and normalize deadlines relative to date.today()
    # so integration tests remain deterministic regardless of calendar year.
    seed_path = Path(__file__).resolve().parent.parent.parent / "data" / "seed" / "opportunities.json"
    await OpportunityIngestionService.import_seed_file(db_session, seed_path)
    expired_hec_id = uuid.UUID("e4b52994-6b21-4f18-a6e3-289b4f9812cc")
    seeded_opps = (await db_session.execute(select(Opportunity))).scalars().all()
    for idx, opp in enumerate(seeded_opps):
        if opp.id == expired_hec_id:
            opp.application_deadline = date.today() - timedelta(days=30)
        else:
            opp.application_deadline = date.today() + timedelta(days=15 + idx * 10)
    await db_session.flush()


@pytest.mark.asyncio
async def test_search_opportunities_public(client: AsyncClient):
    resp = await client.get("/api/v1/opportunities")
    assert resp.status_code == 200
    data = resp.json()
    assert "items" in data
    assert "total_items" in data
    # 4 active opportunities (1 has deadline in October 2026 and is excluded by default)
    assert data["total_items"] >= 4
    assert len(data["items"]) >= 4

    # Check structure of items
    item = data["items"][0]
    assert "id" in item
    assert "title" in item
    assert "organization" in item
    assert "category" in item
    assert "application_deadline" in item


@pytest.mark.asyncio
async def test_search_filtering_and_keywords(client: AsyncClient):
    # Keyword search for active provider "PEEF" or "Systems"
    resp = await client.get("/api/v1/opportunities?q=PEEF")
    assert resp.status_code == 200
    items = resp.json()["items"]
    assert len(items) >= 1
    assert any("PEEF" in it["title"] or "PEEF" in it["organization"] for it in items)

    # Category filter
    resp_cat = await client.get("/api/v1/opportunities?category=internship")
    assert resp_cat.status_code == 200
    cat_items = resp_cat.json()["items"]
    assert len(cat_items) >= 1
    assert all(it["category"] == "internship" for it in cat_items)


@pytest.mark.asyncio
async def test_get_opportunity_detail(client: AsyncClient):
    # Get all opportunities first
    list_resp = await client.get("/api/v1/opportunities")
    first_id = list_resp.json()["items"][0]["id"]

    detail_resp = await client.get(f"/api/v1/opportunities/{first_id}")
    assert detail_resp.status_code == 200
    detail = detail_resp.json()
    assert detail["id"] == first_id
    assert "full_description" in detail
    assert "official_application_url" in detail
    assert "official_source_url" in detail
    assert "rules" in detail


@pytest.mark.asyncio
async def test_deterministic_eligibility_evaluation_endpoint(client: AsyncClient):
    list_resp = await client.get("/api/v1/opportunities")
    items = list_resp.json()["items"]
    # Find PEEF opportunity which requires Punjab and Graduate
    peef_opp = next((it for it in items if "peef" in it["title"].lower()), items[0])

    # 1. Guest evaluation with qualified profile override
    eval_resp = await client.post(
        f"/api/v1/opportunities/{peef_opp['id']}/evaluate-eligibility",
        json={
            "education_level": "Graduate",
            "province": "Punjab",
            "income_bracket": "below_40k"
        }
    )
    assert eval_resp.status_code == 200
    res = eval_resp.json()
    assert res["status"] in ("eligible", "potentially_eligible")
    assert res["requirements_checked"] >= 1

    # 2. Evaluation with failing province (Sindh instead of Punjab)
    eval_resp_fail = await client.post(
        f"/api/v1/opportunities/{peef_opp['id']}/evaluate-eligibility",
        json={
            "education_level": "Graduate",
            "province": "Sindh",
            "income_bracket": "below_40k"
        }
    )
    assert eval_resp_fail.status_code == 200
    res_fail = eval_resp_fail.json()
    assert res_fail["status"] == "ineligible"


@pytest.mark.asyncio
async def test_user_bookmarks_and_isolation(client: AsyncClient):
    # Register User 1
    u1_email = f"bookmarker_1_{uuid.uuid4().hex[:6]}@accessai.pk"
    u1_pass = "TestPass123!"
    reg1 = await client.post("/api/v1/auth/register", json={"email": u1_email, "password": u1_pass, "full_name": "User One"})
    token1 = (await client.post("/api/v1/auth/login", json={"email": u1_email, "password": u1_pass})).json()["access_token"]
    headers1 = {"Authorization": f"Bearer {token1}"}

    # Register User 2
    u2_email = f"bookmarker_2_{uuid.uuid4().hex[:6]}@accessai.pk"
    u2_pass = "TestPass456!"
    await client.post("/api/v1/auth/register", json={"email": u2_email, "password": u2_pass, "full_name": "User Two"})
    token2 = (await client.post("/api/v1/auth/login", json={"email": u2_email, "password": u2_pass})).json()["access_token"]
    headers2 = {"Authorization": f"Bearer {token2}"}

    # Get sample opportunity
    opp_id = (await client.get("/api/v1/opportunities")).json()["items"][0]["id"]

    # User 1 bookmarks opportunity
    save_resp = await client.post(f"/api/v1/users/me/saved/{opp_id}", headers=headers1, json={"notes": "My top priority"})
    assert save_resp.status_code == 201
    assert save_resp.json()["opportunity_id"] == opp_id

    # Check User 1 saved list
    u1_saved = (await client.get("/api/v1/users/me/saved", headers=headers1)).json()
    assert len(u1_saved) == 1
    assert u1_saved[0]["opportunity_id"] == opp_id

    # User 2 saved list must be empty (ISOLATION)
    u2_saved = (await client.get("/api/v1/users/me/saved", headers=headers2)).json()
    assert len(u2_saved) == 0

    # User 1 removes bookmark
    del_resp = await client.delete(f"/api/v1/users/me/saved/{opp_id}", headers=headers1)
    assert del_resp.status_code == 200
    u1_saved_after = (await client.get("/api/v1/users/me/saved", headers=headers1)).json()
    assert len(u1_saved_after) == 0


@pytest.mark.asyncio
async def test_application_tracking(client: AsyncClient):
    email = f"applicant_{uuid.uuid4().hex[:6]}@accessai.pk"
    password = "TestApplicant123!"
    await client.post("/api/v1/auth/register", json={"email": email, "password": password, "full_name": "Applicant"})
    token = (await client.post("/api/v1/auth/login", json={"email": email, "password": password})).json()["access_token"]
    headers = {"Authorization": f"Bearer {token}"}

    opp_id = (await client.get("/api/v1/opportunities")).json()["items"][0]["id"]

    # Track application
    create_resp = await client.post(
        f"/api/v1/users/me/applications/{opp_id}",
        headers=headers,
        json={"status": "planning_to_apply", "notes": "Need to get transcript from university"}
    )
    assert create_resp.status_code == 201
    app_data = create_resp.json()
    assert app_data["status"] == "planning_to_apply"
    app_id = app_data["id"]

    # Update status to submitted (valid: planning_to_apply -> submitted)
    upd_resp = await client.put(
        f"/api/v1/users/me/applications/{app_id}",
        headers=headers,
        json={"status": "submitted", "notes": "Application submitted via online portal"}
    )
    assert upd_resp.status_code == 200
    assert upd_resp.json()["status"] == "submitted"

    # Valid transition: submitted -> under_review
    upd_review = await client.put(
        f"/api/v1/users/me/applications/{app_id}",
        headers=headers,
        json={"status": "under_review"}
    )
    assert upd_review.status_code == 200
    assert upd_review.json()["status"] == "under_review"

    # Valid transition: under_review -> rejected
    upd_rejected = await client.put(
        f"/api/v1/users/me/applications/{app_id}",
        headers=headers,
        json={"status": "rejected"}
    )
    assert upd_rejected.status_code == 200
    assert upd_rejected.json()["status"] == "rejected"

    # Invalid transition (DEF-06 FSM check): rejected is terminal -> cannot transition to preparing
    invalid_resp = await client.put(
        f"/api/v1/users/me/applications/{app_id}",
        headers=headers,
        json={"status": "preparing"}
    )
    assert invalid_resp.status_code == 400
    assert "Invalid application status transition" in invalid_resp.json()["detail"]


@pytest.mark.asyncio
async def test_admin_rbac_protection(client: AsyncClient):
    # Non-admin user attempts admin endpoint -> 403 Forbidden
    email = f"student_{uuid.uuid4().hex[:6]}@accessai.pk"
    password = "StudentPass123!"
    reg_resp = await client.post("/api/v1/auth/register", json={
        "email": email,
        "password": password,
        "full_name": "Regular Student",
        "role": "admin"  # Attempt privilege escalation during registration
    })
    assert reg_resp.status_code == 201
    assert reg_resp.json()["role"] == "user"  # Must remain normal user!

    token = (await client.post("/api/v1/auth/login", json={"email": email, "password": password})).json()["access_token"]
    student_headers = {"Authorization": f"Bearer {token}"}

    # Attempt to change role via profile endpoint
    prof_resp = await client.put(
        "/api/v1/users/me/profile",
        headers=student_headers,
        json={"full_name": "Attempting Admin", "role": "admin"}
    )
    # Profile update schema does not accept role; users table remains untouched
    assert prof_resp.status_code == 200
    me_resp = await client.get("/api/v1/auth/me", headers=student_headers)
    assert me_resp.json()["role"] == "user"

    # Non-admin access to admin opportunities list is strictly forbidden
    admin_resp = await client.get("/api/v1/admin/opportunities", headers=student_headers)
    assert admin_resp.status_code == 403
    assert "Administrative privileges required" in admin_resp.json()["detail"]


@pytest.mark.asyncio
async def test_admin_opportunity_workflow(client: AsyncClient):
    # Login as provisioned admin
    login_resp = await client.post("/api/v1/auth/login", json={"email": "admin@accessai.pk", "password": "AdminSecure2026!"})
    assert login_resp.status_code == 200
    admin_token = login_resp.json()["access_token"]
    admin_headers = {"Authorization": f"Bearer {admin_token}"}

    # 1. Admin creates draft opportunity
    create_payload = {
        "title": "Prime Minister Youth Internship 2027",
        "organization": "National Youth Programme",
        "category": "internship",
        "opportunity_type": "paid",
        "short_description": "Six-month paid internship with stipend for young graduates across Pakistan.",
        "full_description": "Comprehensive youth skills and practical workplace experience program initiated by the Federal Government.",
        "application_deadline": (date.today() + timedelta(days=60)).isoformat(),
        "official_application_url": "https://pmyp.gov.pk/apply",
        "official_source_url": "https://pmyp.gov.pk",
        "verification_status": "pending_review",
        "funding_amount": "PKR 40,000 monthly stipend",
        "education_levels": ["Undergraduate", "Graduate"]
    }
    create_resp = await client.post("/api/v1/admin/opportunities", headers=admin_headers, json=create_payload)
    assert create_resp.status_code == 201
    created_opp = create_resp.json()
    opp_id = created_opp["id"]
    assert created_opp["verification_status"] == "pending_review"

    # Pending review opportunity must NOT appear in normal public search!
    pub_search = await client.get(f"/api/v1/opportunities?q=Youth%20Internship%202027")
    assert pub_search.status_code == 200
    assert len(pub_search.json()["items"]) == 0

    # 2. Admin verifies opportunity
    verify_resp = await client.post(
        f"/api/v1/admin/opportunities/{opp_id}/verify",
        headers=admin_headers,
        json={"verification_status": "verified", "evidence_notes": "Official notification confirmed on pmyp.gov.pk"}
    )
    assert verify_resp.status_code == 200
    assert verify_resp.json()["verification_status"] == "verified"

    # DEF-05 Verification: Audit logs must capture structured state diff (from_status -> to_status)
    logs_resp = await client.get("/api/v1/admin/opportunities/audit-logs/recent", headers=admin_headers)
    assert logs_resp.status_code == 200
    recent_logs = logs_resp.json()
    assert len(recent_logs) >= 1
    latest_verify_log = next((l for l in recent_logs if l["target_id"] == opp_id and "verified" in l["action"]), None)
    assert latest_verify_log is not None
    assert latest_verify_log["details"]["from_status"] == "pending_review"
    assert latest_verify_log["details"]["to_status"] == "verified"

    # Now verified opportunity DOES appear in public search!
    pub_search_after = await client.get(f"/api/v1/opportunities?q=Youth%20Internship%202027")
    assert pub_search_after.status_code == 200
    assert len(pub_search_after.json()["items"]) == 1
