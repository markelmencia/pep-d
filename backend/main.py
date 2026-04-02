from fastapi import FastAPI
from contextlib import asynccontextmanager
from db.database import engine, load_exercise_files, get_db
from fastapi.middleware.cors import CORSMiddleware
from endpoints import users, exercises, tags, execute
from db.base import Base
import models

# TODO: API call para instalar Python en startup?

# Inicializa la base de datos si es necesario
Base.metadata.create_all(bind=engine)
@asynccontextmanager
async def init_db(app: FastAPI):
    db = next(get_db())

    try:
        if db.query(models.Exercise).first() is None:
            load_exercise_files("../exercises", db)
    finally:
        db.close()
    yield

app = FastAPI(lifespan=init_db)

# Permite al frontend interactuar mediante JS con la API
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Enruta los endpoints
app.include_router(users.router, prefix="/users", tags=["Users"])
app.include_router(exercises.router, prefix="/exercises", tags=["Exercises"])
app.include_router(tags.router, prefix="/tags", tags=["Tags"])
app.include_router(execute.router, prefix="/execute", tags=["Code execution"])
