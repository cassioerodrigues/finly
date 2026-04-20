from datetime import datetime, timezone
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from database import get_db
import models, schemas

router = APIRouter(prefix="/api/categories", tags=["categories"])
USER_ID = 1


@router.get("", response_model=schemas.Response[list[schemas.CategoryOut]])
def list_categories(db: Session = Depends(get_db)):
    rows = db.query(models.Category).filter(models.Category.user_id == USER_ID).all()
    return {"data": rows, "error": None}


@router.post("", response_model=schemas.Response[schemas.CategoryOut], status_code=201)
def create_category(body: schemas.CategoryCreate, db: Session = Depends(get_db)):
    cat = models.Category(
        **body.model_dump(),
        user_id=USER_ID,
        created_at=datetime.now(timezone.utc).isoformat(),
    )
    db.add(cat)
    db.commit()
    db.refresh(cat)
    return {"data": cat, "error": None}


@router.put("/{id}", response_model=schemas.Response[schemas.CategoryOut])
def update_category(id: int, body: schemas.CategoryUpdate, db: Session = Depends(get_db)):
    cat = db.query(models.Category).filter(models.Category.id == id, models.Category.user_id == USER_ID).first()
    if not cat:
        raise HTTPException(status_code=404, detail="Category not found")
    for k, v in body.model_dump(exclude_none=True).items():
        setattr(cat, k, v)
    db.commit()
    db.refresh(cat)
    return {"data": cat, "error": None}


@router.delete("/{id}", response_model=schemas.Response[None])
def delete_category(id: int, db: Session = Depends(get_db)):
    cat = db.query(models.Category).filter(models.Category.id == id, models.Category.user_id == USER_ID).first()
    if not cat:
        raise HTTPException(status_code=404, detail="Category not found")
    db.delete(cat)
    db.commit()
    return {"data": None, "error": None}
