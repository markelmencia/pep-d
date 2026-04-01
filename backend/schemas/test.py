from pydantic import BaseModel, ConfigDict

class TestInput(BaseModel):
    code: str
    expected_output: str

class TestOutput(BaseModel):
    id: int
    code: str
    expected_output: str
    model_config = ConfigDict(from_attributes=True)