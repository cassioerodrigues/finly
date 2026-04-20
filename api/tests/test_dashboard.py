import pytest


@pytest.fixture()
def populated(client):
    client.post("/api/accounts", json={"id": "a1", "name": "Acc", "bank": "B", "type": "T", "balance": 5000.0})
    client.post("/api/cards", json={"id": "c1", "name": "Card", "limit": 10000.0, "used": 1000.0})
    cat = client.post("/api/categories", json={"key": "mercado", "label": "Mercado", "kind": "out"}).json()["data"]
    client.post("/api/transactions", json={"id": "t1", "date": "2026-04-15", "desc": "Salário", "account_id": "a1", "amount": 7000.0, "category_id": cat["id"]})
    client.post("/api/transactions", json={"id": "t2", "date": "2026-04-18", "desc": "Mercado", "account_id": "a1", "amount": -300.0, "category_id": cat["id"]})
    return {"cat_id": cat["id"]}


def test_dashboard_shape(client, populated):
    r = client.get("/api/dashboard?month=2026-04")
    assert r.status_code == 200
    d = r.json()["data"]
    assert "total_balance" in d
    assert "income" in d
    assert "expenses" in d
    assert "by_category" in d
    assert "cards" in d
    assert d["month"] == "2026-04"


def test_dashboard_totals(client, populated):
    r = client.get("/api/dashboard?month=2026-04")
    d = r.json()["data"]
    assert d["income"] == 7000.0
    assert d["expenses"] == 300.0


def test_dashboard_by_category(client, populated):
    r = client.get("/api/dashboard?month=2026-04")
    by_cat = r.json()["data"]["by_category"]
    assert len(by_cat) == 1
    assert by_cat[0]["amount"] == 300.0


def test_dashboard_default_month(client):
    r = client.get("/api/dashboard")
    assert r.status_code == 200
    assert "month" in r.json()["data"]
