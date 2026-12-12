from contextlib import asynccontextmanager
from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from fastapi.staticfiles import StaticFiles
from app.config import settings
from app.database import (
    MongoConfigurationError,
    check_mongo_connection,
    close_client,
    ensure_indexes,
    get_db,
)
from app.routes.admin import router as admin_router
from app.routes.auth import router as auth_router
from app.routes.complaints import router as complaints_router
from app.routes.incidents import router as incidents_router
from app.routes.notifications import router as notifications_router
from app.seed import seed_demo_users


@asynccontextmanager
async def lifespan(app: FastAPI):
    connected, message = check_mongo_connection()
    if connected:
        print(f"[CampusFlow] {message}")
        db = get_db()
        ensure_indexes(db)
        seed_demo_users(db)
    else:
        print(f"[CampusFlow] MongoDB startup check failed: {message}")
    yield
    close_client()


app = FastAPI(
    title="CampusFlow API",
    version="0.1.0",
    description="Campus operations & incident resolution MVP backend",
    lifespan=lifespan,
)

# To keep the backend active 
@app.get("/ping")
async def ping():
    return {"status": "ok", "message": "CampusFlow is awake"}


@app.exception_handler(MongoConfigurationError)
async def mongo_config_exception_handler(request: Request, exc: MongoConfigurationError):
    return JSONResponse(
        status_code=503,
        content={"detail": str(exc), "code": "MONGODB_NOT_CONFIGURED"},
    )


app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origin_list,
    allow_origin_regex=r"https://frontend-[a-z0-9]+-dwaipayan21s-projects\.vercel\.app",
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.mount(
    "/uploads",
    StaticFiles(directory=str(settings.upload_path)),
    name="uploads",
)

app.include_router(auth_router)
app.include_router(complaints_router)
app.include_router(incidents_router)
app.include_router(admin_router)
app.include_router(notifications_router)


@app.get("/health")
def health():
    connected, message = check_mongo_connection()
    return {
        "status": "ok" if connected else "degraded",
        "databaseConnected": connected,
        "databaseMessage": message,
    }
