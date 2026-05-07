from pydantic import BaseModel, ConfigDict
from typing import List
from schemas import exercise
import datetime

class AttemptOutput(BaseModel):
    id: int
    exercise: exercise.ExerciseDetailOutput
    user_id: int
    code: str
    passes: bool
    date: datetime.datetime
    model_config = ConfigDict(from_attributes=True)

class UserAttemptOutput(BaseModel):
    id: int
    attempts: List[AttemptOutput]
    model_config = ConfigDict(from_attributes=True)