
from pydantic import BaseModel, ConfigDict, Field
from typing import Optional
from datetime import datetime


# Data required when creating a task
class TaskCreate(BaseModel):
    title: str = Field(min_length=1, max_length=200)
    description: Optional[str] = Field(default=None, max_length=1000)


# Data allowed when updating a task
class TaskUpdate(BaseModel):
    title: Optional[str] = Field(default=None, min_length=1, max_length=200)
    description: Optional[str] = Field(default=None, max_length=1000)
    status: Optional[str] = None
    completed: Optional[bool] = None


# Data returned by the API
class TaskResponse(BaseModel):
    id: int
    title: str
    description: Optional[str]
    status: str
    completed: bool
    created_at: datetime
    updated_at: Optional[datetime]

    model_config = ConfigDict(from_attributes=True)
