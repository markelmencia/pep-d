from pydantic import BaseModel, ConfigDict

class TagInput(BaseModel):
    name: str

class TagOutput(BaseModel):
    id: int
    name: str
    model_config = ConfigDict(from_attributes=True)