from contextlib import asynccontextmanager
from datetime import datetime, timezone
from fastapi import FastAPI, Request, status
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from fastapi.exceptions import RequestValidationError

from app.core.config import settings
from app.core.logging import setup_logging, logger
from app.core.exceptions import AccessAIException
from app.db.session import check_db_connection
from app.api.v1.router import api_v1_router


@asynccontextmanager
async def lifespan(app: FastAPI):
    setup_logging()
    logger.info(f"Starting {settings.APP_NAME} in '{settings.APP_ENV}' mode...")
    
    # Verify database connectivity
    db_ok = await check_db_connection()
    if db_ok:
        logger.info("Database connection established successfully.")
    else:
        logger.warning("Database connection check failed or database is not yet ready.")
        
    logger.info(f"AI Provider active mode: '{settings.AI_PROVIDER}' (Zero external API dependency)")
    yield
    logger.info(f"Shutting down {settings.APP_NAME}...")


app = FastAPI(
    title=settings.APP_NAME,
    description="AccessAI: Multilingual AI-Powered Opportunity Discovery and Application Assistance Platform",
    version="1.0.0",
    docs_url="/docs",
    redoc_url="/redoc",
    lifespan=lifespan
)

# CORS Middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.ALLOWED_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# Centralized Exception Handlers
@app.exception_handler(AccessAIException)
async def accessai_exception_handler(request: Request, exc: AccessAIException):
    return JSONResponse(
        status_code=exc.status_code,
        content={"detail": exc.detail},
        headers=exc.headers
    )


@app.exception_handler(RequestValidationError)
async def validation_exception_handler(request: Request, exc: RequestValidationError):
    errors = []
    for err in exc.errors():
        loc = " -> ".join([str(x) for x in err.get("loc", [])])
        errors.append({
            "field": loc,
            "message": err.get("msg", "Invalid input"),
            "type": err.get("type", "value_error")
        })
    return JSONResponse(
        status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
        content={"detail": "Validation error", "errors": errors}
    )


# Health & Diagnostic Endpoints
@app.get(
    "/",
    tags=["System"],
    summary="Platform Root Info"
)
async def root():
    return {
        "name": settings.APP_NAME,
        "tagline": "Every Opportunity, Within Everyone's Reach.",
        "version": "1.0.0",
        "status": "online",
        "docs_url": "/docs",
        "api_v1": settings.API_V1_PREFIX
    }


@app.get(
    "/health",
    tags=["System"],
    summary="Liveness Probe"
)
async def health():
    return {
        "status": "healthy",
        "timestamp": datetime.now(timezone.utc).isoformat()
    }


@app.get(
    "/ready",
    tags=["System"],
    summary="Readiness Probe with Database Check"
)
async def ready():
    db_connected = await check_db_connection()
    status_code = status.HTTP_200_OK if db_connected else status.HTTP_503_SERVICE_UNAVAILABLE
    return JSONResponse(
        status_code=status_code,
        content={
            "status": "ready" if db_connected else "unhealthy",
            "database": "connected" if db_connected else "disconnected",
            "ai_provider": settings.AI_PROVIDER,
            "timestamp": datetime.now(timezone.utc).isoformat()
        }
    )


# Mount API v1 router
app.include_router(api_v1_router, prefix=settings.API_V1_PREFIX)
