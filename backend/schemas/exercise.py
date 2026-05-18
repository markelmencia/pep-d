from pydantic import BaseModel, ConfigDict
from typing import List, Optional
from schemas import tag, test, completion
import datetime

class ExerciseInput(BaseModel):
    name: str
    desc: str
    tags: Optional[List[str]] = []
    instructions: str
    examples: str
    difficulty: str
    language: str
    code: str
    tests: List[test.TestInput]

class ExerciseOutput(BaseModel):
    id: int
    name: str

class SimplifiedAttemptOutput(BaseModel):
    id: int
    exercise_id: int
    user_id: int
    code: str
    passes: bool
    date: datetime.datetime
    model_config = ConfigDict(from_attributes=True)

class ExerciseDetailOutput(BaseModel):
    id: int
    name: str
    desc: str
    tags: List[tag.TagOutput]
    instructions: str
    examples: str
    difficulty: str
    language: str
    code: str
    tests: List[test.TestOutput]
    hidden_test_count: int
    completions: List[completion.CompletionUserOutput]
    attempts: List[SimplifiedAttemptOutput]
    model_config = ConfigDict(from_attributes=True)
