from pydantic import BaseModel, ConfigDict
from typing import List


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