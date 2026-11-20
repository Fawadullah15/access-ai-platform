# Roadmap Phase 02: Database & Opportunity Management

## 1. Objective
Define the data models for opportunities, structured eligibility rules, audited sources, and admin audit logs. Seed the database with 20+ verified real-world Pakistani opportunities (HEC, KPITB, PEEF, NAVTTC, Systems Ltd), and implement opportunity catalog and admin CRUD endpoints.

---

## 2. Prerequisites
- Phase 01 completed (FastAPI base, Alembic, User/Auth models working).
- PostgreSQL container running.

---

## 3. Repository Areas to Inspect
- `backend/app/models/` — Existing SQLAlchemy models.
- `data/seed/opportunities.json` — Verified seed dataset.
- `docs/06-DATABASE-DESIGN.md` & `docs/16-DATA-VERIFICATION-POLICY.md` — Schema & verification rules.

---

## 4. Exact Tasks

### Task 2.1: Data Models Definition
- Implement `Opportunity` model in `backend/app/models/opportunity.py`.
- Implement `EligibilityRule` model in `backend/app/models/eligibility_rule.py`.
- Implement `Source` and `AdminAuditLog` models in `backend/app/models/audit.py`.
- Update `backend/app/models/__init__.py`.

### Task 2.2: Database Migration
- Generate migration: `alembic revision --autogenerate -m "create_opportunities_rules_and_sources"`.
- Apply migration: `alembic upgrade head`.

### Task 2.3: Pydantic Validation Schemas
- Implement `backend/app/schemas/opportunity.py`:
  - `OpportunityCreate`, `OpportunityUpdate`, `OpportunityResponse`, `OpportunityListResponse`.
  - `EligibilityRuleCreate`, `EligibilityRuleResponse`.

### Task 2.4: Opportunity Service & Admin Verification
- Implement `OpportunityService` in `backend/app/services/opportunities/service.py`:
  - `list_opportunities(category, status, page, limit)`
  - `get_opportunity_by_id(opportunity_id)`
  - `create_opportunity_admin(data, admin_id)`
  - `update_opportunity_admin(opportunity_id, data, admin_id)`

### Task 2.5: Seeding Script Implementation
- Implement `scripts/seed_opportunities.py`:
  - Reads `data/seed/opportunities.json`.
  - Validates all entries using Pydantic schemas.
  - Inserts opportunities and associated eligibility rules idempotently.

### Task 2.6: API Endpoints
- Implement public routes in `backend/app/api/v1/opportunities.py`:
  - `GET /api/v1/opportunities`
  - `GET /api/v1/opportunities/{id}`
- Implement admin routes in `backend/app/api/v1/admin.py`:
  - `POST /api/v1/admin/opportunities`
  - `PATCH /api/v1/admin/opportunities/{id}`

---

## 5. Expected Files and Changes

```
backend/
├── migrations/versions/
│   └── 002_create_opportunities_rules_and_sources.py
└── app/
    ├── models/
    │   ├── opportunity.py
    │   ├── eligibility_rule.py
    │   └── audit.py
    ├── schemas/
    │   └── opportunity.py
    ├── api/v1/
    │   ├── opportunities.py
    │   └── admin.py
    ├── services/opportunities/
    │   └── service.py
    └── tests/
        └── test_opportunities.py
scripts/
└── seed_opportunities.py
data/seed/
└── opportunities.json
```

---

## 6. Database Changes
- Creates table `opportunities` with GIN full-text index on title/provider/description.
- Creates table `eligibility_rules` referencing `opportunities(id)`.
- Creates table `sources` referencing `opportunities(id)`.
- Creates table `admin_audit_logs`.

---

## 7. API Changes
- `GET /api/v1/opportunities` (Public listing with pagination & category filter).
- `GET /api/v1/opportunities/{id}` (Public detail view).
- `POST /api/v1/admin/opportunities` (Admin-only creation).
- `PATCH /api/v1/admin/opportunities/{id}` (Admin-only modification).

---

## 8. Frontend Changes
- Not applicable in Phase 02 (Backend data phase).

---

## 9. Security Requirements
- All admin routes require `role: admin` in JWT token claims. Non-admins receive `403 Forbidden`.
- Public listing only returns records where `verification_status = 'verified'` and `is_active = true`.

---

## 10. Unit and Integration Tests
- `backend/app/tests/test_opportunities.py`:
  - `test_list_opportunities_pagination`
  - `test_filter_by_category`
  - `test_get_opportunity_by_id`
  - `test_admin_create_opportunity_forbidden_for_regular_user`
  - `test_admin_create_and_update_success`

---

## 11. Manual Verification Steps
1. Run `python scripts/seed_opportunities.py`.
2. Inspect database via psql or PgAdmin; confirm $\ge 20$ records present.
3. Call `GET /api/v1/opportunities?category=scholarship` via Swagger; verify KPITB and HEC scholarships return.
4. Attempt to call `POST /api/v1/admin/opportunities` without token; verify `401 Unauthorized`.

---

## 12. Acceptance Criteria
- [ ] Database contains at least 20 verified opportunities.
- [ ] Every seeded opportunity has a provider, valid source URL, future deadline, and associated eligibility rules.
- [ ] Filtering by category (`scholarship`, `internship`, `vocational`) returns only matching records.
- [ ] Admin endpoints enforce strict role authorization.

---

## 13. Definition of Done
- Seeding script runs cleanly and idempotently.
- 100% of tests in `test_opportunities.py` pass.
- Verification status transitions are audited in `admin_audit_logs`.

---

## 14. Dependencies for the Next Phase
- Phase 03 (Deterministic Eligibility Engine) depends directly on the `eligibility_rules` populated in Phase 02.
