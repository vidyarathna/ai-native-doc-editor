from fastapi import APIRouter, Depends, HTTPException, Header
from sqlalchemy.orm import Session
from typing import Optional
from database import get_db
from models.models import Document, DocumentShare, User
from schemas.schemas import DocumentCreate, DocumentUpdate, DocumentOut, DocumentListItem

router = APIRouter()


def get_current_user(x_user_id: Optional[str] = Header(None), db: Session = Depends(get_db)) -> User:
    """Pull the current user from the X-User-Id header the frontend sends."""
    if not x_user_id:
        raise HTTPException(status_code=401, detail="Not authenticated — send X-User-Id header")
    try:
        uid = int(x_user_id)
    except ValueError:
        raise HTTPException(status_code=400, detail="Invalid user id")
    user = db.query(User).filter(User.id == uid).first()
    if not user:
        raise HTTPException(status_code=401, detail="User not found")
    return user


@router.get("", response_model=dict)
def list_documents(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Return owned documents and documents shared with the current user separately."""
    owned = db.query(Document).filter(Document.owner_id == current_user.id).order_by(Document.updated_at.desc()).all()

    shares = (
        db.query(DocumentShare)
        .filter(DocumentShare.shared_with_id == current_user.id)
        .all()
    )
    shared_docs = [s.document for s in shares]

    def to_list_item(doc, is_shared=False):
        return {
            "id": doc.id,
            "title": doc.title,
            "owner": {"id": doc.owner.id, "email": doc.owner.email, "name": doc.owner.name},
            "updated_at": doc.updated_at,
            "is_shared": is_shared,
        }

    return {
        "owned": [to_list_item(d) for d in owned],
        "shared": [to_list_item(d, is_shared=True) for d in shared_docs],
    }


@router.post("", response_model=DocumentOut, status_code=201)
def create_document(
    payload: DocumentCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    doc = Document(title=payload.title, content=payload.content, owner_id=current_user.id)
    db.add(doc)
    db.commit()
    db.refresh(doc)
    return doc


@router.get("/{doc_id}", response_model=DocumentOut)
def get_document(
    doc_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    doc = _get_accessible_doc(doc_id, current_user, db)
    return doc


@router.patch("/{doc_id}", response_model=DocumentOut)
def update_document(
    doc_id: int,
    payload: DocumentUpdate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    doc = _get_accessible_doc(doc_id, current_user, db)

    if payload.title is not None:
        doc.title = payload.title
    if payload.content is not None:
        doc.content = payload.content

    db.commit()
    db.refresh(doc)
    return doc


@router.delete("/{doc_id}", status_code=204)
def delete_document(
    doc_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    doc = db.query(Document).filter(Document.id == doc_id).first()
    if not doc:
        raise HTTPException(status_code=404, detail="Document not found")
    if doc.owner_id != current_user.id:
        raise HTTPException(status_code=403, detail="Only the owner can delete this document")
    db.delete(doc)
    db.commit()


def _get_accessible_doc(doc_id: int, user: User, db: Session) -> Document:
    """Return doc if user owns it or has been granted access."""
    doc = db.query(Document).filter(Document.id == doc_id).first()
    if not doc:
        raise HTTPException(status_code=404, detail="Document not found")

    is_owner = doc.owner_id == user.id
    is_shared = db.query(DocumentShare).filter(
        DocumentShare.document_id == doc_id,
        DocumentShare.shared_with_id == user.id,
    ).first()

    if not is_owner and not is_shared:
        raise HTTPException(status_code=403, detail="You don't have access to this document")

    return doc
