from fastapi import APIRouter, Depends, HTTPException
from schemas import piston
from sqlalchemy.orm import Session
from db.database import get_db
from endpoints.auth import get_current_user
import datetime
import httpx
import models


PISTON_API = "http://localhost:2000/api/v2/execute"

# TODO: pruebas de seguridad desde el cliente

router = APIRouter()

async def execute_test(test, test_code, name):
    # Inyectamos en el código recibido la llamada a la función programada
    code_json = {
        "language": "python",
        "version": "3.9.1",
        "files": [
            {
                "name": name,
                "content": test_code
            }
        ]
    }

    async with httpx.AsyncClient() as client:
        response = await client.post(PISTON_API, json=code_json)
        response_json = response.json()["run"]

        # Comprobamos si la salida está por stdout o stderr
        actual_output = response_json["stdout"].strip()
        if response_json["code"] != 0:
            actual_output = response_json["stderr"].strip()

        # Comprobamos si el test pasa o no
        passed = False
        if response_json["stdout"].strip() == test.expected_output:
            passed = True

        test_output = piston.PistonTestOutput(
            passed=passed,
            test_code=test.code,
            expected_output=test.expected_output,
            actual_output=actual_output
        )

        return test_output

@router.post("/runcode", response_model=piston.PistonCodeOutput)
async def run_code(piston_input: piston.PistonInput, db: Session = Depends(get_db)):

    exercise = db.query(models.Exercise).filter(models.Exercise.id == piston_input.exercise_id).first()
    if not exercise:
        raise HTTPException(status_code=404, detail="Ejercicio no encontrado")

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
        piston_output = piston.PistonCodeOutput(
            status=-1 if response_json["code"] is None else response_json["code"],
            stdout=response_json["stdout"],
            stderr=response_json["stderr"],
            message=response_json["message"] if response_json["message"] else ""
        )

        return piston_output

# TODO: Testea el signaling (enviar código que no termina de ejecutar... etc)
# TODO: Considerar aumentar el tiempo de ejecución, stdout...
@router.post("/checkexercise", response_model=piston.PistonCheckOutput)
async def check_exercise(piston_input: piston.PistonInput, user=Depends(get_current_user), db: Session = Depends(get_db)):
    db_exercise = db.query(models.Exercise).filter(models.Exercise.id == piston_input.exercise_id).first()
    if not db_exercise:
        raise HTTPException(status_code=404, detail="Ejercicio no encontrado")

    piston_output = piston.PistonCheckOutput(completed=True, tests=[], hidden_tests_passed=0)
    for test in db_exercise.tests:
        # Inyectamos en el código recibido la llamada a la función programada
        test_code = piston_input.code + "\n" + test.code
        test_output = await execute_test(test, test_code, db_exercise.name + ".py")

        if not test_output.passed:
            piston_output.completed = False

        piston_output.tests.append(test_output)

    for hidden_test in db_exercise.hidden_tests:
        hidden_test_code = piston_input.code + "\n" + hidden_test.code
        hidden_test_output = await execute_test(hidden_test, hidden_test_code, db_exercise.name + ".py")

        if not hidden_test_output.passed:
            piston_output.completed = False
        else:
            piston_output.hidden_tests_passed += 1

    if user:
        db_user = db.query(models.User).filter(models.User.sub == user["sub"]).first()
        if not db_user:
            raise HTTPException(status_code=404, detail="Usuario no encontrado")
        
        db_attempt = models.Attempt(
            exercise_id = db_exercise.id,
            user_id = db_user.id,
            code = piston_input.code,
            passes = piston_output.completed,
            date = datetime.datetime.now()
        )
        
        db_user.attempts.append(db_attempt)

        if piston_output.completed:
            found = False
            for completion in db_exercise.completions:
                if completion.user == db_user:
                    found = True
                    break
            
            if not found:
                db_completion = models.Completion(
                    exercise_id = db_exercise.id,
                    user_id = db_user.id,
                    date = datetime.datetime.now()
                )
                db.add(db_completion)
        
        db.commit()

    return piston_output
