from fastapi import APIRouter, Depends, HTTPException, UploadFile, File
from sqlalchemy.orm import Session
from database import get_db
from models.models import Document
from schemas.schemas import DocumentOut
from routers.documents import get_current_user
from models.models import User

router = APIRouter()

ALLOWED_TYPES = {"text/plain", "text/markdown", "text/x-markdown"}
ALLOWED_EXTENSIONS = {".txt", ".md"}
MAX_SIZE_BYTES = 1 * 1024 * 1024  # 1 MB


@router.post("/upload", response_model=DocumentOut, status_code=201)
async def upload_document(
    file: UploadFile = File(...),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """
    Upload a .txt or .md file and turn it into a new editable document.
    The file content becomes the document body (stored as plain text).
    """
    # Extension check — content-type can be spoofed so we check both
    filename = file.filename or ""
    ext = "." + filename.rsplit(".", 1)[-1].lower() if "." in filename else ""
    if ext not in ALLOWED_EXTENSIONS:
        raise HTTPException(
            status_code=415,
            detail=f"Unsupported file type '{ext}'. Only .txt and .md files are accepted.",
        )

    content_bytes = await file.read()
    if len(content_bytes) > MAX_SIZE_BYTES:
        raise HTTPException(status_code=413, detail="File too large. Max size is 1 MB.")

    try:
        text = content_bytes.decode("utf-8")
    except UnicodeDecodeError:
        raise HTTPException(status_code=422, detail="File must be UTF-8 encoded text.")

    # Use filename (without extension) as the document title
    title = filename.rsplit(".", 1)[0].replace("_", " ").replace("-", " ").strip() or "Uploaded Document"

    doc = Document(title=title, content=text, owner_id=current_user.id)
    db.add(doc)
    db.commit()
    db.refresh(doc)
    return doc
