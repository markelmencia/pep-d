from pydantic import BaseModel, ConfigDict

class TagInput(BaseModel):
    code: str
    expected_output: str

class TagOutput(BaseModel):
    id: int
    code: str
    expected_output: str
