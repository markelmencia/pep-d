from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from schemas import user
from db.database import get_db
from typing import List
import models

router = APIRouter()

@router.post("/", response_model=user.UserOutput)
def create_user(user: user.UserInput, db: Session = Depends(get_db)):
    db_user = models.User(**user.dict())
    db.add(db_user)
    db.commit()
    db.refresh(db_user)

    return db_user

@router.get("/", response_model=List[user.UserOutput])
def read_users(db: Session = Depends(get_db)):

    return db.query(models.User).all()

@router.get("/{user_id}", response_model=user.UserOutput)
def read_user(user_id: int, db: Session = Depends(get_db)):
    user = db.query(models.User).filter(models.User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")

    return user

@router.put("/{user_id}", response_model=user.UserOutput)
def update_user(user_id: int, user: user.UserInput, db: Session = Depends(get_db)):
    db_user = db.query(models.User).filter(models.User.id == user_id).first()
    if not db_user:
        raise HTTPException(status_code=404, detail="User not found")

    for key, value in user.dict().items():
        setattr(db_user, key, value)
        
    db.commit()
    db.refresh(db_user)
    
    return db_user

@router.delete("/{user_id}", response_model=user.UserOutput)
def delete_user(user_id: int, db: Session = Depends(get_db)):
    user = db.query(models.User).filter(models.User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    db.delete(user)
    db.commit()

    return user