# 02 — Problem Statement & Target Users

## 1. The Socioeconomic Context of Pakistan

Pakistan has one of the world's youngest populations, with approximately **64% of its 240+ million citizens under the age of 30**. However, the country faces acute structural challenges in higher education and youth employment:

1. **High University Drop-Out Rates Due to Financial Distress:** Rapid inflation and rising public university tuition fees force thousands of deserving students to discontinue their studies after Intermediate (HSSC) or during their Bachelor's degree.
2. **Underutilized Public Endowments:** The Federal Government, Provincial Governments, and private philanthropic trusts allocate tens of billions of Pakistani Rupees (PKR) annually to scholarship funds (such as HEC Need-Based, Punjab Educational Endowment Fund - PEEF, KP Chief Minister EEF, Balochistan Education Endowment Fund - BEEF, and Sindh HEC). However, significant percentages of funds remain under-allocated due to low awareness outside major urban centres.
3. **Youth Underemployment & The Skills Gap:** Despite growing demand for software engineers and digital service professionals, graduates from tier-2 and tier-3 cities struggle to find legitimate internships and apprenticeships that offer genuine mentorship and stipends.

---

## 2. Core Barriers to Opportunity Access

### Barrier 1: The Linguistic & Literacy Divide
Official government, university, and corporate career portals are published almost exclusively in formal English or high-register bureaucratic Urdu. Millions of citizens whose native language is **Pashto** or regional dialects find these portals impenetrable. Furthermore, low-literacy or first-generation college applicants who navigate digital spaces primarily through voice notes (e.g. WhatsApp audio) are completely disenfranchised by text-heavy application forms.

### Barrier 2: Severe Information Fragmentation
There is no central, unified repository for educational aid in Pakistan. Opportunities are siloed within:
- Obscure PDF circulars uploaded to provincial department websites.
- Classified newspaper advertisements with 7-day deadlines.
- Facebook groups and WhatsApp circles riddled with expired links, spam, and unverified rumors.

### Barrier 3: Complex, Multi-Constraint Eligibility Rules
Every Pakistani scholarship or public grant involves intricate rules regarding:
- **Domicile and Quota:** (e.g., must be a permanent resident of Khyber Pakhtunkhwa, Merged Tribal Districts, or Rural Sindh).
- **Academic Cutoffs:** (e.g., minimum 60% marks in intermediate, or CGPA $\ge 3.0$ in current semester).
- **Household Income Caps:** (e.g., monthly family income must not exceed PKR 45,000 or PKR 60,000).
- **Target Groups:** (e.g., female-only STEM quotas, minority scholarships, children of government employees).

Applicants routinely spend weeks gathering attested affidavits, only to discover at the interview stage that their domicile or income bracket disqualified them from the outset.

### Barrier 4: Misinformation and Fraudulent Schemes
Untrained applicants frequently fall prey to fee-charging "scholarship agents" or fraudulent schemes circulating on social media that harvest CNIC numbers and contact details under the guise of fake student grants.

---

## 3. Target User Personas

To ensure grounded, human-centered engineering, AccessAI is built around four primary user personas:

---

### Persona A: Gul Panra (The Pashto-First Tech Student)
- **Age:** 20
- **Location:** Peshawar, Khyber Pakhtunkhwa (University of Peshawar)
- **Education:** Undergraduate (3rd Semester, BS Computer Science)
- **Language Preference:** Pashto (پښتو) — Speaks Pashto natively; reads English moderately well but struggles with bureaucratic language; prefers voice input.
- **Pain Points:** Needs tuition funding to continue her degree. Heard rumors of a "KP IT Board" scholarship but cannot find the official application link or verify whether her 3.2 CGPA qualifies.
- **AccessAI Solution:** Speaks to the AI assistant in Pashto: *"زما لپاره د کمپیوټر ساینس سکالرشپونه وښایه"*. AccessAI immediately matches the KPITB IT Scholarship, verifies her 3.2 CGPA exceeds the 3.0 threshold, confirms her KP domicile qualifies, and gives her a step-by-step Pashto audio explanation with the official `.gov.pk` link.

---

### Persona B: Muhammad Ahmad (The First-Generation Intermediate Graduate)
- **Age:** 18
- **Location:** Faisalabad, Punjab
- **Education:** Intermediate (Pre-Engineering, 72% marks)
- **Language Preference:** Urdu (اردو) — Reads Nastaliq Urdu fluently; feels intimidated by English application portals.
- **Pain Points:** Family cannot afford private university fees. He wants to know if he qualifies for PEEF or free NAVTTC high-tech vocational courses in web development, but does not know where to register.
- **AccessAI Solution:** Ahmad browses the mobile-friendly Urdu interface (RTL). He enters his intermediate percentage and household income; the deterministic engine flags PEEF and NAVTTC Hi-Tech training as `Eligible`, clearly displaying that applications close on December 20.

---

### Persona C: Ayesha Siddiqui (The Career-Transitioning Graduate)
- **Age:** 23
- **Location:** Karachi, Sindh
- **Education:** Bachelor of Science (Mathematics), self-learning Python
- **Language Preference:** English & Urdu
- **Pain Points:** Searching for paid technical apprenticeships and entry-level junior developer roles. Overwhelmed by LinkedIn job spam with unrealistic experience requirements.
- **AccessAI Solution:** Ayesha filters for paid internships with zero prior full-time experience requirements. AccessAI retrieves the Systems Limited Tech Apprenticeship and SBP Young Professionals Program, confirms her mathematics degree and Python skills qualify, and provides an application checklist.

---

### Persona D: Farhad Baloch (The Remote Low-Bandwidth Seeker)
- **Age:** 21
- **Location:** Turbat / Quetta, Balochistan
- **Education:** Undergraduate (BA Humanities)
- **Language Preference:** Urdu & English
- **Pain Points:** Frequent internet throttling and low 3G mobile bandwidth. Cluttered, heavy corporate websites fail to load. Unaware of Balochistan-specific quotas (BEEF).
- **AccessAI Solution:** AccessAI's lightweight, Vite-bundled frontend renders efficiently on constrained connections. Cached opportunity cards load instantly, highlighting BEEF Undergraduate Scholarships with verified offline submission office addresses in Quetta.

---

## 4. Accessibility & Linguistic Equity Goals

AccessAI adheres to strict digital inclusion targets:
1. **Low-Literacy Voice Fallback:** Audio recording and voice playback allow users with limited reading ability to navigate opportunities.
2. **Mobile-First Responsive Layout:** Over 85% of target users in Pakistan access the internet via budget Android smartphones. The UI is optimized for 360px–420px viewports with zero horizontal scrolling.
3. **Data Cost Optimization:** Compressed audio payloads and optimized JSON payloads prevent excessive mobile data consumption for users on prepaid data packages.
