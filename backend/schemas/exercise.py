from pydantic import BaseModel, ConfigDict
from typing import List, Optional
from schemas import tag, test, completion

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
    desc: str
    tags: List[tag.TagOutput]
    instructions: str
    examples: str
    difficulty: str
    language: str
    code: str
    tests: List[test.TestOutput]
    completions: List[completion.CompletionUserOutput]
    model_config = ConfigDict(from_attributes=True)
