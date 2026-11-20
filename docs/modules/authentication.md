# Module Specification: Authentication & Access Control

## 1. Purpose & Responsibilities
The **Authentication & Access Control** module manages user registration, credential validation, cryptographic session generation (JWT), password hashing, and Role-Based Access Control (RBAC). It guarantees secure, authenticated access to personal profiles, saved opportunities, and administrative management functions.

---

## 2. How the Module Works

```mermaid
sequenceDiagram
    autonumber
    actor Client as Client App (React)
    participant API as Auth Controller (/auth/login)
    participant Svc as AuthService
    participant DB as PostgreSQL (users table)

    Client->>API: POST /api/v1/auth/login {email, password}
    API->>Svc: authenticate_user(email, password)
    Svc->>DB: Query user by email
    DB-->>Svc: User record (with bcrypt hash)
    Svc->>Svc: verify_password(password, user.password_hash)
    alt Password Invalid or User Not Found
        Svc-->>API: Raise InvalidCredentialsException
        API-->>Client: HTTP 401 Unauthorized
    else Password Valid
        Svc->>Svc: create_access_token(user_id, role)
        Svc-->>API: TokenResponse {access_token, token_type, expires_in}
        API-->>Client: HTTP 200 OK + JWT
    end
```

---

## 3. Inputs & Outputs

### 3.1 Register Input & Output
- **Input (`UserRegisterRequest`):**
  - `email`: Valid email string (normalized to lowercase).
  - `password`: String (minimum 8 characters).
  - `full_name`: String.
  - `preferred_language`: `en` | `ur` | `ps` (default: `en`).
- **Output (`UserResponse` + `TokenResponse`):**
  - `user`: `{id: UUID, email: str, role: str, is_active: bool}`
  - `tokens`: `{access_token: str, token_type: "bearer", expires_in: int}`

---

## 4. Internal Logic & Business Rules
1. **Password Hashing:** Passwords must be hashed using `bcrypt` with salt rounds $\ge 12$. Plain text passwords are never stored or logged.
2. **Duplicate Prevention:** Registration with an existing email returns HTTP 400 Bad Request.
3. **Role Enforcement:** Default registered role is `user`. Roles `moderator` and `admin` can only be granted via direct database administration or audited admin action.
4. **Token Expiration:** JWT access tokens expire after 60 minutes (`ACCESS_TOKEN_EXPIRE_MINUTES`).

---

## 5. Database Tables & Relationships
- **Table:** `users` (defined in [docs/06-DATABASE-DESIGN.md](file:///e:/Projects/Access%20AI/docs/06-DATABASE-DESIGN.md)).
  - Primary Key: `id UUID`
  - Unique: `email VARCHAR(255)`
  - Relationship: 1:1 with `profiles`, 1:N with `saved_opportunities`, `applications`, and `conversations`.

---

## 6. API Endpoints
- `POST /api/v1/auth/register` — Creates user and creates default profile record.
- `POST /api/v1/auth/login` — Verifies credentials, returns Bearer token.
- `GET /api/v1/users/me` — Returns current authenticated user claims.

---

## 7. Error Handling
- Invalid email format ➔ `422 Unprocessable Entity` (Pydantic validation).
- Duplicate email ➔ `400 Bad Request` (`{"error": {"code": "EMAIL_ALREADY_EXISTS"}}`).
- Incorrect password ➔ `401 Unauthorized` (`{"error": {"code": "INVALID_CREDENTIALS"}}`).
- Expired or tampered token ➔ `401 Unauthorized` (`{"error": {"code": "TOKEN_EXPIRED"}}`).

---

## 8. Security Requirements
- Rate limiting: max 5 login requests per minute per IP.
- Bearer token authentication verified on all protected routes via `get_current_user` FastAPI dependency.
- Secret key loaded exclusively from `SECRET_KEY` environment variable.

---

## 9. Testing Requirements & Acceptance Criteria
- Unit tests in `backend/app/tests/test_auth.py`:
  - Enforce password length $\ge 8$.
  - Verify bcrypt hash resistance.
  - Verify JWT decoding and claims extraction.
  - Verify role-based access restrictions.
- **Acceptance Criteria:** 100% of authentication tests pass; unauthenticated requests receive 401; admin routes block non-admin users with 403.

---

## 10. Dependencies on Other Modules
- User Profiles module relies on `user.id` to attach demographic data.
- All subsequent modules rely on this module for user identity context.
