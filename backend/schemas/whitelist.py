from pydantic import BaseModel
from typing import List


class WhitelistEntryInput(BaseModel):
    email: str
    
class WhitelistOutput(BaseModel):
    entries: List[str]