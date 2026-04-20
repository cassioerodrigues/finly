def test_list_categories_empty(client):
    r = client.get("/api/categories")
    assert r.status_code == 200
    assert r.json()["data"] == []


def test_create_category_root(client):
    payload = {"key": "alimentacao", "label": "Alimentação", "kind": "out", "icon": "basket", "parent_id": None}
    r = client.post("/api/categories", json=payload)
    assert r.status_code == 201
    d = r.json()["data"]
    assert d["key"] == "alimentacao"
    assert d["parent_id"] is None


def test_create_subcategory(client):
    parent = client.post("/api/categories", json={"key": "alimentacao", "label": "Alimentação", "kind": "out"}).json()["data"]
    r = client.post("/api/categories", json={"key": "mercado", "label": "Mercado", "kind": "out", "icon": "basket", "parent_id": parent["id"]})
    assert r.status_code == 201
    d = r.json()["data"]
    assert d["parent_id"] == parent["id"]


def test_update_category(client):
    cat = client.post("/api/categories", json={"key": "old", "label": "Old", "kind": "out"}).json()["data"]
    r = client.put(f"/api/categories/{cat['id']}", json={"label": "New Label"})
    assert r.status_code == 200
    assert r.json()["data"]["label"] == "New Label"


def test_delete_category(client):
    cat = client.post("/api/categories", json={"key": "x", "label": "X", "kind": "out"}).json()["data"]
    assert client.delete(f"/api/categories/{cat['id']}").status_code == 200
    r = client.get("/api/categories")
    assert all(c["id"] != cat["id"] for c in r.json()["data"])
