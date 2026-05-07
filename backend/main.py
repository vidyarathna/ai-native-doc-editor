from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from database import engine, Base
from routers import auth, documents, sharing, upload

# Create all tables on startup
Base.metadata.create_all(bind=engine)

app = FastAPI(title="DocCollab API", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # tighten in prod
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router, prefix="/auth", tags=["auth"])
app.include_router(documents.router, prefix="/documents", tags=["documents"])
app.include_router(sharing.router, prefix="/documents", tags=["sharing"])
app.include_router(upload.router, prefix="/documents", tags=["upload"])


@app.get("/")
def root():
    return {"message": "DocCollab API is running"}
