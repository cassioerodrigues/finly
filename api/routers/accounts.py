from datetime import datetime, timezone
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from database import get_db
import models, schemas

router = APIRouter(prefix="/api/accounts", tags=["accounts"])
USER_ID = 1


@router.get("", response_model=schemas.Response[list[schemas.AccountOut]])
def list_accounts(db: Session = Depends(get_db)):
    rows = db.query(models.Account).filter(models.Account.user_id == USER_ID).all()
    return {"data": rows, "error": None}


@router.post("", response_model=schemas.Response[schemas.AccountOut], status_code=201)
def create_account(body: schemas.AccountCreate, db: Session = Depends(get_db)):
    acc = models.Account(
        **body.model_dump(),
        user_id=USER_ID,
        created_at=datetime.now(timezone.utc).isoformat(),
    )
    db.add(acc)
    db.commit()
    db.refresh(acc)
    return {"data": acc, "error": None}


@router.get("/{id}", response_model=schemas.Response[schemas.AccountOut])
def get_account(id: str, db: Session = Depends(get_db)):
    acc = db.query(models.Account).filter(models.Account.id == id, models.Account.user_id == USER_ID).first()
    if not acc:
        raise HTTPException(status_code=404, detail="Account not found")
    return {"data": acc, "error": None}


@router.put("/{id}", response_model=schemas.Response[schemas.AccountOut])
def update_account(id: str, body: schemas.AccountUpdate, db: Session = Depends(get_db)):
    acc = db.query(models.Account).filter(models.Account.id == id, models.Account.user_id == USER_ID).first()
    if not acc:
        raise HTTPException(status_code=404, detail="Account not found")
    for k, v in body.model_dump(exclude_none=True).items():
        setattr(acc, k, v)
    db.commit()
    db.refresh(acc)
    return {"data": acc, "error": None}


@router.delete("/{id}", response_model=schemas.Response[None])
def delete_account(id: str, db: Session = Depends(get_db)):
    acc = db.query(models.Account).filter(models.Account.id == id, models.Account.user_id == USER_ID).first()
    if not acc:
        raise HTTPException(status_code=404, detail="Account not found")
    db.delete(acc)
    db.commit()
    return {"data": None, "error": None}
