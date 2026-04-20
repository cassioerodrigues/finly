from datetime import datetime, timezone
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from database import get_db
import models, schemas

router = APIRouter(prefix="/api/cards", tags=["cards"])
USER_ID = 1


@router.get("", response_model=schemas.Response[list[schemas.CardOut]])
def list_cards(db: Session = Depends(get_db)):
    rows = db.query(models.Card).filter(models.Card.user_id == USER_ID).all()
    return {"data": rows, "error": None}


@router.post("", response_model=schemas.Response[schemas.CardOut], status_code=201)
def create_card(body: schemas.CardCreate, db: Session = Depends(get_db)):
    card = models.Card(
        **body.model_dump(),
        user_id=USER_ID,
        created_at=datetime.now(timezone.utc).isoformat(),
    )
    db.add(card)
    db.commit()
    db.refresh(card)
    return {"data": card, "error": None}


@router.get("/{id}", response_model=schemas.Response[schemas.CardOut])
def get_card(id: str, db: Session = Depends(get_db)):
    card = db.query(models.Card).filter(models.Card.id == id, models.Card.user_id == USER_ID).first()
    if not card:
        raise HTTPException(status_code=404, detail="Card not found")
    return {"data": card, "error": None}


@router.put("/{id}", response_model=schemas.Response[schemas.CardOut])
def update_card(id: str, body: schemas.CardUpdate, db: Session = Depends(get_db)):
    card = db.query(models.Card).filter(models.Card.id == id, models.Card.user_id == USER_ID).first()
    if not card:
        raise HTTPException(status_code=404, detail="Card not found")
    for k, v in body.model_dump(exclude_none=True).items():
        setattr(card, k, v)
    db.commit()
    db.refresh(card)
    return {"data": card, "error": None}


@router.delete("/{id}", response_model=schemas.Response[None])
def delete_card(id: str, db: Session = Depends(get_db)):
    card = db.query(models.Card).filter(models.Card.id == id, models.Card.user_id == USER_ID).first()
    if not card:
        raise HTTPException(status_code=404, detail="Card not found")
    db.delete(card)
    db.commit()
    return {"data": None, "error": None}
