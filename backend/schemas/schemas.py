from pydantic import BaseModel, ConfigDict
from typing import Optional
from datetime import datetime


class UserOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: int
    email: str
    name: str


class DocumentCreate(BaseModel):
    title: str = "Untitled Document"
    content: str = ""


class DocumentUpdate(BaseModel):
    title: Optional[str] = None
    content: Optional[str] = None


class ShareInfo(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    shared_with: UserOut
    shared_at: datetime


class DocumentOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: int
    title: str
    content: str
    owner: UserOut
    created_at: datetime
    updated_at: datetime
    shares: list[ShareInfo] = []


class DocumentListItem(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: int
    title: str
    owner: UserOut
    updated_at: datetime
    is_shared: bool = False


class ShareRequest(BaseModel):
    email: str


class ShareResponse(BaseModel):
    message: str
    shared_with: UserOut
