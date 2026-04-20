import json
from datetime import datetime, timezone
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from database import get_db
import models, schemas

router = APIRouter(prefix="/api/transactions", tags=["transactions"])
USER_ID = 1


def _sync_balance(db: Session, tx: models.Transaction, sign: int):
    """Apply (sign=1) or reverse (sign=-1) a transaction's balance effect."""
    if tx.account_id:
        acc = db.query(models.Account).filter(models.Account.id == tx.account_id).first()
        if acc:
            acc.balance += sign * tx.amount
    if tx.card_id and tx.amount < 0:
        card = db.query(models.Card).filter(models.Card.id == tx.card_id).first()
        if card:
            card.used += sign * abs(tx.amount)


@router.get("", response_model=schemas.Response[list[schemas.TransactionOut]])
def list_transactions(
    account_id: str | None = None,
    card_id: str | None = None,
    category_id: int | None = None,
    month: str | None = None,
    limit: int = 100,
    offset: int = 0,
    db: Session = Depends(get_db),
):
    q = db.query(models.Transaction).filter(models.Transaction.user_id == USER_ID)
    if account_id:
        q = q.filter(models.Transaction.account_id == account_id)
    if card_id:
        q = q.filter(models.Transaction.card_id == card_id)
    if category_id:
        q = q.filter(models.Transaction.category_id == category_id)
    if month:
        q = q.filter(models.Transaction.date.startswith(month))
    rows = q.order_by(models.Transaction.date.desc(), models.Transaction.time.desc()).offset(offset).limit(limit).all()
    return {"data": rows, "error": None}


@router.post("", response_model=schemas.Response[schemas.TransactionOut], status_code=201)
def create_transaction(body: schemas.TransactionCreate, db: Session = Depends(get_db)):
    data = body.model_dump()
    data["tags"] = json.dumps(data["tags"]) if data.get("tags") else None
    tx = models.Transaction(**data, user_id=USER_ID, created_at=datetime.now(timezone.utc).isoformat())
    _sync_balance(db, tx, sign=1)
    db.add(tx)
    db.commit()
    db.refresh(tx)
    return {"data": tx, "error": None}


@router.get("/{id}", response_model=schemas.Response[schemas.TransactionOut])
def get_transaction(id: str, db: Session = Depends(get_db)):
    tx = db.query(models.Transaction).filter(models.Transaction.id == id, models.Transaction.user_id == USER_ID).first()
    if not tx:
        raise HTTPException(status_code=404, detail="Transaction not found")
    return {"data": tx, "error": None}


@router.put("/{id}", response_model=schemas.Response[schemas.TransactionOut])
def update_transaction(id: str, body: schemas.TransactionUpdate, db: Session = Depends(get_db)):
    tx = db.query(models.Transaction).filter(models.Transaction.id == id, models.Transaction.user_id == USER_ID).first()
    if not tx:
        raise HTTPException(status_code=404, detail="Transaction not found")
    _sync_balance(db, tx, sign=-1)
    updates = body.model_dump(exclude_none=True)
    if "tags" in updates:
        updates["tags"] = json.dumps(updates["tags"])
    for k, v in updates.items():
        setattr(tx, k, v)
    _sync_balance(db, tx, sign=1)
    db.commit()
    db.refresh(tx)
    return {"data": tx, "error": None}


@router.delete("/{id}", response_model=schemas.Response[None])
def delete_transaction(id: str, db: Session = Depends(get_db)):
    tx = db.query(models.Transaction).filter(models.Transaction.id == id, models.Transaction.user_id == USER_ID).first()
    if not tx:
        raise HTTPException(status_code=404, detail="Transaction not found")
    _sync_balance(db, tx, sign=-1)
    db.delete(tx)
    db.commit()
    return {"data": None, "error": None}
