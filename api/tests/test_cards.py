def test_list_cards_empty(client):
    r = client.get("/api/cards")
    assert r.status_code == 200
    assert r.json()["data"] == []


def test_create_card(client):
    payload = {"id": "c1", "name": "Nubank Ultravioleta", "last4": "4521", "brand": "Mastercard", "limit": 15000.0, "used": 0.0, "closing_day": 22, "due_day": 29, "color": "#1F1F1F"}
    r = client.post("/api/cards", json=payload)
    assert r.status_code == 201
    d = r.json()["data"]
    assert d["id"] == "c1"
    assert d["closing_day"] == 22


def test_get_card(client):
    client.post("/api/cards", json={"id": "c1", "name": "Test", "limit": 1000.0, "used": 0.0})
    r = client.get("/api/cards/c1")
    assert r.status_code == 200
    assert r.json()["data"]["id"] == "c1"


def test_get_card_not_found(client):
    assert client.get("/api/cards/missing").status_code == 404


def test_update_card(client):
    client.post("/api/cards", json={"id": "c1", "name": "Test", "limit": 1000.0, "used": 0.0})
    r = client.put("/api/cards/c1", json={"used": 350.0})
    assert r.status_code == 200
    assert r.json()["data"]["used"] == 350.0


def test_delete_card(client):
    client.post("/api/cards", json={"id": "c1", "name": "Test", "limit": 1000.0, "used": 0.0})
    assert client.delete("/api/cards/c1").status_code == 200
    assert client.get("/api/cards/c1").status_code == 404
