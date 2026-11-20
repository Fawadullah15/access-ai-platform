# Module Specification: Application Tracking

## 1. Purpose & Responsibilities
The **Application Tracking** module allows users to track their actual application preparation lifecycle for verified opportunities. 

> **Product Invariant:** AccessAI does **not** claim to submit applications directly on behalf of a user unless an authorized integration exists. Instead, the platform tracks preparation milestones, provides document checklists, and directs the user to the official government or university application portal.

---

## 2. How the Module Works

```mermaid
stateDiagram-v2
    [*] --> Draft : User starts preparing application
    Draft --> Preparing : Gathering required documents
    Preparing --> Submitted : User submits dossier on official portal
    
    Submitted --> Accepted : User receives grant / award
    Submitted --> Rejected : Application not selected
    
    Accepted --> Archived
    Rejected --> Archived
    Archived --> [*]
```

---

## 3. Inputs & Outputs

### 3.1 Create Application Tracker (`ApplicationCreate`)
- `opportunity_id`: UUID.
- `status`: `draft` | `preparing` | `submitted` (default: `draft`).
- `notes`: Optional string.

### 3.2 Update Status (`ApplicationUpdateStatus`)
- `status`: `draft` | `preparing` | `submitted` | `accepted` | `rejected` | `archived`.
- `applied_at`: Optional date.
- `notes`: Optional updated notes.

---

## 4. Internal Logic & Business Rules
1. **One Tracker per Opportunity:** A user can only maintain one active application record per opportunity (`uq_app_user_opp` unique constraint).
2. **Official Redirection:** The application detail view prominently displays the audited `application_url` with an outbound warning indicator.

---

## 5. Database Tables & Relationships
- **Table:** `applications` (Foreign keys to `users(id)` and `opportunities(id)`).

---

## 6. API Endpoints
- `GET /api/v1/applications` — Lists all tracked applications for authenticated user.
- `POST /api/v1/applications` — Starts tracking an application.
- `PATCH /api/v1/applications/{id}/status` — Updates status and notes.

---

## 7. Error Handling & Security Requirements
- Requires active JWT authentication.
- Users can only view and update their own applications.
- Attempting to track an invalid opportunity ID ➔ `404 Not Found`.

---

## 8. Testing Requirements & Acceptance Criteria
- Unit tests in `backend/app/tests/test_applications.py`:
  - Lifecycle state transitions.
  - Verification that users cannot access other users' application dossiers.
- **Acceptance Criteria:** Users can transition applications from `draft` to `submitted` with accurate timestamps and personal notes.
