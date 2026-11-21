from fastapi import APIRouter
from app.api.v1.auth import router as auth_router
from app.api.v1.users import router as users_router
from app.api.v1.opportunities import router as opportunities_router
from app.api.v1.bookmarks import router as bookmarks_router
from app.api.v1.applications import router as applications_router
from app.api.v1.admin.opportunities import router as admin_opportunities_router
from app.api.v1.admin.sources import router as admin_sources_router
from app.api.v1.assistant import router as assistant_router

api_v1_router = APIRouter()
api_v1_router.include_router(auth_router)
api_v1_router.include_router(users_router)
api_v1_router.include_router(opportunities_router)
api_v1_router.include_router(bookmarks_router)
api_v1_router.include_router(applications_router)
api_v1_router.include_router(admin_opportunities_router)
api_v1_router.include_router(admin_sources_router)
api_v1_router.include_router(assistant_router)
