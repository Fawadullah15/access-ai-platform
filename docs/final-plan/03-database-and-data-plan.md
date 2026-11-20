# Final Plan 03: Database & Data Architecture Plan

## 1. Unified Relational & Vector Storage Overview

AccessAI utilizes **PostgreSQL 16** with the **`pgvector`** extension. Relational records, JSONB declarative rules, audit logs, and 1536-dimensional semantic embeddings are unified in a single database instance, providing ACID guarantees and eliminating the need for a separate vector database.

```mermaid
erDiagram
    users ||--|| profiles : "has 1:1"
    users ||--o{ saved_opportunities : "bookmarks 1:N"
    users ||--o{ applications : "tracks 1:N"
    users ||--o{ conversations : "participates in 1:N"
    users ||--o{ admin_audit_logs : "records 1:N"

    opportunities ||--o{ eligibility_rules : "governed by 1:N"
    opportunities ||--o{ sources : "verified by 1:N"
    opportunities ||--|| opportunity_embeddings : "indexed by 1:1"
    opportunities ||--o{ saved_opportunities : "referenced by 1:N"
    opportunities ||--o{ applications : "applied to 1:N"

    conversations ||--o{ messages : "contains 1:N"
```

---

## 2. Table Specifications (DDL)

### 2.1 Database Extensions
```sql
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "vector";
CREATE EXTENSION IF NOT EXISTS "pg_trgm";
```

### 2.2 Table: `users`
Stores credentials, roles, and account status.
```sql
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    role VARCHAR(50) DEFAULT 'user' CHECK (role IN ('user', 'moderator', 'admin')),
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_users_email ON users(email);
```

### 2.3 Table: `profiles`
Minimal user demographic and academic parameters. **Zero sensitive identity numbers (CNIC/passport) are collected.**
```sql
CREATE TABLE profiles (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID UNIQUE NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    full_name VARCHAR(255) NOT NULL,
    age INT CHECK (age >= 10 AND age <= 100),
    country VARCHAR(100) DEFAULT 'Pakistan',
    province VARCHAR(100) CHECK (province IN (
        'Khyber Pakhtunkhwa', 'Punjab', 'Sindh', 'Balochistan', 
        'Islamabad Capital Territory', 'Gilgit-Baltistan', 
        'Azad Jammu and Kashmir', 'Other'
    )),
    city VARCHAR(100),
    education_level VARCHAR(100) CHECK (education_level IN (
        'Matric', 'Intermediate', 'Undergraduate', 'Graduate', 'Postgraduate', 'Vocational', 'None'
    )),
    field_of_study VARCHAR(255),
    cgpa NUMERIC(3, 2) CHECK (cgpa >= 0.00 AND cgpa <= 4.00),
    skills TEXT[] DEFAULT '{}',
    interests TEXT[] DEFAULT '{}',
    preferred_language VARCHAR(20) DEFAULT 'en' CHECK (preferred_language IN ('en', 'ur', 'ps')),
    monthly_household_income INT, -- Optional: used only for need-based schemes
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_profiles_user_id ON profiles(user_id);
CREATE INDEX idx_profiles_province ON profiles(province);
CREATE INDEX idx_profiles_education ON profiles(education_level);
```

### 2.4 Table: `opportunities`
Core catalog of verified opportunities.
```sql
CREATE TABLE opportunities (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    title VARCHAR(255) NOT NULL,
    category VARCHAR(50) NOT NULL CHECK (category IN (
        'scholarship', 'job', 'internship', 'vocational', 'grant', 'aid'
    )),
    provider VARCHAR(255) NOT NULL,
    description TEXT NOT NULL,
    funding_type VARCHAR(50) CHECK (funding_type IN (
        'fully_funded', 'partially_funded', 'paid', 'unpaid', 'stipend'
    )),
    funding_amount VARCHAR(255),
    deadline DATE NOT NULL,
    application_url VARCHAR(1024) NOT NULL,
    source_url VARCHAR(1024) NOT NULL,
    verification_status VARCHAR(50) DEFAULT 'verified' CHECK (verification_status IN (
        'verified', 'pending', 'expired', 'rejected'
    )),
    last_verified_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    rules_version INT DEFAULT 1, -- Incremented on any rule change to invalidate eligibility caches
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_opps_category ON opportunities(category);
CREATE INDEX idx_opps_deadline ON opportunities(deadline);
CREATE INDEX idx_opps_verification ON opportunities(verification_status, is_active);
CREATE INDEX idx_opps_fts ON opportunities USING gin(
    to_tsvector('english', title || ' ' || provider || ' ' || description)
);
```

### 2.5 Table: `eligibility_rules` (Enhanced with Evidence Quotations)
Declarative criteria evaluated by the deterministic engine. Includes `verbatim_quote` adopted from our open-source research.
```sql
CREATE TABLE eligibility_rules (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    opportunity_id UUID NOT NULL REFERENCES opportunities(id) ON DELETE CASCADE,
    rule_type VARCHAR(100) NOT NULL CHECK (rule_type IN (
        'min_education', 'max_education', 'allowed_provinces', 'allowed_countries',
        'min_cgpa', 'min_age', 'max_age', 'gender', 'max_income', 'required_skills'
    )),
    rule_value JSONB NOT NULL,
    verbatim_quote TEXT, -- Exact citation from official notification
    is_mandatory BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_rules_opp_id ON eligibility_rules(opportunity_id);
CREATE INDEX idx_rules_type ON eligibility_rules(rule_type);
```

### 2.6 Table: `opportunity_embeddings`
Multilingual vector embeddings for semantic retrieval.
> [!NOTE]
> The vector dimension `768` is coupled specifically to `text-embedding-004` (via `BaseEmbeddingProvider`). If a different embedding model is selected in the future (e.g., a Qwen embedding model with 1024 or 1536 dimensions), vector dimensions differ, requiring an explicit database schema migration and batch re-embedding of all records. Swapping text LLM chat models does not affect this table.

```sql
CREATE TABLE opportunity_embeddings (
    opportunity_id UUID PRIMARY KEY REFERENCES opportunities(id) ON DELETE CASCADE,
    embedding vector(768) NOT NULL, -- Matched to BaseEmbeddingProvider (text-embedding-004, 768d)
    chunk_text TEXT NOT NULL,
    model_name VARCHAR(100) NOT NULL DEFAULT 'text-embedding-004',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_opp_embeddings_hnsw ON opportunity_embeddings 
USING hnsw (embedding vector_cosine_ops)
WITH (m = 16, ef_construction = 64);
```

### 2.7 Tables: `saved_opportunities` & `applications`
```sql
CREATE TABLE saved_opportunities (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    opportunity_id UUID NOT NULL REFERENCES opportunities(id) ON DELETE CASCADE,
    saved_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    notes TEXT,
    CONSTRAINT uq_saved_user_opp UNIQUE(user_id, opportunity_id)
);

CREATE TABLE applications (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    opportunity_id UUID NOT NULL REFERENCES opportunities(id) ON DELETE CASCADE,
    status VARCHAR(50) DEFAULT 'draft' CHECK (status IN (
        'draft', 'preparing', 'submitted', 'accepted', 'rejected', 'archived'
    )),
    applied_at DATE,
    notes TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT uq_app_user_opp UNIQUE(user_id, opportunity_id)
);
```

### 2.8 Tables: `conversations`, `messages`, `admin_audit_logs`
```sql
CREATE TABLE conversations (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    language VARCHAR(10) DEFAULT 'en' CHECK (language IN ('en', 'ur', 'ps')),
    title VARCHAR(255) DEFAULT 'New Opportunity Chat',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE messages (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    conversation_id UUID NOT NULL REFERENCES conversations(id) ON DELETE CASCADE,
    role VARCHAR(50) NOT NULL CHECK (role IN ('user', 'assistant', 'system', 'tool')),
    content TEXT NOT NULL,
    tool_calls JSONB,
    grounding_citations JSONB,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE admin_audit_logs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    admin_id UUID NOT NULL REFERENCES users(id),
    action VARCHAR(100) NOT NULL,
    target_entity VARCHAR(100) NOT NULL,
    target_id UUID,
    payload JSONB,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);
```

---

## 3. Data Integrity & Ingestion Rules

1. **Reviewed Source Registry & Official Domain Policy:**
   - Institutional top-level domains such as `.edu.pk` and `.gov.pk` represent **potential official sources**, but are **not treated as automatic proof of authority**.
   - All opportunities must be linked to a reviewed official source registry (HEC, provincial education boards, accredited universities, verified government departments).
   - Ingestion requires retaining official-source evidence, including the exact `source_url` and a `verbatim_quote` from the published circular or gazette notification before setting `verification_status = 'verified'`.

2. **Aggregator Blacklist as a Supplementary Filter:**
   - URLs matching known ad-revenue scraper blogs (`ilmkidunya.com`, `opportunitiescorners.com`, `scholarshipscorner.website`, `parhopakistan.com`) are rejected immediately.
   - **Crucial Distinction:** The aggregator blacklist serves purely as a **preliminary negative filter**, not the primary verification mechanism. Dropping known scrapers does not validate authenticity; only positive verification against the reviewed source registry establishes verified status.

3. **Hardened SSRF Protection:**
   - Any external URL submitted for administrative verification or document ingestion must pass rigorous SSRF inspection:
     - Protocol restriction: Only `https://` (preferred) and `http://`.
     - DNS Resolution & Pinning: Hostnames are resolved to IP addresses prior to connection and pinned to prevent DNS rebinding attacks.
     - IPv4 Filtering: Rejects loopback (`127.0.0.0/8`), private (RFC 1918: `10.0.0.0/8`, `172.16.0.0/12`, `192.168.0.0/16`), carrier-grade NAT (`100.64.0.0/10`), and link-local (`169.254.0.0/16`).
     - IPv6 Filtering: Rejects loopback (`::1`), link-local (`fe80::/10`), unique-local (`fc00::/7`), and IPv4-mapped IPv6 (`::ffff:0:0/96`).
     - Cloud Metadata Guard: Explicitly blocks AWS/GCP/Azure link-local metadata endpoints (`169.254.169.254`, `fd00:ec2::254`).
     - Redirect Re-validation: Followed HTTP 3xx redirects re-invoke the complete IP validation logic at every redirect hop.

4. **Rules-Versioned Profile Fingerprint Caching:**
   - The deterministic eligibility engine computes a SHA-256 fingerprint from sanitized user attributes: `sha256(f"{education_level}:{province}:{cgpa}:{income}:{skills}")`.
   - The cache key incorporates the opportunity ID, the opportunity's rules version, and the profile fingerprint:
     `elig:{opportunity_id}:v{rules_version}:{profile_fingerprint}`
   - Whenever an administrator modifies eligibility criteria, the opportunity's `rules_version` increments, instantly invalidating all cached results for that opportunity.
   - Note: Sub-millisecond cache latency represents an aspirational engineering performance target to benchmark, not a guaranteed architectural claim.

5. **Seed Dataset:**
   - 21 verified Pakistani opportunities across federal and provincial schemes are maintained in `data/seed/opportunities.json`.
