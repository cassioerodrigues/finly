import uuid
from datetime import datetime, timezone
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from database import get_db
import models, schemas

router = APIRouter(prefix="/api/transfers", tags=["transfers"])
USER_ID = 1


@router.post("", response_model=schemas.Response[schemas.TransferOut], status_code=201)
def create_transfer(body: schemas.TransferCreate, db: Session = Depends(get_db)):
    from_acc = db.query(models.Account).filter(models.Account.id == body.from_account_id, models.Account.user_id == USER_ID).first()
    to_acc = db.query(models.Account).filter(models.Account.id == body.to_account_id, models.Account.user_id == USER_ID).first()
    if not from_acc or not to_acc:
        raise HTTPException(status_code=404, detail="Account not found")

    now = datetime.now(timezone.utc).isoformat()
    desc = body.desc or "Transferência"
    cat = db.query(models.Category).filter(models.Category.key == "transferencia", models.Category.user_id == USER_ID).first()
    cat_id = cat.id if cat else None

    tx_from = models.Transaction(
        id=f"txf-{uuid.uuid4().hex[:8]}",
        user_id=USER_ID, date=body.date, time=body.time or "",
        desc=desc, category_id=cat_id,
        account_id=body.from_account_id,
        amount=-abs(body.amount), method="PIX",
        transfer_to=body.to_account_id,
        created_at=now,
    )
    tx_to = models.Transaction(
        id=f"txt-{uuid.uuid4().hex[:8]}",
        user_id=USER_ID, date=body.date, time=body.time or "",
        desc=desc, category_id=cat_id,
        account_id=body.to_account_id,
        amount=abs(body.amount), method="PIX",
        created_at=now,
    )
    transfer = models.Transfer(
        user_id=USER_ID,
        from_account_id=body.from_account_id,
        to_account_id=body.to_account_id,
        amount=body.amount, date=body.date,
        transaction_id=tx_from.id, created_at=now,
    )
    from_acc.balance -= abs(body.amount)
    to_acc.balance += abs(body.amount)
    db.add_all([tx_from, tx_to, transfer])
    db.commit()
    db.refresh(transfer)
    return {"data": transfer, "error": None}
