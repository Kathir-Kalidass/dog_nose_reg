import os
from collections.abc import AsyncIterator
from contextlib import asynccontextmanager
from pathlib import Path

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.config import Settings
from app.database import create_database
from app.models import Base
from app.routes import router
from app.storage import ImageStorage


def create_app(settings: Settings | None = None) -> FastAPI:
    configured = settings or Settings()
    engine, session_factory = create_database(configured.database_url)

    @asynccontextmanager
    async def lifespan(application: FastAPI) -> AsyncIterator[None]:
        database_url = configured.database_url
        if database_url.startswith("sqlite:///") and not database_url.endswith(":memory:"):
            database_directory = Path(database_url.removeprefix("sqlite:///")).parent
            database_directory.mkdir(parents=True, exist_ok=True)
        configured.upload_directory.mkdir(parents=True, exist_ok=True)
        if os.name == "posix":
            configured.upload_directory.chmod(0o700)
        Base.metadata.create_all(engine)
        yield
        engine.dispose()

    application = FastAPI(
        title="DogPrint API",
        version="0.1.0",
        description="Dog registration and lost-dog reporting API.",
        lifespan=lifespan,
    )
    application.state.session_factory = session_factory
    application.state.image_storage = ImageStorage(
        configured.upload_directory,
        configured.max_upload_bytes,
    )
    if configured.cors_origins:
        application.add_middleware(
            CORSMiddleware,
            allow_origins=configured.cors_origins,
            allow_credentials=False,
            allow_methods=["GET", "POST", "PATCH"],
            allow_headers=["Content-Type"],
        )
    application.include_router(router, prefix=configured.api_prefix)
    return application


app = create_app()
