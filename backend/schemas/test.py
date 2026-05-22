from pydantic import BaseModel, ConfigDict

class TestInput(BaseModel):
    code: str
    expected_output: str
    hidden: bool

class TestOutput(BaseModel):
    id: int
    code: str
    expected_output: str
    hidden: bool
    model_config = ConfigDict(from_attributes=True)