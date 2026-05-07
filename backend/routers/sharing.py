from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from database import get_db
from models.models import Document, DocumentShare, User
from schemas.schemas import ShareRequest, ShareResponse
from routers.documents import get_current_user

router = APIRouter()


@router.post("/{doc_id}/share", response_model=ShareResponse)
def share_document(
    doc_id: int,
    payload: ShareRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    doc = db.query(Document).filter(Document.id == doc_id).first()
    if not doc:
        raise HTTPException(status_code=404, detail="Document not found")
    if doc.owner_id != current_user.id:
        raise HTTPException(status_code=403, detail="Only the owner can share this document")

    target_user = db.query(User).filter(User.email == payload.email).first()
    if not target_user:
        raise HTTPException(status_code=404, detail=f"No user found with email {payload.email}")
    if target_user.id == current_user.id:
        raise HTTPException(status_code=400, detail="You can't share a document with yourself")

    # Check for existing share
    existing = db.query(DocumentShare).filter(
        DocumentShare.document_id == doc_id,
        DocumentShare.shared_with_id == target_user.id,
    ).first()
    if existing:
        raise HTTPException(status_code=409, detail=f"Already shared with {target_user.email}")

    share = DocumentShare(document_id=doc_id, shared_with_id=target_user.id)
    db.add(share)
    db.commit()

    return ShareResponse(
        message=f"Document shared with {target_user.name}",
        shared_with=target_user,
    )


@router.delete("/{doc_id}/share/{user_id}", status_code=204)
def revoke_share(
    doc_id: int,
    user_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    doc = db.query(Document).filter(Document.id == doc_id).first()
    if not doc:
        raise HTTPException(status_code=404, detail="Document not found")
    if doc.owner_id != current_user.id:
        raise HTTPException(status_code=403, detail="Only the owner can revoke access")

    share = db.query(DocumentShare).filter(
        DocumentShare.document_id == doc_id,
        DocumentShare.shared_with_id == user_id,
    ).first()
    if not share:
        raise HTTPException(status_code=404, detail="Share not found")

    db.delete(share)
    db.commit()
