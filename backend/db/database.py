from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker, Session
from dotenv import load_dotenv
from typing import List
import os
import models
import glob
import yaml

load_dotenv()
DATABASE_URL = os.getenv("DATABASE_URL", "postgresql://user:password@localhost:5432/mydb")

engine = create_engine(DATABASE_URL)
SessionLocal = sessionmaker(bind=engine, autocommit=False, autoflush=False)

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

# Crea los tags de la lista recibida que no están ya creados
def create_nonexistent_tags(tags: List[str], db: Session):
    # Busca todas las tags que ya existen
    existing_tag_instances = db.query(models.Tag).filter(models.Tag.name.in_(tags)).all()
    existing_tags = {tag.name for tag in existing_tag_instances}

    # De todas las tags proporcionadas, coge las que no están
    new_tag_names = set(tags) - existing_tags
    new_tag_instances = [models.Tag(name=name) for name in new_tag_names]

    # Añadimos las que no estaban
    db.add_all(new_tag_instances)

    # Devuelve las tags en forma de diccionario
    return existing_tag_instances+new_tag_instances

# Elimina aquellas tags que no están asociadas a ningún ejercicio
def remove_unused_tags(db: Session):
    unused_tags = db.query(models.Tag).filter(~models.Tag.exercises.any()).all()
    for tag in unused_tags:
        db.delete(tag)
    db.commit()

# Elimina aquellos test que no están asociadas a ningún ejercicio
def remove_unused_tests(db: Session):
    unused_tests = db.query(models.Test).filter(~models.Test.exercise.has()).all()
    for test in unused_tests:
        db.delete(test)
    db.commit()

# Lee el directorio exercises/ y añade cada ejercicio a la base de datos
def load_exercise_files(dir: str, db: Session):
    files = glob.glob(dir + "/*.yml")
    for file in files:
        with open(file) as f:
            data = yaml.safe_load(f)
        
        db_tests = []
        for test in data["tests"].keys():
            db_tests.append(models.Test(code=test, expected_output=data["tests"][test]))

        db_hidden_tests = []
        if "hidden_tests" in data:
            hidden_tests = data["hidden_tests"]
            for test in hidden_tests.keys():
                db_hidden_tests.append(models.Test(code=test, expected_output=hidden_tests[test]))

        exercise = models.Exercise(
            name=data["name"],
            desc=data["desc"],
            instructions=data["instructions"],
            examples=data["examples"],
            code=data["code"],
            language=data["language"],
            difficulty=models.Difficulty(data["difficulty"]),
            tags=create_nonexistent_tags(data["tags"], db),
            tests=db_tests,
            hidden_tests=db_hidden_tests
        )

        db.add(exercise)
        db.commit()