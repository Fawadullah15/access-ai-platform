# Module Specification: Saved Opportunities

## 1. Purpose & Responsibilities
The **Saved Opportunities** module allows authenticated users to bookmark opportunities of interest, attach personal notes, and review them in their personal dashboard without losing track of deadlines.

---

## 2. How the Module Works
Users can toggle bookmark status directly from any `OpportunityCard` or detail page. The backend maintains a unique relationship between `user_id` and `opportunity_id`.

---

## 3. Inputs & Outputs
- **Save Input (`SaveOpportunityRequest`):** `opportunity_id: UUID`, optional `notes: str`.
- **Save Output (`SavedOpportunityResponse`):**
  - `id: UUID`, `user_id: UUID`, `opportunity_id: UUID`, `saved_at: datetime`, `opportunity: OpportunityResponse`.

---

## 4. Internal Logic & Business Rules
1. **Uniqueness:** A user can only bookmark a given opportunity once (`uq_saved_user_opp` unique constraint). Re-saving updates the notes.
2. **Cascade Cleanup:** If an opportunity is deleted, associated saved records are automatically removed via `ON DELETE CASCADE`.

---

## 5. Database Tables & Relationships
- **Table:** `saved_opportunities` (Foreign keys to `users(id)` and `opportunities(id)`).

---

## 6. API Endpoints
- `POST /api/v1/opportunities/{id}/save` — Bookmarks opportunity for current user.
- `DELETE /api/v1/opportunities/{id}/save` — Removes opportunity bookmark.
- `GET /api/v1/users/me/saved` — Lists all bookmarked opportunities for current user.

---

## 7. Error Handling & Security Requirements
- Opportunity does not exist ➔ `404 Not Found`.
- Unauthenticated access ➔ `401 Unauthorized`.
- Users can only view and manage their own bookmarks (enforced via JWT user context).

---

## 8. Testing Requirements & Acceptance Criteria
- Unit tests in `backend/app/tests/test_saved_opportunities.py`:
  - Verify saving, un-saving, and listing saved items.
  - Verify duplicate save idempotency.
- **Acceptance Criteria:** Toggling bookmark status updates user dashboard immediately ($< 30$ms).
