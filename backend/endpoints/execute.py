from fastapi import APIRouter, Depends, HTTPException
from schemas import piston
from sqlalchemy.orm import Session
from db.database import get_db
import httpx
import models

PISTON_API = "http://localhost:2000/api/v2/execute"

router = APIRouter()

@router.post("/runcode", response_model=piston.PistonCodeOutput)
async def run_code(piston_input: piston.PistonInput, db: Session = Depends(get_db)):

    exercise = db.query(models.Exercise).filter(models.Exercise.id == piston_input.exercise_id).first()
    if not exercise:
        raise HTTPException(status_code=404, detail="exercise not found")

    code_json = {
        "language": "python",
        "version": "3.9.1",
        "files": [
            {
                "name": exercise.name + ".py",
                "content": piston_input.code
            }
        ]
    }

    async with httpx.AsyncClient() as client:
        response = await client.post(PISTON_API, json=code_json)
        response_json = response.json()["run"]
        print(response_json)

        piston_output = piston.PistonOutput(
            status=response_json["code"],
            stdout=response_json["stdout"],
            stderr=response_json["stderr"],
            message=response_json["message"] if response_json["message"] else ""
        )

        return piston_output
