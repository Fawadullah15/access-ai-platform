# Module Specification: Admin Dashboard & Audit Trail

## 1. Purpose & Responsibilities
The **Admin Dashboard & Audit Trail** module provides administrative governance over opportunity ingestion, source verification, deadline updates, and tamper-proof audit logging. It ensures that no unverified or fraudulent opportunity enters the public discovery stream.

---

## 2. How the Module Works
Authorized administrators review opportunities submitted by curators or automated crawlers. Before approving a record, the administrator audits the official source URL, application link, and eligibility parameters. Every administrative action generates an immutable audit log entry.

---

## 3. Inputs & Outputs

### 3.1 Verification Action Input (`OpportunityVerifyRequest`)
- `verification_status`: `verified` | `rejected`.
- `notes`: Justification for verification or rejection.
- `official_source_url`: Confirmed source URL.

---

## 4. Internal Logic & Business Rules
1. **Strict RBAC Enforcement:** Only users possessing `role = 'admin'` in their verified JWT claims can access admin endpoints.
2. **Immutable Audit Logging:** Every create, edit, status transition, or deletion automatically writes a record to `admin_audit_logs` containing:
   - `admin_id`: UUID of administrator.
   - `action`: Standardized action string.
   - `target_entity`: Entity type (e.g. `opportunities`).
   - `target_id`: UUID of modified entity.
   - `payload`: JSON delta of modified attributes.
   - `created_at`: UTC timestamp.

---

## 5. Database Tables & Relationships
- **Tables:** `admin_audit_logs`, `opportunities`, `sources`.

---

## 6. API Endpoints
- `POST /api/v1/admin/opportunities` — Ingests a new opportunity record with rules.
- `PATCH /api/v1/admin/opportunities/{id}` — Updates verification status or parameters.
- `GET /api/v1/admin/audit-logs` — Fetches paginated administrative audit logs.

---

## 7. Error Handling & Security Requirements
- Request without `admin` role claim ➔ `403 Forbidden`.
- Unauthenticated request ➔ `401 Unauthorized`.
- Modifying a non-existent opportunity ➔ `404 Not Found`.

---

## 8. Testing Requirements & Acceptance Criteria
- Unit tests in `backend/app/tests/test_admin.py`:
  - Enforce `403 Forbidden` on standard user tokens.
  - Verify audit log generation upon updating opportunity status.
- **Acceptance Criteria:** 100% of administrative mutations are recorded in audit logs; non-admins are strictly blocked.
