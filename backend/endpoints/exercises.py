from fastapi import APIRouter, Depends, HTTPException
from schemas import exercise, admin
from db.database import get_db, create_nonexistent_tags, remove_unused_tags, remove_unused_tests
from typing import List
from sqlalchemy.orm import Session
from endpoints.auth import get_current_user
import models

router = APIRouter()

@router.post("/", response_model=admin.ExerciseAdminOutput)
def create_exercise(exercise_input: exercise.ExerciseInput, db: Session = Depends(get_db), user=Depends(get_current_user)):
    if not user:
        raise HTTPException(status_code=401, detail="Usuario no logueado")
    
    db_user = db.query(models.User).filter(models.User.sub == user["sub"]).first()
    if not db_user:
        raise HTTPException(status_code=404, detail="Usuario no encontrado")
    
    if not db_user.is_admin:
        raise HTTPException(status_code=401, detail="El usuario no es administrador")

    # Es posible que los tags introducidos en el ejercicio no existan
    # Por ello, tenemos que comprobar si existen o no, y si no existen, crearlos
    all_tags = create_nonexistent_tags(exercise_input.tags, db)

    # Ahora sí que podemos añadir el ejercicio
    db_exercise = models.Exercise(
        name=exercise_input.name,
        desc=exercise_input.desc,
        instructions=exercise_input.instructions,
        examples=exercise_input.examples,
        language=exercise_input.language,
        difficulty=exercise_input.difficulty,
        code=exercise_input.code,
        tags=all_tags
    )
    
    db_tests = []
    for test in exercise_input.tests:
        db_tests.append(models.Test(code=test.code, expected_output=test.expected_output, hidden=test.hidden))

    db_exercise.tests = db_tests

    db.add(db_exercise)
    db.commit()
    db.refresh(db_exercise)

    exercise_output = admin.ExerciseAdminOutput(
        id=db_exercise.id, 
        name=db_exercise.name,
        desc=db_exercise.desc,
        tags=all_tags,
        instructions=db_exercise.instructions,
        examples=db_exercise.examples,
        difficulty=db_exercise.difficulty,
        language=db_exercise.language,
        code=db_exercise.code,
        tests=db_tests,
        completions=db_exercise.completions,
        attempts=db_exercise.attempts, 
    )

    return exercise_output

@router.get("/", response_model=List[exercise.ExerciseDetailOutput])
def read_exercises(language: str = None, db: Session = Depends(get_db)):
    db_exercises = []
    if language:
        db_exercises = db.query(models.Exercise).filter(models.Exercise.language == language).all()
    else:
        db_exercises = db.query(models.Exercise).all()

    exercises_output = []
    for db_exercise in db_exercises:
        hidden_test_count = db.query(models.Test).filter(models.Test.hidden == True and models.Test.exercise_id == db_exercise.id).count()
        db_visible_tests = db.query(models.Test).filter(models.Test.hidden == False and models.Test.exercise_id == db_exercise.id).all()
        exercise_output = exercise.ExerciseDetailOutput(
            id=db_exercise.id, 
            name=db_exercise.name,
            desc=db_exercise.desc,
            tags=db_exercise.tags,
            instructions=db_exercise.instructions,
            examples=db_exercise.examples,
            difficulty=db_exercise.difficulty,
            language=db_exercise.language,
            code=db_exercise.code,
            tests=db_visible_tests,
            hidden_test_count=hidden_test_count,
            completions=db_exercise.completions,
            attempts=db_exercise.attempts,
        )

        exercises_output.append(exercise_output)

    return exercises_output

@router.get("/{exercise_id}", response_model=exercise.ExerciseDetailOutput)
def read_exercise(exercise_id: int, db: Session = Depends(get_db)):
    db_exercise = db.query(models.Exercise).filter(models.Exercise.id == exercise_id).first()
    if not db_exercise:
        raise HTTPException(status_code=404, detail="Ejercicio no encontrado")
    
    hidden_test_count = db.query(models.Test).filter(models.Test.hidden == True, models.Test.exercise_id == exercise_id).count()
    db_visible_tests = db.query(models.Test).filter(models.Test.hidden == False, models.Test.exercise_id == exercise_id).all()
    exercise_output = exercise.ExerciseDetailOutput(
        id=db_exercise.id, 
        name=db_exercise.name,
        desc=db_exercise.desc,
        tags=db_exercise.tags,
        instructions=db_exercise.instructions,
        examples=db_exercise.examples,
        difficulty=db_exercise.difficulty,
        language=db_exercise.language,
        code=db_exercise.code,
        tests=db_visible_tests,
        hidden_test_count=hidden_test_count,
        completions=db_exercise.completions,
        attempts=db_exercise.attempts,
    )

    return exercise_output

@router.put("/{exercise_id}", response_model=admin.ExerciseAdminOutput)
def update_exercise(exercise_id: int, exercise_input: exercise.ExerciseInput, db: Session = Depends(get_db), user=Depends(get_current_user)):

    if not user:
        raise HTTPException(status_code=401, detail="Usuario no logueado")
    
    db_user = db.query(models.User).filter(models.User.sub == user["sub"]).first()
    if not db_user:
        raise HTTPException(status_code=404, detail="Usuario no encontrado")
    
    if not db_user.is_admin:
        raise HTTPException(status_code=401, detail="El usuario no es administrador")

    # Al igual que en create_exercise, tenemos que añadir aquellas tags inexistentes en la BD
    all_tags = create_nonexistent_tags(exercise_input.tags, db)
    db_exercise = db.query(models.Exercise).filter(models.Exercise.id == exercise_id).first()

    if not db_exercise:
        raise HTTPException(status_code=404, detail="Ejercicio no encontrado")

    db_tests = []
    for test in exercise_input.tests:
        db_tests.append(models.Test(code=test.code, expected_output=test.expected_output, hidden=test.hidden))

    db_exercise.tests = db_tests
    db_exercise.name = exercise_input.name
    db_exercise.desc = exercise_input.desc
    db_exercise.instructions = exercise_input.instructions
    db_exercise.code = exercise_input.code
    db_exercise.difficulty = exercise_input.difficulty
    db_exercise.tags = all_tags
    db_exercise.examples = exercise_input.examples
    db_exercise.language = exercise_input.language
        
    db.commit()
    db.refresh(db_exercise)

    remove_unused_tags(db)
    remove_unused_tests(db)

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
        completions=db_exercise.completions,
        attempts=db_exercise.attempts,
    )
    
    return exercise_output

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
