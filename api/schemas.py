from __future__ import annotations
import json
from typing import Generic, Optional, TypeVar
from pydantic import BaseModel, ConfigDict, field_validator

T = TypeVar("T")


class Response(BaseModel, Generic[T]):
    data: Optional[T] = None
    error: Optional[str] = None


# ── Accounts ──────────────────────────────────────────────

class AccountCreate(BaseModel):
    id: str
    name: str
    bank: str
    type: str
    balance: float = 0.0
    color: str | None = None
    last4: str | None = None
    open_banking: bool = False
    shared: bool = False


class AccountUpdate(BaseModel):
    name: str | None = None
    bank: str | None = None
    type: str | None = None
    balance: float | None = None
    color: str | None = None
    last4: str | None = None
    open_banking: bool | None = None
    shared: bool | None = None


class AccountOut(BaseModel):
    id: str
    user_id: int
    name: str
    bank: str
    type: str
    balance: float
    color: str | None
    last4: str | None
    open_banking: bool
    shared: bool
    created_at: str
    model_config = ConfigDict(from_attributes=True)


# ── Cards ─────────────────────────────────────────────────

class CardCreate(BaseModel):
    id: str
    name: str
    last4: str | None = None
    brand: str | None = None
    limit: float = 0.0
    used: float = 0.0
    closing_day: int | None = None
    due_day: int | None = None
    color: str | None = None


class CardUpdate(BaseModel):
    name: str | None = None
    last4: str | None = None
    brand: str | None = None
    limit: float | None = None
    used: float | None = None
    closing_day: int | None = None
    due_day: int | None = None
    color: str | None = None


class CardOut(BaseModel):
    id: str
    user_id: int
    name: str
    last4: str | None
    brand: str | None
    limit: float
    used: float
    closing_day: int | None
    due_day: int | None
    color: str | None
    created_at: str
    model_config = ConfigDict(from_attributes=True)


# ── Categories ────────────────────────────────────────────

class CategoryCreate(BaseModel):
    key: str
    label: str
    kind: str
    icon: str | None = None
    parent_id: int | None = None


class CategoryUpdate(BaseModel):
    key: str | None = None
    label: str | None = None
    kind: str | None = None
    icon: str | None = None
    parent_id: int | None = None


class CategoryOut(BaseModel):
    id: int
    user_id: int
    key: str
    label: str
    kind: str
    icon: str | None
    parent_id: int | None
    created_at: str
    model_config = ConfigDict(from_attributes=True)


# ── Transactions ──────────────────────────────────────────

class TransactionCreate(BaseModel):
    id: str
    date: str
    time: str | None = None
    desc: str
    category_id: int | None = None
    account_id: str | None = None
    card_id: str | None = None
    amount: float
    method: str | None = None
    installments: str | None = None
    recurring: bool = False
    tags: list[str] | None = None
    transfer_to: str | None = None


class TransactionUpdate(BaseModel):
    date: str | None = None
    time: str | None = None
    desc: str | None = None
    category_id: int | None = None
    account_id: str | None = None
    card_id: str | None = None
    amount: float | None = None
    method: str | None = None
    installments: str | None = None
    recurring: bool | None = None
    tags: list[str] | None = None
    transfer_to: str | None = None


class TransactionOut(BaseModel):
    id: str
    user_id: int
    date: str
    time: str | None
    desc: str
    category_id: int | None
    account_id: str | None
    card_id: str | None
    amount: float
    method: str | None
    installments: str | None
    recurring: bool
    tags: list[str] | None
    transfer_to: str | None
    created_at: str

    @field_validator("tags", mode="before")
    @classmethod
    def parse_tags(cls, v):
        if isinstance(v, str):
            return json.loads(v)
        return v

    model_config = ConfigDict(from_attributes=True)


# ── Transfers ─────────────────────────────────────────────

class TransferCreate(BaseModel):
    from_account_id: str
    to_account_id: str
    amount: float
    date: str
    time: str | None = None
    desc: str | None = None


class TransferOut(BaseModel):
    id: int
    user_id: int
    from_account_id: str
    to_account_id: str
    amount: float
    date: str
    transaction_id: str | None
    created_at: str
    model_config = ConfigDict(from_attributes=True)


# ── Dashboard ─────────────────────────────────────────────

class CategorySpend(BaseModel):
    category_id: int
    label: str
    amount: float


class CardUsage(BaseModel):
    id: str
    name: str
    used: float
    limit: float


class DashboardOut(BaseModel):
    month: str
    total_balance: float
    income: float
    expenses: float
    by_category: list[CategorySpend]
    cards: list[CardUsage]
