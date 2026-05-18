from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session
from schemas import admin, exercise
from schemas import attempt
from db.database import get_db
from endpoints.auth import get_current_user
from typing import List
from psycopg2 import errors
import models

router = APIRouter()

@router.get("/whitelist", response_model=admin.WhitelistOutput)
def read_whitelist(db: Session = Depends(get_db), admin=Depends(get_current_user)):
    db_admin = db.query(models.User).filter(models.User.sub == admin["sub"]).first()

    if not db_admin:
        raise HTTPException(status_code=401, detail="Usuario no logueado")
    
    if not db_admin.is_admin:
        raise HTTPException(status_code=401, detail="Operación no permitida")

    db_whitelist = db.query(models.WhitelistEntry).all()
    whitelist = {"entries": []}

    for entry in db_whitelist:
        whitelist["entries"].append(entry.email)
    
    return whitelist

@router.post("/whitelist")
def create_entry(entry: admin.WhitelistEntryInput, db: Session = Depends(get_db), admin=Depends(get_current_user)):
    db_admin = db.query(models.User).filter(models.User.sub == admin["sub"]).first()

    if not db_admin:
        raise HTTPException(status_code=401, detail="Usuario no logueado")
    
    if not db_admin.is_admin:
        raise HTTPException(status_code=401, detail="Operación no permitida")
    
    # TODO: regex

    db_user = db.query(models.User).filter(models.User.email == entry.email).first()
    if db_user:
        db_user.is_admin = True
        db.add(db_user)
    
    db_entry = models.WhitelistEntry(email=entry.email)
    db.add(db_entry)
    db.commit()

    return {"message": "ok"}

@router.delete("/whitelist/{email}")
def delete_entry(email: str, db: Session = Depends(get_db), admin=Depends(get_current_user)):
    db_admin = db.query(models.User).filter(models.User.sub == admin["sub"]).first()

    if not db_admin:
        raise HTTPException(status_code=401, detail="Usuario no logueado")
    
    if not db_admin.is_admin:
        raise HTTPException(status_code=401, detail="Operación no permitida")
    
    db_user = db.query(models.User).filter(models.User.email == email).first()
    if db_user:
        db_user.is_admin = False
        db.add(db_user)

    db_entry = db.query(models.WhitelistEntry).filter(models.WhitelistEntry.email == email).first()
    if db_entry:
        db.delete(db_entry)
        db.commit()

    return {"message": "ok"}
    
@router.post("/asignations/{exercise_id}", response_model=admin.AsignationOutput)
def asign_exercise(exercise_id: int, db: Session = Depends(get_db), user=Depends(get_current_user)):
    db_admin = db.query(models.User).filter(models.User.sub == user["sub"]).first()

    if not db_admin:
        raise HTTPException(status_code=401, detail="Usuario no logueado")
    
    if not db_admin.is_admin:
        raise HTTPException(status_code=401, detail="Operación no permitida")

    db_exercise = db.query(models.Exercise).filter(models.Exercise.id == exercise_id).first()
    if not db_exercise:
        raise HTTPException(status_code=404, detail="Ejercicio no encontrado")
    
    db_asignation = db.query(models.ExerciseAsignation).filter(models.ExerciseAsignation.exercise_id == exercise_id and models.ExerciseAsignation.user_id == db_admin.id).first()
    if db_asignation:
        return admin.AsignationOutput(id=db_asignation.id, exercise_id=db_asignation.exercise_id, admin_id=db_asignation.user_id)
    
    db_asignation = models.ExerciseAsignation(exercise_id = exercise_id, user_id = db_admin.id)
    db.add(db_asignation)
    db.commit()

    return admin.AsignationOutput(id=db_asignation.id, exercise_id=db_asignation.exercise_id, admin_id=db_asignation.user_id)

@router.delete("/asignations/{exercise_id}", response_model=admin.AsignationOutput)
def unasign_exercise(exercise_id: int, db: Session = Depends(get_db), user=Depends(get_current_user)):
    db_admin = db.query(models.User).filter(models.User.sub == user["sub"]).first()

    if not db_admin:
        raise HTTPException(status_code=401, detail="Usuario no logueado")
    
    if not db_admin.is_admin:
        raise HTTPException(status_code=401, detail="Operación no permitida")

    db_exercise = db.query(models.Exercise).filter(models.Exercise.id == exercise_id).first()
    if not db_exercise:
        raise HTTPException(status_code=404, detail="Ejercicio no encontrado")
    
    db_asignation = db.query(models.ExerciseAsignation).filter(models.ExerciseAsignation.exercise_id == exercise_id and models.ExerciseAsignation.user_id == db_admin.id).first()
    db.delete(db_asignation)
    db.commit()

    return admin.AsignationOutput(id=db_asignation.id, exercise_id=db_asignation.exercise_id, admin_id=db_asignation.user_id)

@router.get("/asignations/", response_model=List[admin.AsignationOutput])
def read_asignations(admin_id: int = None, db: Session = Depends(get_db), user=Depends(get_current_user)):
    db_admin = db.query(models.User).filter(models.User.sub == user["sub"]).first()

    if not db_admin:
        raise HTTPException(status_code=401, detail="Usuario no logueado")
    
    if not db_admin.is_admin:
        raise HTTPException(status_code=401, detail="Operación no permitida")
    
    db_asignations = []
    if admin_id:
        db_asignations = db.query(models.ExerciseAsignation).filter(models.ExerciseAsignation.user_id == admin_id).all()
    else:
        db_asignations = db.query(models.ExerciseAsignation).all()

    asignations = []
    for db_asignation in db_asignations:
        asignations.append(admin.AsignationOutput(id=db_asignation.id, exercise_id=db_asignation.exercise_id, admin_id=db_asignation.user_id))
    return asignations

@router.get("/exercises", response_model=List[admin.ExerciseAdminOutput])
def read_exercises(language: str = None, db: Session = Depends(get_db), user=Depends(get_current_user)):
    db_admin = db.query(models.User).filter(models.User.sub == user["sub"]).first()

    if not db_admin:
        raise HTTPException(status_code=401, detail="Usuario no logueado")
    
    if not db_admin.is_admin:
        raise HTTPException(status_code=401, detail="Operación no permitida")
    
    db_exercises = []
    if language:
        db_exercises = db.query(models.Exercise).filter(models.Exercise.language == language).all()
    else:
        db_exercises = db.query(models.Exercise).all()

    exercises_output = []
    for db_exercise in db_exercises:
        exercise_output = admin.ExerciseAdminOutput(
            id=db_exercise.id, 
            name=db_exercise.name,
            desc=db_exercise.desc,
            tags=db_exercise.tags,
            instructions=db_exercise.instructions,
            examples=db_exercise.examples,
            difficulty=db_exercise.difficulty,
            language=db_exercise.language,
            code=db_exercise.code,
            tests=db_exercise.tests,
            hidden_tests=db_exercise.hidden_tests,
            completions=db_exercise.completions,
            attempts=db_exercise.attempts,
        )

        exercises_output.append(exercise_output)

    return exercises_output