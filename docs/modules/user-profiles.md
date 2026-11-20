# Module Specification: User Profiles & Onboarding

## 1. Purpose & Responsibilities
The **User Profiles & Onboarding** module manages the collection, validation, and storage of user demographic, geographic, and academic attributes. It serves as the primary parameter source for the **Deterministic Eligibility Engine** while strictly enforcing the platform's **Ethical Data Minimization** policy.

---

## 2. How the Module Works

```mermaid
flowchart LR
    User["New Registered User"] --> Onboarding["3-Step Onboarding Wizard"]
    Onboarding --> Step1["Step 1: Province & City"]
    Onboarding --> Step2["Step 2: Education Level & Field of Study"]
    Onboarding --> Step3["Step 3: Preferred Language (Pashto/Urdu/English)"]
    Step1 & Step2 & Step3 --> Save["PUT /api/v1/users/me/profile"]
    Save --> DB[("PostgreSQL: profiles table")]
```

---

## 3. Inputs & Outputs

### 3.1 Profile Update Input (`ProfileUpdate`)
- `full_name`: Optional string.
- `age`: Optional integer ($10 \le \text{age} \le 100$).
- `country`: String (default: "Pakistan").
- `province`: Enum (`Khyber Pakhtunkhwa`, `Punjab`, `Sindh`, `Balochistan`, `Islamabad Capital Territory`, `Gilgit-Baltistan`, `Azad Jammu and Kashmir`, `Other`).
- `city`: Optional string.
- `education_level`: Enum (`Matric`, `Intermediate`, `Undergraduate`, `Graduate`, `Postgraduate`, `Vocational`, `None`).
- `field_of_study`: Optional string (e.g. "Computer Science").
- `cgpa`: Optional float ($0.00 \le \text{cgpa} \le 4.00$).
- `skills`: Optional array of strings.
- `interests`: Optional array of strings.
- `preferred_language`: Enum (`en`, `ur`, `ps`).
- `monthly_household_income`: Optional integer (PKR).

### 3.2 Profile Output (`ProfileResponse`)
Returns all fields above alongside `id: UUID`, `user_id: UUID`, `created_at`, and `updated_at`.

---

## 4. Internal Logic & Business Rules
1. **Data Minimization:** No National Identity Card (CNIC), passport number, or bank details are collected or stored.
2. **Nullable Fields for Incremental Discovery:** All academic fields (such as CGPA and Income) are optional during registration. If an opportunity requires them, the eligibility engine marks the status as `potentially_eligible` and prompts the user to supply the missing attribute.
3. **Provincial Constraints:** Validates against the 7 recognized administrative regions of Pakistan.

---

## 5. Database Tables & Relationships
- **Table:** `profiles` (1:1 with `users` via `user_id` foreign key with `ON DELETE CASCADE`).

---

## 6. API Endpoints
- `GET /api/v1/users/me/profile` — Retrieves the authenticated user's profile.
- `PUT /api/v1/users/me/profile` — Partially or fully updates profile attributes.

---

## 7. Error Handling
- Invalid CGPA ($< 0.0$ or $> 4.0$) ➔ `422 Unprocessable Entity`.
- Invalid Province enum ➔ `422 Unprocessable Entity`.
- Access without Bearer token ➔ `401 Unauthorized`.

---

## 8. Security Requirements
- Profile data is private to the authenticated user.
- IDOR protection: users can only fetch or modify their own profile based on the JWT `sub` claim.

---

## 9. Testing Requirements & Acceptance Criteria
- Unit tests in `backend/app/tests/test_profiles.py`:
  - Validate CGPA boundaries (0.00 to 4.00).
  - Verify update persistence.
  - Verify isolation between different user accounts.
- **Acceptance Criteria:** Profile data is validated, stored accurately, and retrieved within 10ms.

---

## 10. Dependencies on Other Modules
- Feeds user attributes to `eligibility-checking.md` and `ai-assistant.md`.
