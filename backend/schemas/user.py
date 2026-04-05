from pydantic import BaseModel, ConfigDict

class UserInput(BaseModel):
    username: str
    password: str

class UserOutput(BaseModel):
    id: int
    username: str
    is_admin: bool
    model_config = ConfigDict(from_attributes=True)