import pytest


@pytest.fixture()
def accounts(client):
    client.post("/api/accounts", json={"id": "a1", "name": "From", "bank": "B", "type": "T", "balance": 2000.0})
    client.post("/api/accounts", json={"id": "a2", "name": "To", "bank": "B", "type": "T", "balance": 500.0})


def test_create_transfer(client, accounts):
    r = client.post("/api/transfers", json={"from_account_id": "a1", "to_account_id": "a2", "amount": 300.0, "date": "2026-04-19"})
    assert r.status_code == 201
    d = r.json()["data"]
    assert d["amount"] == 300.0
    assert d["from_account_id"] == "a1"


def test_transfer_adjusts_balances(client, accounts):
    client.post("/api/transfers", json={"from_account_id": "a1", "to_account_id": "a2", "amount": 300.0, "date": "2026-04-19"})
    a1 = client.get("/api/accounts/a1").json()["data"]
    a2 = client.get("/api/accounts/a2").json()["data"]
    assert a1["balance"] == 1700.0
    assert a2["balance"] == 800.0


def test_transfer_creates_two_transactions(client, accounts):
    client.post("/api/transfers", json={"from_account_id": "a1", "to_account_id": "a2", "amount": 300.0, "date": "2026-04-19"})
    txs = client.get("/api/transactions").json()["data"]
    assert len(txs) == 2
    amounts = sorted([t["amount"] for t in txs])
    assert amounts == [-300.0, 300.0]


def test_transfer_missing_account(client):
    client.post("/api/accounts", json={"id": "a1", "name": "X", "bank": "B", "type": "T", "balance": 100.0})
    r = client.post("/api/transfers", json={"from_account_id": "a1", "to_account_id": "missing", "amount": 50.0, "date": "2026-04-19"})
    assert r.status_code == 404
