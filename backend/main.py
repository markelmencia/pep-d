from fastapi import FastAPI
from contextlib import asynccontextmanager
from db.database import engine, load_exercise_files, get_db
from fastapi.middleware.cors import CORSMiddleware
from starlette.middleware.sessions import SessionMiddleware
from endpoints import users, exercises, tags, execute, auth, admin
from db.base import Base
from dotenv import load_dotenv
import models
import requests
import os

load_dotenv()

PISTON_URL = os.getenv("PISTON_URL")

FASTAPI_SECRET_KEY = os.getenv("FASTAPI_SECRET_KEY")
if not FASTAPI_SECRET_KEY:
    raise RuntimeError("FASTAPI_SECRET_KEY not set")

# Envía un request de instalación de Python a Piston.
# Si ya está instalado, devuelve un status de 500.
# Esta función es algo redundante pero facilita la build.
def piston_install_python():
    url = PISTON_URL + "/api/v2/packages"
    body = {"language": "python", "version": "3.9.1"}

    print("Sending Python installation request to piston...")
    response = requests.post(url, json = body)
    if response == 500:
        print("Python already installed in Piston")
    elif response == 200:
        print("Python sucessfully installed in Piston")



# Carga la base de datos con los ejercicios especificados en exercises/
@asynccontextmanager
async def init(app: FastAPI):

    Base.metadata.create_all(bind=engine)

    piston_install_python()

    db = next(get_db())

    try:
        if db.query(models.Exercise).first() is None:
            load_exercise_files("../exercises", db)
    finally:
        db.close()
    yield

app = FastAPI(lifespan=init)

# Permite al frontend interactuar mediante JS con la API
app.add_middleware(
    CORSMiddleware,
    allow_origins=[os.getenv("FRONTEND_URL"), "http://localhost:80", "http://localhost"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.add_middleware(SessionMiddleware, secret_key=FASTAPI_SECRET_KEY)
# Enruta los endpoints
app.include_router(users.router, prefix="/users", tags=["Users"])
app.include_router(exercises.router, prefix="/exercises", tags=["Exercises"])
app.include_router(tags.router, prefix="/tags", tags=["Tags"])
app.include_router(execute.router, prefix="/execute", tags=["Code execution"])
app.include_router(auth.router, prefix="/auth", tags=["Authentication"])
app.include_router(admin.router, prefix="/admin", tags=["Admin"])
