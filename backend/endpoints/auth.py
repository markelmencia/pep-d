from fastapi import APIRouter, HTTPException, Cookie, Request, Depends, Response
from datetime import datetime, timedelta, timezone
from fastapi.responses import JSONResponse, RedirectResponse
from jose import jwt, ExpiredSignatureError, JWTError
from authlib.integrations.starlette_client import OAuth
from sqlalchemy.orm import Session
from sqlalchemy.exc import IntegrityError
from db.database import get_db
from schemas import user
from psycopg2 import errors
import os
import models

# TODO: comprobar implicaciones de despliegue. Hará falta modificar algo?
# TODO: Comprobar error handling

router = APIRouter()

SECRET_KEY = os.getenv("JWT_SECRET_KEY")
if not SECRET_KEY:
    raise RuntimeError("JWT_SECRET_KEY not set")

ALGORITHM = "HS256"

FRONTEND_URL = os.getenv("FRONTEND_URL")
REDIRECT_URL = os.getenv("REDIRECT_URL")

JWT_TOKEN_EXPIRATION_MINUTES = int(os.getenv("JWT_TOKEN_EXPIRATION_MINUTES"))

oauth = OAuth()
oauth.register(
    name="pep_d_google_auth",
    client_id=os.getenv("GOOGLE_CLIENT_ID"),
    client_secret=os.getenv("GOOGLE_CLIENT_SECRET"),
    server_metadata_url="https://accounts.google.com/.well-known/openid-configuration",
    redirect_uri=REDIRECT_URL,
    client_kwargs={"scope": "openid profile"},
)

# Codifica el token de acceso con JWT
def create_access_token(data: dict):
    to_encode = data.copy()
    expire = datetime.now(timezone.utc) + (timedelta(minutes=JWT_TOKEN_EXPIRATION_MINUTES))
    to_encode.update({"exp": expire})
    return jwt.encode(to_encode, SECRET_KEY, algorithm=ALGORITHM)

# Decodifica el token recibido para identificar el usuario que envía el token
def get_current_user(access_token: str = Cookie(None)):
    if not access_token:
        raise HTTPException(status_code=401, detail="Usuario no autenticado")

    try:
        payload = jwt.decode(access_token, SECRET_KEY, algorithms=[ALGORITHM])
        return {"user_id": payload.get("sub")}
    except ExpiredSignatureError:
        raise HTTPException(status_code=401, detail="Token caducado")
    except JWTError:
        raise HTTPException(status_code=401, detail="Token invalido")

# Este endpoint redirige al usuario a la página de elegir cuenta de Google
@router.get("/google")
async def login(request: Request):
    request.session.clear()
    request.session["login_redirect"] = FRONTEND_URL
    return await oauth.pep_d_google_auth.authorize_redirect(request, REDIRECT_URL, prompt="consent")

# Este endpoint recibe los datos de la sesión recibida desde Google
@router.get("/google/callback")
async def auth(request: Request, db: Session = Depends(get_db)):
    try:
        token = await oauth.pep_d_google_auth.authorize_access_token(request)
    except Exception as e:
        raise HTTPException(status_code=401, detail="Autenticación de Google fallida: " + str(e))

    user = token.get("userinfo")
    sub = user.get("sub")
    iss = user.get("iss")

    if iss not in ["https://accounts.google.com", "accounts.google.com"]:
        raise HTTPException(status_code=401, detail="Autenticación de Google fallida: ISS incorrecto")

    if sub is None:
        raise HTTPException(status_code=401, detail="Autenticación de Google fallida: sub no obtenido")
    
    # Obtenemos el usuario con el sub recibido (sirve como identificador)
    db_user = db.query(models.User).filter(models.User.sub == sub).first()
    if not db_user: # Si no está en la base de datos, tenemos que crearlo
        request.session["pending_user"] = {
            "google_sub": sub,
        }
        # Para crearlo, redirigimos al usuario a la página para introducir su usuario
        return RedirectResponse(FRONTEND_URL + "/register")
        
    # El usuario está en la BD, por tanto, podemos devolver la cookie
    # Crea el token JWT
    access_token = create_access_token(data={"sub": sub})

    redirect_url = request.session.pop("login_redirect", FRONTEND_URL)
    response = RedirectResponse(redirect_url + "/profile")
    response.set_cookie(
        key="access_token",
        value=access_token,
        httponly=True,
        secure=True,
        samesite="strict",
    )

    return response

# Este endpoint recibe los datos del callback, y un nombre de usuario enviado por el usuario
# Con estos datos, registra el usuario en la base de datos
@router.post("/register")
async def register_user(request: Request, user: user.UserInput, db: Session = Depends(get_db)):
    if "pending_user" not in request.session:
        return RedirectResponse("/auth/google")
    
    if len(user.username.strip()) < 3:
        raise HTTPException(status_code=409, detail="El nombre de usuario debe contener más de tres caracteres")
    
    sub = request.session.get("pending_user", {}).get("google_sub")

    db_user = models.User(username=user.username, sub=sub)
    try:
        db.add(db_user)
        db.commit()
    except IntegrityError as e:
        db.rollback()
        if isinstance(e.orig, errors.UniqueViolation):
            raise HTTPException(status_code=409, detail="El nombre de usuario ya existe")
        
    request.session.pop("pending_user", None)
        
    # Crea el token JWT
    access_token = create_access_token(data={"sub": sub})
    
    response = JSONResponse({"message": "ok"})
    response.set_cookie(
        key="access_token",
        value=access_token,
        httponly=True,
        secure=True,
        samesite="strict"
    )

    return response

# Este endpoint ese necesario para saber si el usuario que entra en /register está en proceso de ser registrado
@router.get("/register/pending")
async def pending_check(request: Request):
    pending = request.session.get("pending_user")
    
    if not pending:
        raise HTTPException(status_code=401, detail="La sesión no está en proceso de registro")
    
    return {"message": "ok"}

# Devuelve el usuario en base a su cookie
@router.get("/me")
async def me(user=Depends(get_current_user), db: Session=Depends(get_db)):
    db_user = db.query(models.User).filter(models.User.sub == user["user_id"]).first()
    if not db_user:
        raise HTTPException(status_code=404, detail="Usuario no encontrado")
    return db_user

# Cierra la sesión
@router.post("/logout")
async def logout(response: Response):
    response.delete_cookie(key="access_token")
    return {"message": "ok"}