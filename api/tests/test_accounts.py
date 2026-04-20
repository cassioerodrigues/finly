def test_list_accounts_empty(client):
    r = client.get("/api/accounts")
    assert r.status_code == 200
    assert r.json()["data"] == []


def test_create_account(client):
    payload = {"id": "a1", "name": "Conta Corrente", "bank": "Nubank", "type": "Conta digital", "balance": 1000.0, "color": "#8A05BE", "last4": "1847", "open_banking": True, "shared": False}
    r = client.post("/api/accounts", json=payload)
    assert r.status_code == 201
    d = r.json()["data"]
    assert d["id"] == "a1"
    assert d["balance"] == 1000.0
    assert d["open_banking"] is True


def test_get_account(client):
    client.post("/api/accounts", json={"id": "a1", "name": "Test", "bank": "B", "type": "T", "balance": 0.0})
    r = client.get("/api/accounts/a1")
    assert r.status_code == 200
    assert r.json()["data"]["id"] == "a1"


def test_get_account_not_found(client):
    r = client.get("/api/accounts/missing")
    assert r.status_code == 404


def test_update_account(client):
    client.post("/api/accounts", json={"id": "a1", "name": "Test", "bank": "B", "type": "T", "balance": 100.0})
    r = client.put("/api/accounts/a1", json={"balance": 250.0, "name": "Updated"})
    assert r.status_code == 200
    d = r.json()["data"]
    assert d["balance"] == 250.0
    assert d["name"] == "Updated"


def test_delete_account(client):
    client.post("/api/accounts", json={"id": "a1", "name": "Test", "bank": "B", "type": "T", "balance": 0.0})
    r = client.delete("/api/accounts/a1")
    assert r.status_code == 200
    assert client.get("/api/accounts/a1").status_code == 404
