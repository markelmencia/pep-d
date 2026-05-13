from pydantic import BaseModel, ConfigDict
from typing import List
from schemas import completion
import datetime


class UserInput(BaseModel):
    username: str
    
class UserOutput(BaseModel):
    id: int
    username: str
    model_config = ConfigDict(from_attributes=True)

class UserDetailOutput(BaseModel):
    id: int
    username: str
    email: str
    is_admin: bool
    is_opendeusto: bool
    completions: List[completion.CompletionExerciseOutput]
    points: int
    join_date: datetime.datetime
    total_attempts: int
    model_config = ConfigDict(from_attributes=True)