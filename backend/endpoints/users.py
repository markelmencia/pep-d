from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session
from schemas import user, attempt
from db.database import get_db
from endpoints.auth import get_current_user
from typing import List
from psycopg2 import errors
import models

router = APIRouter()

difficulty_to_points = {
    models.Difficulty.easy: 100,
    models.Difficulty.medium: 250,
    models.Difficulty.hard: 500,
}

@router.get("/", response_model=List[user.UserDetailOutput])
def read_users(language: str = None, db: Session = Depends(get_db)):
    db_users = db.query(models.User).all()
    users = []

    if language:
        for db_user in db_users:
            points = 0
            for completion in db_user.completions:
                if completion.exercise.language == language:
                    points += difficulty_to_points[completion.exercise.difficulty]
        
            users.append(user.UserDetailOutput(
                id = db_user.id,
                username = db_user.username,
                email = db_user.email,
                is_opendeusto = db_user.email.split("@")[1] == "opendeusto.es",
                is_admin = db_user.is_admin,
                completions = db_user.completions,
                join_date = db_user.join_date,
                total_attempts = len(db_user.attempts), 
                points = points
            ))
    else:
        for db_user in db_users:
            points = 0
            for completion in db_user.completions:
                points += difficulty_to_points[completion.exercise.difficulty]

            users.append(user.UserDetailOutput(
                id = db_user.id,
                username = db_user.username,
                email = db_user.email,
                is_opendeusto = db_user.email.split("@")[1] == "opendeusto.es",
                is_admin = db_user.is_admin,
                completions = db_user.completions,
                join_date = db_user.join_date,
                total_attempts = len(db_user.attempts), 
                points = points
            ))

    return users

@router.get("/{user_id}", response_model=user.UserDetailOutput)
def read_user(user_id: int, db: Session = Depends(get_db)):
    db_user = db.query(models.User).filter(models.User.id == user_id).first()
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

@router.get("/username/{username}", response_model=user.UserDetailOutput)
def read_user(username: str, db: Session = Depends(get_db)):
    db_user = db.query(models.User).filter(models.User.username == username).first()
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

@router.get("/username/{username}/attempts", response_model=attempt.UserAttemptOutput)
def get_user_attempts(username: str, db: Session = Depends(get_db), admin=Depends(get_current_user)):
    db_admin = db.query(models.User).filter(models.User.sub == admin["sub"]).first()

    if not db_admin:
        raise HTTPException(status_code=401, detail="Usuario no logueado")
    
    if not db_admin.is_admin:
        raise HTTPException(status_code=401, detail="Operación no permitida")

    db_user = db.query(models.User).filter(models.User.username == username).first()
    if not db_user:
        raise HTTPException(status_code=404, detail="Usuario no encontrado")
    
    attempt_response = attempt.UserAttemptOutput(
        id = db_user.id,
        attempts = db_user.attempts
    )

    return attempt_response

@router.put("/", response_model=user.UserOutput)
def update_user(user_data: user.UserInput, db: Session = Depends(get_db), user=Depends(get_current_user)):

    if len(user_data.username.strip()) < 3:
        raise HTTPException(status_code=409, detail="El nombre de usuario no puede tener menos de tres caracteres")
    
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
def delete_user(user_id: int, db: Session = Depends(get_db), admin=Depends(get_current_user)):
    if not admin:
        raise HTTPException(status_code=401, detail="Usuario no logueado")

    db_admin = db.query(models.User).filter(models.User.sub == admin["sub"]).first()
    if not db_admin:
        raise HTTPException(status_code=404, detail="Usuario no encontrado")

    if user_id != db_admin.id and not db_admin.is_admin:
        raise HTTPException(status_code=401, detail="Operación no permitida")
    
    db_user = db.query(models.User).filter(models.User.id == user_id).first()
    
    db.delete(db_user)
    db.commit()

    return user.UserOutput(id=db_user.id, username=db_user.username)