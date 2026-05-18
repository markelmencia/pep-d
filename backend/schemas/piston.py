from pydantic import BaseModel, ConfigDict
from typing import List

class PistonInput(BaseModel):
    code: str
    exercise_id: int

class PistonCodeOutput(BaseModel):
    status: int
    stdout: str
    stderr: str
    message: str
    model_config = ConfigDict(from_attributes=True)

class PistonTestOutput(BaseModel):
    passed: bool
    test_code: str
    expected_output: str
    actual_output: str
    model_config = ConfigDict(from_attributes=True)
    
class PistonCheckOutput(BaseModel):
    completed: bool
    hidden_tests_passed: int 
    tests: List[PistonTestOutput]
    model_config = ConfigDict(from_attributes=True)