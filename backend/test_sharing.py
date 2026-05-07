"""
Tests for the document sharing flow.
Run with: pytest test_sharing.py -v
"""
import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker

from main import app
from database import Base, get_db
from models.models import User

# Use an in-memory SQLite DB so tests are fully isolated
TEST_DB_URL = "sqlite:///./test_doccollab.db"
engine = create_engine(TEST_DB_URL, connect_args={"check_same_thread": False})
TestingSession = sessionmaker(autocommit=False, autoflush=False, bind=engine)


def override_get_db():
    db = TestingSession()
    try:
        yield db
    finally:
        db.close()


app.dependency_overrides[get_db] = override_get_db


@pytest.fixture(autouse=True)
def setup_db():
    Base.metadata.create_all(bind=engine)
    db = TestingSession()
    # Seed two users
    vidya = User(email="vidya@test.com", name="Vidya")
    divya = User(email="divya@test.com", name="Divya")
    db.add_all([vidya, divya])
    db.commit()
    db.refresh(vidya)
    db.refresh(divya)
    yield {"vidya_id": vidya.id, "divya_id": divya.id}
    db.close()
    Base.metadata.drop_all(bind=engine)


client = TestClient(app)


def auth(user_id: int):
    return {"X-User-Id": str(user_id)}


def test_create_and_retrieve_document(setup_db):
    vidya_id = setup_db["vidya_id"]
    res = client.post("/documents", json={"title": "My First Doc", "content": "Hello!"}, headers=auth(vidya_id))
    assert res.status_code == 201
    doc = res.json()
    assert doc["title"] == "My First Doc"
    assert doc["owner"]["email"] == "vidya@test.com"


def test_share_document_with_another_user(setup_db):
    vidya_id = setup_db["vidya_id"]
    divya_id = setup_db["divya_id"]

    # Vidya creates a document
    res = client.post("/documents", json={"title": "Shared Doc"}, headers=auth(vidya_id))
    doc_id = res.json()["id"]

    # Vidya shares with Divya
    res = client.post(f"/documents/{doc_id}/share", json={"email": "divya@test.com"}, headers=auth(vidya_id))
    assert res.status_code == 200
    assert "divya@test.com" in res.json()["shared_with"]["email"]

    # Divya should see it in his shared list
    res = client.get("/documents", headers=auth(divya_id))
    shared_ids = [d["id"] for d in res.json()["shared"]]
    assert doc_id in shared_ids


def test_bob_cannot_share_alices_document(setup_db):
    vidya_id = setup_db["vidya_id"]
    divya_id = setup_db["divya_id"]

    res = client.post("/documents", json={"title": "Private"}, headers=auth(vidya_id))
    doc_id = res.json()["id"]

    # Divya tries to share Vidya's doc — should be forbidden
    res = client.post(f"/documents/{doc_id}/share", json={"email": "vidya@test.com"}, headers=auth(divya_id))
    assert res.status_code == 403


def test_duplicate_share_returns_409(setup_db):
    vidya_id = setup_db["vidya_id"]

    res = client.post("/documents", json={"title": "Doc"}, headers=auth(vidya_id))
    doc_id = res.json()["id"]

    client.post(f"/documents/{doc_id}/share", json={"email": "divya@test.com"}, headers=auth(vidya_id))
    res = client.post(f"/documents/{doc_id}/share", json={"email": "divya@test.com"}, headers=auth(vidya_id))
    assert res.status_code == 409


def test_unshared_user_cannot_read_document(setup_db):
    vidya_id = setup_db["vidya_id"]
    divya_id = setup_db["divya_id"]

    res = client.post("/documents", json={"title": "Secret"}, headers=auth(vidya_id))
    doc_id = res.json()["id"]

    res = client.get(f"/documents/{doc_id}", headers=auth(divya_id))
    assert res.status_code == 403
