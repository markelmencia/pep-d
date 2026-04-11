from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from schemas import tag
from db.database import get_db
from endpoints.auth import get_current_user
from typing import List
import models

router = APIRouter()

@router.get("/", response_model=List[tag.TagOutput])
def read_tags(db: Session = Depends(get_db)):

    return db.query(models.Tag).all()

@router.get("/{tag_id}", response_model=tag.TagOutput)
def read_tag(tag_id: int, db: Session = Depends(get_db)):
    tag = db.query(models.Tag).filter(models.Tag.id == tag_id).first()
    if not tag:
        raise HTTPException(status_code=404, detail="Tag no encontrada")

    return tag

@router.put("/{tag_id}", response_model=tag.TagOutput)
def update_tag(tag_id: int, tag: tag.TagInput, db: Session = Depends(get_db), user=Depends(get_current_user)):

    if not user:
        raise HTTPException(status_code=401, detail="Usuario no logueado")
    
    db_user = db.query(models.User).filter(models.User.sub == user["sub"]).first()
    if not db_user:
        raise HTTPException(status_code=404, detail="Usuario no encontrado")
    
    if not db_user.is_admin:
        raise HTTPException(status_code=401, detail="El usuario no es administrador")
    
    db_tag = db.query(models.Tag).filter(models.Tag.id == tag_id).first()
    if not db_tag:
        raise HTTPException(status_code=404, detail="Tag no encontrada")

    for key, value in tag.model_dump().items():
        setattr(db_tag, key, value)
        
    db.commit()
    db.refresh(db_tag)
    
    return db_tag

@router.delete("/{tag_id}", response_model=tag.TagOutput)
def delete_tag(tag_id: int, db: Session = Depends(get_db), user=Depends(get_current_user)):

    if not user:
        raise HTTPException(status_code=401, detail="Usuario no logueado")
    
    db_user = db.query(models.User).filter(models.User.sub == user["sub"]).first()
    if not db_user:
        raise HTTPException(status_code=404, detail="Usuario no encontrado")
    
    if not db_user.is_admin:
        raise HTTPException(status_code=401, detail="El usuario no es administrador")

    tag = db.query(models.Tag).filter(models.Tag.id == tag_id).first()
    if not tag:
        raise HTTPException(status_code=404, detail="Tag no encontrada")
    db.delete(tag)
    db.commit()

    return tag