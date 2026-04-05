from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session
from schemas import user
from db.database import get_db
from typing import List
from psycopg2 import errors
import models

router = APIRouter()

@router.post("/", response_model=user.UserOutput)
def create_user(user: user.UserInput, db: Session = Depends(get_db)):

    if len(user.username.strip()) == 0:
        raise HTTPException(status_code=409, detail="El nombre de usuario no puede estar vacío")
    
    if len(user.password.strip()) <= 3:
        raise HTTPException(status_code=409, detail="La contraseña ha de tener más de tres caracteres")

    db_user = models.User(**user.model_dump())
    try:
        db.add(db_user)
        db.commit()
    except IntegrityError as e:
        db.rollback()
        if isinstance(e.orig, errors.UniqueViolation):
            raise HTTPException(status_code=409, detail="El nombre de usuario ya existe")

    db.refresh(db_user)

    return db_user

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
def update_user(user_id: int, user: user.UserInput, db: Session = Depends(get_db)):

    if len(user.username.strip()) == 0:
        raise HTTPException(status_code=409, detail="El nombre de usuario no puede estar vacío")
    
    if len(user.password.strip()) <= 3:
        raise HTTPException(status_code=409, detail="La contraseña ha de tener más de tres caracteres")

    db_user = db.query(models.User).filter(models.User.id == user_id).first()
    if not db_user:
        raise HTTPException(status_code=404, detail="Usuario no encontrado")

    for key, value in user.model_dump().items():
        setattr(db_user, key, value)
        
    try:
        db.commit()
    except IntegrityError as e:
        db.rollback()
        if isinstance(e.orig, errors.UniqueViolation):
            raise HTTPException(status_code=409, detail="El nombre de usuario ya existe")


    db.refresh(db_user)
    
    return db_user

@router.delete("/{user_id}", response_model=user.UserOutput)
def delete_user(user_id: int, db: Session = Depends(get_db)):
    user = db.query(models.User).filter(models.User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="Usuario no encontrado")
    db.delete(user)
    db.commit()

    return user