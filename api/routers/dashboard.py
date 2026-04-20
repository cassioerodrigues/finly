from collections import defaultdict
from datetime import datetime, timezone
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from database import get_db
import models, schemas

router = APIRouter(prefix="/api/dashboard", tags=["dashboard"])
USER_ID = 1


@router.get("", response_model=schemas.Response[schemas.DashboardOut])
def get_dashboard(month: str | None = None, db: Session = Depends(get_db)):
    if not month:
        month = datetime.now(timezone.utc).strftime("%Y-%m")

    accounts = db.query(models.Account).filter(models.Account.user_id == USER_ID).all()
    total_balance = sum(a.balance for a in accounts)

    txs = (
        db.query(models.Transaction)
        .filter(models.Transaction.user_id == USER_ID, models.Transaction.date.startswith(month))
        .all()
    )
    income = sum(t.amount for t in txs if t.amount > 0)
    expenses = sum(abs(t.amount) for t in txs if t.amount < 0)

    spend_map: dict[int, float] = defaultdict(float)
    for t in txs:
        if t.amount < 0 and t.category_id:
            spend_map[t.category_id] += abs(t.amount)

    cat_rows = db.query(models.Category).filter(models.Category.id.in_(spend_map.keys())).all()
    cat_label = {c.id: c.label for c in cat_rows}
    by_category = [
        schemas.CategorySpend(category_id=cid, label=cat_label.get(cid, ""), amount=round(amt, 2))
        for cid, amt in sorted(spend_map.items(), key=lambda x: -x[1])
    ]

    cards = db.query(models.Card).filter(models.Card.user_id == USER_ID).all()
    card_usage = [schemas.CardUsage(id=c.id, name=c.name, used=c.used, limit=c.limit) for c in cards]

    return {
        "data": schemas.DashboardOut(
            month=month,
            total_balance=round(total_balance, 2),
            income=round(income, 2),
            expenses=round(expenses, 2),
            by_category=by_category,
            cards=card_usage,
        ),
        "error": None,
    }
