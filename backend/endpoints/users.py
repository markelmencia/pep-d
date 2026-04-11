from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session
from schemas import user
from db.database import get_db
from endpoints.auth import get_current_user
from typing import List
from psycopg2 import errors
import models

router = APIRouter()

@router.get("/", response_model=List[user.UserOutput])
def read_users(db: Session = Depends(get_db)):

    return db.query(models.User).all()

@router.get("/{user_id}", response_model=user.UserOutput)
def read_user(user_id: int, db: Session = Depends(get_db)):
    user = db.query(models.User).filter(models.User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="Usuario no encontrado")

    return user

@router.put("/{user_id}", response_model=user.UserOutput)
def update_user(user_data: user.UserInput, db: Session = Depends(get_db), user=Depends(get_current_user)):

    if len(user_data.username.strip()) == 0:
        raise HTTPException(status_code=409, detail="El nombre de usuario no puede estar vacío")
    
    if len(user_data.password.strip()) <= 3:
        raise HTTPException(status_code=409, detail="La contraseña ha de tener más de tres caracteres")
    
    if not user:
        raise HTTPException(status_code=401, detail="Usuario no logueado")

    db_user = db.query(models.User).filter(models.User.sub == user["sub"]).first()
    if not db_user:
        raise HTTPException(status_code=404, detail="Usuario no encontrado")

    db_user.username = user_data.username
        
    try:
        db.commit()
    except IntegrityError as e:
        db.rollback()
        if isinstance(e.orig, errors.UniqueViolation):
            raise HTTPException(status_code=409, detail="El nombre de usuario ya existe")

    db.refresh(db_user)
    
    return db_user

@router.delete("/{user_id}", response_model=user.UserOutput)
def delete_user(user_id: int, db: Session = Depends(get_db), user=Depends(get_current_user)):
    if not user:
        raise HTTPException(status_code=401, detail="Usuario no logueado")

    db_user = db.query(models.User).filter(models.User.sub == user["sub"]).first()
    if not db_user:
        raise HTTPException(status_code=404, detail="Usuario no encontrado")

    if user_id != db_user.id and not db_user.is_admin:
        raise HTTPException(status_code=401, detail="Operación no permitida")
    
    db.delete(db_user)
    db.commit()

    return user