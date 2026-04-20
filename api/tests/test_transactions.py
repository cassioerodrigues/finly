import pytest


@pytest.fixture()
def setup(client):
    client.post("/api/accounts", json={"id": "a1", "name": "Acc", "bank": "B", "type": "T", "balance": 1000.0})
    client.post("/api/cards", json={"id": "c1", "name": "Card", "limit": 5000.0, "used": 0.0})
    cat = client.post("/api/categories", json={"key": "mercado", "label": "Mercado", "kind": "out"}).json()["data"]
    return {"cat_id": cat["id"]}


def test_list_empty(client):
    r = client.get("/api/transactions")
    assert r.status_code == 200
    assert r.json()["data"] == []


def test_create_account_transaction(client, setup):
    payload = {"id": "t1", "date": "2026-04-19", "time": "14:22", "desc": "Pão de Açúcar", "category_id": setup["cat_id"], "account_id": "a1", "amount": -100.0, "method": "débito"}
    r = client.post("/api/transactions", json=payload)
    assert r.status_code == 201
    d = r.json()["data"]
    assert d["id"] == "t1"
    assert d["amount"] == -100.0
    acc = client.get("/api/accounts/a1").json()["data"]
    assert acc["balance"] == 900.0


def test_create_card_transaction(client, setup):
    payload = {"id": "t2", "date": "2026-04-19", "time": "10:00", "desc": "Netflix", "account_id": None, "card_id": "c1", "amount": -55.90, "method": "crédito"}
    r = client.post("/api/transactions", json=payload)
    assert r.status_code == 201
    card = client.get("/api/cards/c1").json()["data"]
    assert round(card["used"], 2) == 55.90


def test_filter_by_month(client, setup):
    client.post("/api/transactions", json={"id": "t1", "date": "2026-04-01", "desc": "April", "account_id": "a1", "amount": -10.0})
    client.post("/api/transactions", json={"id": "t2", "date": "2026-05-01", "desc": "May", "account_id": "a1", "amount": -10.0})
    r = client.get("/api/transactions?month=2026-04")
    data = r.json()["data"]
    assert len(data) == 1
    assert data[0]["desc"] == "April"


def test_update_transaction_adjusts_balance(client, setup):
    client.post("/api/transactions", json={"id": "t1", "date": "2026-04-01", "desc": "X", "account_id": "a1", "amount": -100.0})
    client.put("/api/transactions/t1", json={"amount": -200.0})
    acc = client.get("/api/accounts/a1").json()["data"]
    assert acc["balance"] == 800.0


def test_delete_transaction_reverses_balance(client, setup):
    client.post("/api/transactions", json={"id": "t1", "date": "2026-04-01", "desc": "X", "account_id": "a1", "amount": -100.0})
    client.delete("/api/transactions/t1")
    acc = client.get("/api/accounts/a1").json()["data"]
    assert acc["balance"] == 1000.0


def test_tags_roundtrip(client, setup):
    client.post("/api/transactions", json={"id": "t1", "date": "2026-04-01", "desc": "X", "account_id": "a1", "amount": -10.0, "tags": ["família", "mensal"]})
    r = client.get("/api/transactions/t1")
    assert r.json()["data"]["tags"] == ["família", "mensal"]
