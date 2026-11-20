# 17 — Development Standards & Engineering Guidelines

## 1. Core Engineering Principles

Every engineer and AI coding assistant contributing to AccessAI must adhere to these non-negotiable standards:

1. **Read Before Writing:** Inspect existing schemas, interfaces, and architecture documentation before creating or modifying files.
2. **Deterministic Logic Stays in Python:** Business logic and qualification criteria must **never** be placed inside LLM prompt instructions or frontend components.
3. **Strict Type Safety:** All Python code must utilize Pydantic schemas and Python type annotations. All frontend code must use TypeScript with strict null checks. The use of `any` is strictly prohibited.
4. **Test Alongside Implementation:** Every new service function, API endpoint, or rule evaluator must have an accompanying automated test in `backend/app/tests/`.
5. **Verified Evidence Only:** Never mark a task or feature complete based on code generation alone. Execute tests, verify output, and record actual test logs.

---

## 2. Backend Coding Standards (Python / FastAPI)

- **Style & Formatting:** Adhere strictly to **PEP 8**. Use 4 spaces for indentation.
- **Model vs Schema Separation:**
  - `models/` contains SQLAlchemy database models.
  - `schemas/` contains Pydantic request/response validation schemas.
  - Never return SQLAlchemy ORM models directly from API routes; always serialize via Pydantic response models (`response_model=...`).
- **Dependency Injection:** Database sessions and authenticated users are supplied exclusively via FastAPI dependencies (`Depends(get_db)`, `Depends(get_current_user)`).
- **Error Handling:** Raise `HTTPException` with standardized error schemas; do not return arbitrary 500 status codes without catching and logging exceptions.

---

## 3. Frontend Coding Standards (React / TypeScript)

- **Bi-Directional Awareness:** Always use Tailwind logical utility classes (`ms-`, `me-`, `ps-`, `pe-`, `start-`, `end-`) instead of physical directions (`ml-`, `mr-`, `pl-`, `pr-`, `left-`, `right-`).
- **Component Modularity:** Break large views into small, reusable, single-responsibility components under `src/components/`.
- **Server State Caching:** Always use TanStack Query hooks for network queries; avoid manual `useEffect` data fetching loops.

---

## 4. Git Branching & Conventional Commits

Commits must follow the **Conventional Commits** specification:
- `feat: add deterministic rule evaluator for age ranges`
- `fix: correct Pashto Unicode normalizer for ye variants`
- `docs: update API contracts for voice transcribe route`
- `test: add boundary condition unit tests for CGPA matching`
- `refactor: extract AI provider logic behind BaseAIProvider`

Branches are organized as:
- `main`: Protected production branch.
- `develop`: Primary integration branch.
- `feature/<phase-number>-<feature-name>`: Discrete phase work.
