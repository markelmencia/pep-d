from pydantic import BaseModel, ConfigDict
from typing import List
from schemas import tag, completion, exercise, test


class WhitelistEntryInput(BaseModel):
    email: str
    
class WhitelistOutput(BaseModel):
    entries: List[str]
    model_config = ConfigDict(from_attributes=True)

class AsignationOutput(BaseModel):
    id: int
    exercise_id: int
    admin_id: int
    model_config = ConfigDict(from_attributes=True)

class ExerciseAdminOutput(BaseModel):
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
    hidden_tests: List[test.TestOutput]
    completions: List[completion.CompletionUserOutput]
    attempts: List[exercise.SimplifiedAttemptOutput]
    model_config = ConfigDict(from_attributes=True)
