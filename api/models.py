from sqlalchemy import Column, Integer, String, Float, Text, ForeignKey
from sqlalchemy.orm import relationship, backref
from database import Base


class User(Base):
    __tablename__ = "users"
    id = Column(Integer, primary_key=True, index=True)
    email = Column(String, unique=True, nullable=False)
    created_at = Column(String, nullable=False)


class Account(Base):
    __tablename__ = "accounts"
    id = Column(String, primary_key=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    name = Column(String, nullable=False)
    bank = Column(String, nullable=False)
    type = Column(String, nullable=False)
    balance = Column(Float, nullable=False, default=0.0)
    color = Column(String)
    last4 = Column(String)
    open_banking = Column(Integer, default=0)
    shared = Column(Integer, default=0)
    created_at = Column(String, nullable=False)


class Card(Base):
    __tablename__ = "cards"
    id = Column(String, primary_key=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    name = Column(String, nullable=False)
    last4 = Column(String)
    brand = Column(String)
    limit = Column(Float, default=0.0)
    used = Column(Float, default=0.0)
    closing_day = Column(Integer)
    due_day = Column(Integer)
    color = Column(String)
    created_at = Column(String, nullable=False)


class Category(Base):
    __tablename__ = "categories"
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    key = Column(String, nullable=False)
    label = Column(String, nullable=False)
    kind = Column(String, nullable=False)
    icon = Column(String)
    parent_id = Column(Integer, ForeignKey("categories.id"), nullable=True)
    created_at = Column(String, nullable=False)
    children = relationship("Category", backref=backref("parent", remote_side=[id]))


class Transaction(Base):
    __tablename__ = "transactions"
    id = Column(String, primary_key=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    date = Column(String, nullable=False)
    time = Column(String)
    desc = Column(String, nullable=False)
    category_id = Column(Integer, ForeignKey("categories.id"))
    account_id = Column(String, ForeignKey("accounts.id"), nullable=True)
    card_id = Column(String, ForeignKey("cards.id"), nullable=True)
    amount = Column(Float, nullable=False)
    method = Column(String)
    installments = Column(String)
    recurring = Column(Integer, default=0)
    tags = Column(Text)
    transfer_to = Column(String, ForeignKey("accounts.id"), nullable=True)
    created_at = Column(String, nullable=False)


class Transfer(Base):
    __tablename__ = "transfers"
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    from_account_id = Column(String, ForeignKey("accounts.id"), nullable=False)
    to_account_id = Column(String, ForeignKey("accounts.id"), nullable=False)
    amount = Column(Float, nullable=False)
    date = Column(String, nullable=False)
    transaction_id = Column(String, ForeignKey("transactions.id"))
    created_at = Column(String, nullable=False)
