# 16 — Data Verification Policy & Quality Standard

## 1. The Imperative of Data Verification

In the educational and public aid sector of Pakistan, fraudulent schemes, outdated blog reposts, and fabricated deadlines cause severe real-world harm. Students spend money traveling to regional offices or miss application cutoffs due to inaccurate social media posts.

AccessAI maintains an **uncompromising zero-tolerance policy** toward unverified data:
> **Core Policy:** No opportunity shall be presented to users or indexed by AI tools without manual or cryptographic verification of its official provider, authentic source, and active application deadline.

---

## 2. Mandatory Verification Fields

Every opportunity record in the system must possess the following verified attributes:

| Field | Requirement | Validation Rule |
|---|---|---|
| `provider` | Official Organization Name | Must match an accredited institution (HEC, KPITB, NAVTTC, recognized university). |
| `title` | Official Scheme Title | Exact title from official advertisement or gazette. |
| `category` | Standardized Enum | `scholarship`, `job`, `internship`, `vocational`, `grant`, `aid`. |
| `source_url` | Audited Source URL | Must point directly to an official `.gov.pk`, `.edu.pk`, or verified corporate domain. |
| `application_url` | Official Application Portal | The direct, authenticated portal where dossiers are submitted. |
| `deadline` | Strict Closing Date | Standard ISO 8601 date (`YYYY-MM-DD`). Expired dates are automatically blocked. |
| `funding_type` | Funding Classification | `fully_funded`, `partially_funded`, `paid`, `unpaid`, `stipend`. |
| `verification_status` | Lifecycle State | `verified` required for active public listing. |
| `last_verified_at` | Audit Timestamp | Explicit UTC timestamp of last human or automated verification check. |

---

## 3. The Opportunity Lifecycle State Machine

```mermaid
stateDiagram-v2
    [*] --> Draft : Curated from official circular
    Draft --> PendingVerification : Submitted by curator/moderator
    
    PendingVerification --> Verified : Admin verifies official URL & deadline
    PendingVerification --> Rejected : Fraudulent, unverified, or broken source
    
    Verified --> Expired : CURRENT_DATE > deadline
    Verified --> PendingVerification : Significant requirements change reported
    
    Expired --> [*]
    Rejected --> [*]
```

### State Definitions:
1. **`draft`:** Initial record created by a data curator. Hidden from public discovery and AI retrieval.
2. **`pending_verification`:** Record undergoing administrative review and source link validation.
3. **`verified`:** Successfully audited. Fully indexed in PostgreSQL full-text search, `pgvector`, and assistant tool calls.
4. **`expired`:** System automatically transitions opportunities past their closing date into `expired`. Expired records are excluded from discovery.
5. **`rejected`:** Identified as fraudulent, dead, or duplicate. Permanently archived.

---

## 4. Tamper-Proof Audit Logging

Every state transition and field edit is recorded in `admin_audit_logs`:
- Administrator User ID.
- Action type (`CREATE_OPPORTUNITY`, `VERIFY_OPPORTUNITY`, `UPDATE_DEADLINE`, `REJECT_OPPORTUNITY`).
- JSON delta of changed attributes.
- UTC Timestamp.
