from datetime import datetime
from typing import Optional

from pydantic import BaseModel

from app.models.exercise import ExerciseType


class ExerciseCreate(BaseModel):
    name: str
    description: Optional[str] = None
    exercise_type: ExerciseType
    muscle_group: Optional[str] = None
    equipment: Optional[str] = None
    instructions: Optional[str] = None
    is_active: bool = True


class ExerciseUpdate(BaseModel):
    name: Optional[str] = None
    description: Optional[str] = None
    exercise_type: Optional[ExerciseType] = None
    muscle_group: Optional[str] = None
    equipment: Optional[str] = None
    instructions: Optional[str] = None
    is_active: Optional[bool] = None


class Exercise(BaseModel):
    id: int
    name: str
    description: Optional[str] = None
    exercise_type: ExerciseType
    muscle_group: Optional[str] = None
    equipment: Optional[str] = None
    instructions: Optional[str] = None
    is_active: bool
    created_at: datetime
    updated_at: Optional[datetime] = None
