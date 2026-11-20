# Module Specification: Opportunity Management

## 1. Purpose & Responsibilities
The **Opportunity Management** module manages the core catalog of verified educational, employment, and public assistance opportunities. It governs structured data ingestion, mandatory verification audits, source link attribution, deadline monitoring, and administrative updates.

---

## 2. How the Module Works

```mermaid
stateDiagram-v2
    [*] --> IngestDraft : Curator inputs opportunity
    IngestDraft --> PendingVerification : Submitted with source proof
    
    PendingVerification --> Verified : Admin audits official URL & criteria
    PendingVerification --> Rejected : Invalid source or duplicate
    
    Verified --> Expired : CURRENT_DATE > deadline
    Verified --> PublicDiscovery : Visible to users & AI
    
    Expired --> [*]
    Rejected --> [*]
```

---

## 3. Inputs & Outputs

### 3.1 Create Opportunity Input (`OpportunityCreate`)
- `title`: String (e.g. "KP IT Board Undergraduate IT Scholarship").
- `category`: `scholarship` | `job` | `internship` | `vocational` | `grant` | `aid`.
- `provider`: Official entity name (e.g. "Khyber Pakhtunkhwa Information Technology Board").
- `description`: Detailed text description of benefits and scope.
- `funding_type`: `fully_funded` | `partially_funded` | `paid` | `unpaid` | `stipend`.
- `funding_amount`: Optional string (e.g. "100% Tuition Fee + PKR 15,000 monthly stipend").
- `deadline`: Strict ISO date (`YYYY-MM-DD`).
- `application_url`: Valid official URL for submitting application.
- `source_url`: Valid official URL for verification proof.
- `rules`: Array of `EligibilityRuleCreate` objects.

### 3.2 Opportunity Output (`OpportunityResponse`)
Returns all fields above plus `id: UUID`, `verification_status`, `last_verified_at`, `created_at`, `updated_at`.

---

## 4. Internal Logic & Business Rules
1. **Mandatory Audited URLs:** An opportunity cannot be created or set to `verified` without a valid `source_url` pointing to an accredited domain (`.gov.pk`, `.edu.pk`, or verified corporate site).
2. **Automatic Expiration:** When an opportunity's deadline passes, the system flags it as `expired`, immediately hiding it from public search and AI recommendation.
3. **Public Isolation:** Public endpoints (`/opportunities`) only return records where `verification_status = 'verified'` and `is_active = true`.

---

## 5. Database Tables & Relationships
- **Tables:** `opportunities`, `eligibility_rules`, `sources`, and `admin_audit_logs`.
- **Relationships:**
  - `opportunities` 1:N `eligibility_rules` (cascade on delete).
  - `opportunities` 1:N `sources` (cascade on delete).
  - `opportunities` 1:1 `opportunity_embeddings`.

---

## 6. API Endpoints
- `GET /api/v1/opportunities` — Lists verified opportunities with pagination and category filters.
- `GET /api/v1/opportunities/{id}` — Returns full opportunity detail, rules, and source links.
- `POST /api/v1/admin/opportunities` — Admin-only endpoint to create verified opportunities.
- `PATCH /api/v1/admin/opportunities/{id}` — Admin-only endpoint to update attributes or verification state.

---

## 7. Error Handling
- Invalid URL format ➔ `422 Unprocessable Entity`.
- Past deadline on creation ➔ `400 Bad Request` ("Cannot create an opportunity with an expired deadline").
- Opportunity not found ➔ `404 Not Found`.
- Non-admin attempting modification ➔ `403 Forbidden`.

---

## 8. Security Requirements
- Admin routes require verified `admin` role claim in Bearer token.
- All modifications generate an immutable entry in `admin_audit_logs`.

---

## 9. Testing Requirements & Acceptance Criteria
- Unit tests in `backend/app/tests/test_opportunities.py`:
  - Verify pagination and category filtering.
  - Verify non-admin users cannot call admin routes.
  - Verify unverified or expired records are excluded from public search.
- **Acceptance Criteria:** Database seeds 20+ verified opportunities; public queries return active records in $< 50$ms.

---

## 10. Dependencies on Other Modules
- Provides opportunity records to `opportunity-search.md`, `eligibility-checking.md`, and `ai-assistant.md`.
