from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session
from schemas import whitelist, attempt
from db.database import get_db
from endpoints.auth import get_current_user
from typing import List
from psycopg2 import errors
import models

router = APIRouter()

@router.get("/whitelist", response_model=whitelist.WhitelistOutput)
def read_whitelist(db: Session = Depends(get_db), admin=Depends(get_current_user)):
    db_admin = db.query(models.User).filter(models.User.sub == admin["sub"]).first()

    if not db_admin:
        raise HTTPException(status_code=401, detail="Usuario no logueado")
    
    if not db_admin.is_admin:
        raise HTTPException(status_code=401, detail="Operación no permitida")

    db_whitelist = db.query(models.WhitelistEntry).all()
    whitelist = {"entries": []}

    for entry in db_whitelist:
        whitelist["entries"].append(entry.email)
    
    return whitelist

@router.post("/whitelist")
def create_entry(entry: whitelist.WhitelistEntryInput, db: Session = Depends(get_db), admin=Depends(get_current_user)):
    db_admin = db.query(models.User).filter(models.User.sub == admin["sub"]).first()

    if not db_admin:
        raise HTTPException(status_code=401, detail="Usuario no logueado")
    
    if not db_admin.is_admin:
        raise HTTPException(status_code=401, detail="Operación no permitida")
    
    # TODO: regex

    db_user = db.query(models.User).filter(models.User.email == entry.email).first()
    if db_user:
        db_user.is_admin = True
        db.add(db_user)
    
    db_entry = models.WhitelistEntry(email=entry.email)
    db.add(db_entry)
    db.commit()

    return {"message": "ok"}

@router.delete("/whitelist/{email}")
def delete_entry(email: str, db: Session = Depends(get_db), admin=Depends(get_current_user)):
    db_admin = db.query(models.User).filter(models.User.sub == admin["sub"]).first()

    if not db_admin:
        raise HTTPException(status_code=401, detail="Usuario no logueado")
    
    if not db_admin.is_admin:
        raise HTTPException(status_code=401, detail="Operación no permitida")
    
    db_user = db.query(models.User).filter(models.User.email == email).first()
    if db_user:
        db_user.is_admin = False
        db.add(db_user)

    db_entry = db.query(models.WhitelistEntry).filter(models.WhitelistEntry.email == email).first()
    if db_entry:
        db.delete(db_entry)
        db.commit()

    return {"message": "ok"}
    