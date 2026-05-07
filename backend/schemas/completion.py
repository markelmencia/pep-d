from pydantic import BaseModel, ConfigDict
from typing import List
from schemas import tag
import datetime

# NOTA: copia de UserOutput en user.py, 
# para evitar un import circular.
# Muy probablemente hay mejores formas de solucionar esto
class UserOutput(BaseModel):
    id: int
    username: str
    model_config = ConfigDict(from_attributes=True)

# Lo mismo con esta
# TODO: mejora esto
class ExerciseOutput(BaseModel):
    id: int
    name: str
    desc: str
    difficulty: str
    language: str
    tags: List[tag.TagOutput]
    model_config = ConfigDict(from_attributes=True)

class CompletionUserOutput(BaseModel):
    id: int
    exercise_id: int
    user: UserOutput
    date: datetime.datetime
    model_config = ConfigDict(from_attributes=True)

class CompletionExerciseOutput(BaseModel):
    id: int
    user_id: int
    exercise: ExerciseOutput
    date: datetime.datetime
    model_config = ConfigDict(from_attributes=True)
