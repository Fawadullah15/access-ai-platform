# 07 — API Documentation & Interface Contracts

## 1. Global API Conventions

- **Base URL Prefix:** `/api/v1`
- **Data Exchange Format:** JSON (`application/json`)
- **Character Encoding:** Strict UTF-8 (guaranteeing uncorrupted Pashto and Urdu Nastaliq/Naskh characters)
- **Authentication Scheme:** HTTP Bearer Token (`Authorization: Bearer <jwt_access_token>`)
- **Standard Error Format (RFC 7807):**
```json
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "CGPA must be between 0.00 and 4.00",
    "details": [
      {
        "field": "cgpa",
        "issue": "value_out_of_range"
      }
    ],
    "timestamp": "2026-11-20T10:45:00Z"
  }
}
```

---

## 2. Authentication Endpoints

### 2.1 Register User
- **Method & Path:** `POST /api/v1/auth/register`
- **Request Body:**
```json
{
  "email": "user@example.pk",
  "password": "StrongPassword123!",
  "full_name": "Hamza Khan",
  "preferred_language": "ps"
}
```
- **Response (201 Created):**
```json
{
  "user": {
    "id": "e2b67f18-6c84-482a-9cb8-b0d742614b8a",
    "email": "user@example.pk",
    "role": "user"
  },
  "tokens": {
    "access_token": "eyJhbGciOi...",
    "token_type": "bearer",
    "expires_in": 3600
  }
}
```

### 2.2 Login User
- **Method & Path:** `POST /api/v1/auth/login`
- **Request Body:**
```json
{
  "email": "user@example.pk",
  "password": "StrongPassword123!"
}
```
- **Response (200 OK):** Same token structure as Registration.

---

## 3. User & Profile Endpoints

### 3.1 Get Current User & Profile
- **Method & Path:** `GET /api/v1/users/me/profile`
- **Headers:** `Authorization: Bearer <token>`
- **Response (200 OK):**
```json
{
  "id": "90e0b784-0a6a-4d2b-b6fb-cfa5dcf3fca1",
  "user_id": "e2b67f18-6c84-482a-9cb8-b0d742614b8a",
  "full_name": "Hamza Khan",
  "age": 21,
  "country": "Pakistan",
  "province": "Khyber Pakhtunkhwa",
  "city": "Peshawar",
  "education_level": "Undergraduate",
  "field_of_study": "Computer Science",
  "cgpa": 3.45,
  "skills": ["Python", "FastAPI"],
  "interests": ["Scholarships", "Internships"],
  "preferred_language": "ps",
  "monthly_household_income": 45000
}
```

### 3.2 Update User Profile
- **Method & Path:** `PUT /api/v1/users/me/profile`
- **Headers:** `Authorization: Bearer <token>`
- **Request Body:** Partial or complete profile attributes to update.

---

## 4. Opportunity Catalog & Search Endpoints

### 4.1 Search Opportunities (Hybrid Search)
- **Method & Path:** `POST /api/v1/opportunities/search`
- **Request Body:**
```json
{
  "query": "Undergraduate Computer Science scholarship in KP",
  "category": "scholarship",
  "province": "Khyber Pakhtunkhwa",
  "education_level": "Undergraduate",
  "language": "ps",
  "page": 1,
  "limit": 10
}
```
- **Response (200 OK):**
```json
{
  "total": 1,
  "page": 1,
  "limit": 10,
  "results": [
    {
      "id": "7f87c956-6218-4b72-913a-a9da13db0f61",
      "title": "KP IT Board Undergraduate IT Scholarship",
      "category": "scholarship",
      "provider": "Khyber Pakhtunkhwa Information Technology Board (KPITB)",
      "description": "Full tuition and stipend for CS and IT students in KP public universities.",
      "funding_type": "fully_funded",
      "funding_amount": "100% Tuition Fee + PKR 15,000 monthly stipend",
      "deadline": "2026-12-15",
      "application_url": "https://kpitb.gov.pk/scholarships",
      "source_url": "https://kpitb.gov.pk",
      "verification_status": "verified",
      "last_verified_at": "2026-11-15T00:00:00Z",
      "relevance_score": 0.92
    }
  ]
}
```

### 4.2 Get Opportunity Detail
- **Method & Path:** `GET /api/v1/opportunities/{id}`
- **Response (200 OK):** Returns full opportunity record including associated rules, sources, and deadline countdown.

---

## 5. Deterministic Eligibility Endpoints

### 5.1 Check Single Eligibility
- **Method & Path:** `POST /api/v1/eligibility/check`
- **Headers:** `Authorization: Bearer <token>`
- **Request Body:**
```json
{
  "opportunity_id": "7f87c956-6218-4b72-913a-a9da13db0f61"
}
```
- **Response (200 OK):**
```json
{
  "opportunity_id": "7f87c956-6218-4b72-913a-a9da13db0f61",
  "status": "eligible",
  "reasons": [
    "Education level matches requirement (Undergraduate)",
    "Province matches requirement (Khyber Pakhtunkhwa)",
    "CGPA (3.45) meets minimum requirement (3.00)"
  ],
  "missing_information": [],
  "passed_rules": 3,
  "total_rules": 3
}
```

---

## 6. AI Assistant Endpoints

### 6.1 Conversational Chat (Gemini-Powered)
- **Method & Path:** `POST /api/v1/assistant/chat`
- **Headers:** `Authorization: Bearer <token>`
- **Request Body:**
```json
{
  "conversation_id": "3c983a54-7067-4eb2-a9bc-b12e3e9d8e57",
  "message": "زما لپاره د کمپیوټر ساینس بورسونه وښایه",
  "language": "ps"
}
```
- **Response (200 OK):**
```json
{
  "conversation_id": "3c983a54-7067-4eb2-a9bc-b12e3e9d8e57",
  "message": "سلام حمزه! ستاسو د پروفایل پر بنسټ ما ستاسو لپاره د خیبر پښتونخوا IT بورډ بورس موندلی دی چې تاسو ورته پوره وړ یاست.",
  "language": "ps",
  "opportunities": [
    {
      "id": "7f87c956-6218-4b72-913a-a9da13db0f61",
      "title": "KP IT Board Undergraduate IT Scholarship",
      "eligibility_status": "eligible",
      "deadline": "2026-12-15",
      "source_url": "https://kpitb.gov.pk"
    }
  ],
  "actions_taken": [
    "search_opportunities(category='scholarship', province='Khyber Pakhtunkhwa')",
    "check_eligibility(opportunity_id='7f87c956-6218-4b72-913a-a9da13db0f61')"
  ]
}
```

---

## 7. Voice Interface Endpoints

### 7.1 Transcribe Audio
- **Method & Path:** `POST /api/v1/assistant/voice/transcribe`
- **Content-Type:** `multipart/form-data`
- **Form Data:**
  - `file`: binary audio data (`audio/webm` or `audio/wav`)
  - `language_hint`: `ps` | `ur` | `en`
- **Response (200 OK):**
```json
{
  "text": "زما لپاره د کمپیوټر ساینس سکالرشپونه وښایه",
  "detected_language": "ps",
  "confidence": 0.95
}
```

### 7.2 Synthesize Speech
- **Method & Path:** `POST /api/v1/assistant/voice/synthesize`
- **Request Body:**
```json
{
  "text": "ستاسو لپاره بورس وموندل شو.",
  "language": "ps"
}
```
- **Response (200 OK):** Audio binary stream (`Content-Type: audio/mpeg`).

---

## 8. Saved Opportunities & Applications

### 8.1 Bookmark Opportunity
- **Method & Path:** `POST /api/v1/opportunities/{id}/save`
- **Headers:** `Authorization: Bearer <token>`
- **Response (200 OK):** `{"saved": true, "opportunity_id": "..."}`

### 8.2 List Tracked Applications
- **Method & Path:** `GET /api/v1/applications`
- **Headers:** `Authorization: Bearer <token>`
- **Response (200 OK):** Array of applications with status (`draft`, `preparing`, `submitted`).

### 8.3 Update Application Status
- **Method & Path:** `PATCH /api/v1/applications/{id}/status`
- **Request Body:** `{"status": "submitted", "notes": "Submitted dossier on official portal"}`

---

## 9. Admin Endpoints

- `POST /api/v1/admin/opportunities` — Create verified opportunity record.
- `PATCH /api/v1/admin/opportunities/{id}` — Update opportunity attributes/verification.
- `GET /api/v1/admin/audit-logs` — Fetch audit trail entries.
*(All admin routes require `role: admin` claim in JWT).*
