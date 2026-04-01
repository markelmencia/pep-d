from pydantic import BaseModel, ConfigDict

class UserInput(BaseModel):
    name: str
    email: str
    password: str

class UserOutput(BaseModel):
    id: int
    name: str
    email: str
    is_admin: bool
    model_config = ConfigDict(from_attributes=True)