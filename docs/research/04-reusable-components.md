# Open-Source Research 04: Reusable Components, Algorithms & Ideas

## 1. Top Reusable Technical Concepts Identified

From our comparative audit, we identified **seven high-value architectural components and algorithms** that can be synthesized into AccessAI:

```
+-----------------------------------------------------------------------------------+
|                        Key Reusable Technical Patterns                            |
+-----------------------------+-----------------------------+-----------------------+
| 1. Evidence Quotation Model | 2. Aggregator Domain Filter | 3. SSRF Protection    |
| (Verbatim proof on claims)  | (Blacklisting scraper blogs)| (Prevent LAN probe)   |
+-----------------------------+-----------------------------+-----------------------+
| 4. Profile Fingerprint Cache| 5. Mode-Aware Context Switch| 6. Frozen Eval Sets   |
| (SHA-256 state invalidation)| (Scholarships vs Internships| (Empirical error rate)|
+-----------------------------+-----------------------------+-----------------------+
```

---

## 2. Component 1: The Evidence Quotation Data Structure
**Source:** `helmis14/Scholarship-Intelligence-Agent` (MIT License)

### Concept:
Rather than storing bare requirements (e.g., `min_cgpa = 3.0`), every rule and opportunity attribute is paired with an **Evidence Record** containing the exact sentence from the official page.

### Adapted AccessAI Implementation:
```python
# backend/app/schemas/evidence.py
from pydantic import BaseModel, HttpUrl
from datetime import datetime
from enum import Enum

class SourceAuthority(str, Enum):
    OFFICIAL_PROGRAMME = "1_official_programme_page"
    OFFICIAL_PROVIDER  = "2_official_provider_page"
    GOVERNMENT_AGENCY  = "3_official_government_agency"
    OFFICIAL_FEED      = "4_official_catalogue_feed"
    SECONDARY_TRUSTED  = "5_trusted_secondary"

class EvidenceRecord(BaseModel):
    extracted_value: str
    source_url: HttpUrl
    verbatim_quote: str
    authority: SourceAuthority
    verified_at: datetime
```

---

## 3. Component 2: The Aggregator Domain Blacklist
**Source:** `helmis14/Scholarship-Intelligence-Agent` (MIT License)

### Concept:
In Pakistan, hundreds of scraper blogs (such as `ilmkidunya.com`, `opportunitiescorners.com`, `scholarshipscorner.website`, `parho.pk`) republish outdated or expired grant information to generate ad revenue. Scraping or citing these domains introduces hallucinations.

### Adapted AccessAI Implementation:
```python
# backend/app/core/domain_filters.py
AGGREGATOR_BLACKLIST = {
    "ilmkidunya.com", "opportunitiescorners.com", "scholarshipscorner.website",
    "scholars4dev.com", "opportunitydesk.org", "parhopakistan.com",
    "facebook.com", "reddit.com", "quora.com", "linkedin.com", "youtube.com"
}

def is_trusted_official_domain(url_host: str) -> bool:
    if any(agg in url_host for agg in AGGREGATOR_BLACKLIST):
        return False
    # Verified official suffixes in Pakistan
    return url_host.endswith(".gov.pk") or url_host.endswith(".edu.pk") or url_host.endswith(".org")
```

---

## 4. Component 3: SSRF Protection for Ingestion Workers
**Source:** `Patrick-Grimes/coscholar`

### Concept:
When a user or admin supplies an opportunity URL for automated ingestion, malicious actors could input loopback or private network IPs (e.g., `http://127.0.0.1:8000/admin`, `http://169.254.169.254/latest/meta-data/`). Validating against private IP ranges before sending HTTP requests prevents Server-Side Request Forgery.

### Adapted AccessAI Implementation:
```python
# backend/app/core/ssrf_guard.py
import ipaddress
import socket
from urllib.parse import urlsplit

def is_safe_external_url(url: str) -> bool:
    try:
        hostname = urlsplit(url).hostname
        if not hostname:
            return False
        ip = socket.gethostbyname(hostname)
        ip_obj = ipaddress.ip_address(ip)
        return not (ip_obj.is_private or ip_obj.is_loopback or ip_obj.is_link_local)
    except Exception:
        return False
```

---

## 5. Component 4: Profile Fingerprint Matching Cache
**Source:** `AsimAftab/Scholr`

### Concept:
Avoid re-evaluating hundreds of deterministic rules every time a user refreshes their dashboard by hashing the user's demographic profile parameters.

### Adapted AccessAI Implementation:
```python
# backend/app/services/eligibility/fingerprint.py
import hashlib
from app.schemas.user import ProfileResponse

def compute_profile_fingerprint(profile: ProfileResponse) -> str:
    # Hash only the attributes that influence eligibility
    fingerprint_payload = f"{profile.education_level}:{profile.province}:{profile.cgpa}:{profile.monthly_household_income}:{sorted(profile.skills)}"
    return hashlib.sha256(fingerprint_payload.encode()).hexdigest()
```

---

## 6. Component 5: Mode-Aware Context Switching (Scholarships vs. Jobs/Internships)
**Source:** `Patrick-Grimes/coscholar`

### Concept:
CoScholar cleanly switches UI, search queries, and prompt framing between **Scholarship Mode** and **Internship Mode**. In AccessAI, this inspires our faceted category views (`Scholarships`, `Jobs`, `Internships`, `Vocational Training`), dynamically adapting the eligibility parameters and checklist steps.
