from fastapi import APIRouter, Depends, HTTPException
from schemas import exercise
from db.database import get_db, create_nonexistent_tags, remove_unused_tags, remove_unused_tests
from typing import List
from sqlalchemy.orm import Session
from endpoints.auth import get_current_user
import models

router = APIRouter()

@router.post("/", response_model=exercise.ExerciseDetailOutput)
def create_exercise(exercise: exercise.ExerciseInput, db: Session = Depends(get_db), user=Depends(get_current_user)):
    if not user:
        raise HTTPException(status_code=401, detail="Usuario no logueado")
    
    db_user = db.query(models.User).filter(models.User.sub == user["sub"]).first()
    if not db_user:
        raise HTTPException(status_code=404, detail="Usuario no encontrado")
    
    if not db_user.is_admin:
        raise HTTPException(status_code=401, detail="El usuario no es administrador")

    # Es posible que los tags introducidos en el ejercicio no existan
    # Por ello, tenemos que comprobar si existen o no, y si no existen, crearlos
    all_tags = create_nonexistent_tags(exercise.tags, db)

    # Ahora sí que podemos añadir el ejercicio
    db_exercise = models.Exercise(
        name=exercise.name,
        desc=exercise.desc,
        instructions=exercise.instructions,
        examples=exercise.examples,
        language=exercise.language,
        difficulty=exercise.difficulty,
        code=exercise.code,
        tags=all_tags
    )
    
    db_tests = []
    for test in exercise.tests:
        db_tests.append(models.Test(code=test.code, expected_output=test.expected_output))

    db_exercise.tests = db_tests

    db.add(db_exercise)
    db.commit()
    db.refresh(db_exercise)

    return db_exercise

@router.get("/", response_model=List[exercise.ExerciseDetailOutput])
def read_exercises(language: str = None, db: Session = Depends(get_db)):
    if language:
        return db.query(models.Exercise).filter(models.Exercise.language == language)

    return db.query(models.Exercise).all()

@router.get("/{exercise_id}", response_model=exercise.ExerciseDetailOutput)
def read_exercise(exercise_id: int, db: Session = Depends(get_db)):
    exercise = db.query(models.Exercise).filter(models.Exercise.id == exercise_id).first()
    if not exercise:
        raise HTTPException(status_code=404, detail="Ejercicio no encontrado")

    return exercise

@router.put("/{exercise_id}", response_model=exercise.ExerciseDetailOutput)
def update_exercise(exercise_id: int, exercise: exercise.ExerciseInput, db: Session = Depends(get_db), user=Depends(get_current_user)):

    if not user:
        raise HTTPException(status_code=401, detail="Usuario no logueado")
    
    db_user = db.query(models.User).filter(models.User.sub == user["sub"]).first()
    if not db_user:
        raise HTTPException(status_code=404, detail="Usuario no encontrado")
    
    if not db_user.is_admin:
        raise HTTPException(status_code=401, detail="El usuario no es administrador")

    # Al igual que en create_exercise, tenemos que añadir aquellas tags inexistentes en la BD
    all_tags = create_nonexistent_tags(exercise.tags, db)
    db_exercise = db.query(models.Exercise).filter(models.Exercise.id == exercise_id).first()

    if not db_exercise:
        raise HTTPException(status_code=404, detail="Ejercicio no encontrado")

    db_tests = []
    for test in exercise.tests:
        db_tests.append(models.Test(code=test.code, expected_output=test.expected_output))

    db_exercise.name = exercise.name
    db_exercise.desc = exercise.desc
    db_exercise.instructions = exercise.instructions
    db_exercise.code = exercise.code
    db_exercise.difficulty = exercise.difficulty
    db_exercise.tags = all_tags
    db_exercise.tests = db_tests
        
    db.commit()
    db.refresh(db_exercise)

    remove_unused_tags(db)
    remove_unused_tests(db)
    
    return db_exercise

@router.delete("/{exercise_id}", response_model=exercise.ExerciseOutput)
def delete_exercise(exercise_id: int, db: Session = Depends(get_db), user=Depends(get_current_user)):

    if not user:
        raise HTTPException(status_code=401, detail="Usuario no logueado")
    
    db_user = db.query(models.User).filter(models.User.sub == user["sub"]).first()
    if not db_user:
        raise HTTPException(status_code=404, detail="Usuario no encontrado")
    
    if not db_user.is_admin:
        raise HTTPException(status_code=401, detail="El usuario no es administrador")

    db_exercise = db.query(models.Exercise).filter(models.Exercise.id == exercise_id).first()
    if not db_exercise:
        raise HTTPException(status_code=404, detail="Ejercicio no encontrado")
    db.delete(db_exercise)
    db.commit()

    remove_unused_tags(db)
    remove_unused_tests(db)

    return exercise.ExerciseOutput(id=db_exercise.id, name=db_exercise.name)