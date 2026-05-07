from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from database import get_db
from models.models import User
from schemas.schemas import UserOut

router = APIRouter()

# Seeded demo users — no passwords needed, just pick who you are
SEED_USERS = [
    {"email": "vidya@example.com", "name": "Vidya"},
    {"email": "divya@example.com", "name": "Divya"},
    {"email": "kavya@example.com", "name": "Kavya"},
]


def seed_users(db: Session):
    """Make sure demo users exist. Called on first request."""
    for u in SEED_USERS:
        existing = db.query(User).filter(User.email == u["email"]).first()
        if not existing:
            db.add(User(email=u["email"], name=u["name"]))
    db.commit()


@router.get("/users", response_model=list[UserOut])
def list_users(db: Session = Depends(get_db)):
    """Return all available demo users so the frontend can show a login picker."""
    seed_users(db)
    return db.query(User).all()


@router.get("/users/me", response_model=UserOut)
def get_me(user_id: int, db: Session = Depends(get_db)):
    """Lightweight 'me' endpoint — frontend passes user_id as query param."""
    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    return user
