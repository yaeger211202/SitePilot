from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from contextlib import asynccontextmanager
import os

from database import engine, Base
from routers import files, analysis, projects


@asynccontextmanager
async def lifespan(app: FastAPI):
    Base.metadata.create_all(bind=engine)
    os.makedirs(os.getenv("UPLOAD_DIR", "uploads"), exist_ok=True)
    yield


app = FastAPI(
    title="SitePilot API",
    description="AI copilot for construction project managers",
    version="1.0.0",
    lifespan=lifespan,
    redirect_slashes=False,
)

origins = os.getenv("ALLOWED_ORIGINS", "http://localhost:3000").split(",")

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(files.router, prefix="/api/files", tags=["files"])
app.include_router(analysis.router, prefix="/api/analysis", tags=["analysis"])
app.include_router(projects.router, prefix="/api/projects", tags=["projects"])


@app.get("/api/health")
async def health():
    return {"status": "ok", "service": "SitePilot API"}
