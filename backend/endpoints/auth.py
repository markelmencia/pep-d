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

router = APIRouter()

difficulty_to_points = {
    models.Difficulty.easy: 100,
    models.Difficulty.medium: 250,
    models.Difficulty.hard: 500,
}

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
    client_kwargs={"scope": "openid email profile"},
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
        return None

    try:
        payload = jwt.decode(access_token, SECRET_KEY, algorithms=[ALGORITHM])
        return {"sub": payload.get("sub")}
    except ExpiredSignatureError:
        return None
    except JWTError:
        return None

# Este endpoint redirige al usuario a la página de elegir cuenta de Google
@router.get("/google")
async def login(request: Request):
    request.session.clear()
    request.session["login_redirect"] = FRONTEND_URL
    return await oauth.pep_d_google_auth.authorize_redirect(request, REDIRECT_URL, prompt="select_account")

# Este endpoint recibe los datos de la sesión recibida desde Google
@router.get("/google/callback")
async def auth(request: Request, db: Session = Depends(get_db)):
    try:
        token = await oauth.pep_d_google_auth.authorize_access_token(request)
    except Exception as e:
        raise HTTPException(status_code=401, detail="Autenticación de Google fallida: " + str(e))

    user = token.get("userinfo")
    sub = user.get("sub")
    email = user.get("email")
    verified = user.get("email_verified")
    iss = user.get("iss")

    if iss not in ["https://accounts.google.com", "accounts.google.com"]:
        raise HTTPException(status_code=401, detail="Autenticación de Google fallida: ISS incorrecto")

    if sub is None:
        raise HTTPException(status_code=401, detail="Autenticación de Google fallida: sub no obtenido")
    
    if email is None:
        raise HTTPException(status_code=401, detail="Autenticación de Google fallida: email no obtenido")
    
    if not verified:
        raise HTTPException(status_code=401, detail="Autenticación de Google fallida: email no verificado")
    
    # Obtenemos el usuario con el sub recibido (sirve como identificador)
    db_user = db.query(models.User).filter(models.User.sub == sub).first()
    if not db_user: # Si no está en la base de datos, tenemos que crearlo
        request.session["pending_user"] = {
            "google_sub": sub,
            "google_email": email, 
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
    
    if len(user.username.strip()) > 20:
        raise HTTPException(status_code=409, detail="El nombre de usuario no puede contener más de 20 caracteres")
    
    sub = request.session.get("pending_user", {}).get("google_sub")
    email = request.session.get("pending_user", {}).get("google_email")

    is_admin = False
    db_whitelist_entry = db.query(models.WhitelistEntry).filter(models.WhitelistEntry.email == email).first()
    if db_whitelist_entry:
        is_admin = True

    db_user = models.User(username=user.username, sub=sub, email=email, join_date=datetime.now(), is_admin=is_admin)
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
@router.get("/me", response_model=user.UserDetailOutput)
async def me(user_data=Depends(get_current_user), db: Session=Depends(get_db)):
    if not user_data:
        raise HTTPException(status_code=404, detail="Sesión no iniciada")

    db_user = db.query(models.User).filter(models.User.sub == user_data["sub"]).first()
    if not db_user:
        raise HTTPException(status_code=404, detail="Usuario no encontrado")
    
    points = 0
    for completion in db_user.completions:
        points += difficulty_to_points[completion.exercise.difficulty]
    
    user_response = user.UserDetailOutput(
        id = db_user.id,
        username = db_user.username,
        email = db_user.email,
        is_opendeusto = db_user.email.split("@")[1] == "opendeusto.es",
        is_admin = db_user.is_admin,
        completions = db_user.completions,
        join_date = db_user.join_date,
        total_attempts = len(db_user.attempts), 
        points = points
    )

    return user_response

# Cierra la sesión
@router.get("/logout")
async def logout(response: Response):
    response.delete_cookie(key="access_token")
    return {"message": "ok"}