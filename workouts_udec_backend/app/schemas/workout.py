from typing import List, Optional
from pydantic import BaseModel, Field
from datetime import datetime
from app.schemas.exercise import Exercise


class WorkoutTemplateExerciseCreate(BaseModel):
    exercise_id: int
    order_index: int
    suggested_sets: Optional[int] = None
    suggested_reps: Optional[int] = None
    suggested_weight: Optional[float] = None
    suggested_duration: Optional[int] = None


class WorkoutTemplateExercise(BaseModel):
    id: int
    template_id: int
    exercise_id: int
    exercise: Optional[Exercise] = None
    order_index: int
    suggested_sets: Optional[int] = None
    suggested_reps: Optional[int] = None
    suggested_weight: Optional[float] = None
    suggested_duration: Optional[int] = None
    notes: Optional[str] = None
    created_at: Optional[datetime] = None
    updated_at: Optional[datetime] = None


class WorkoutTemplateCreate(BaseModel):
    name: str
    description: Optional[str] = None
    is_public: Optional[bool] = False
    exercises: List[WorkoutTemplateExerciseCreate] = Field(default_factory=list)


class WorkoutTemplateUpdate(BaseModel):
    name: Optional[str] = None
    description: Optional[str] = None
    is_public: Optional[bool] = None


class WorkoutTemplate(BaseModel):
    id: int
    name: str
    description: Optional[str] = None
    is_public: bool
    created_by: int
    created_at: datetime
    updated_at: Optional[datetime] = None
    template_exercises: List[WorkoutTemplateExercise] = Field(default_factory=list)


class ExerciseSetCreate(BaseModel):
    set_number: int
    reps: Optional[int] = None
    weight: Optional[float] = None
    duration: Optional[int] = None
    rest_duration: Optional[int] = None
    notes: Optional[str] = None
    completed: Optional[bool] = False


class ExerciseSetUpdate(BaseModel):
    reps: Optional[int] = None
    weight: Optional[float] = None
    duration: Optional[int] = None
    rest_duration: Optional[int] = None
    notes: Optional[str] = None
    completed: Optional[bool] = None


class ExerciseSet(BaseModel):
    id: int
    workout_exercise_id: int
    set_number: int
    reps: Optional[int] = None
    weight: Optional[float] = None
    duration: Optional[int] = None
    rest_duration: Optional[int] = None
    notes: Optional[str] = None
    completed: bool = False
    created_at: Optional[datetime] = None
    updated_at: Optional[datetime] = None


class WorkoutExerciseCreate(BaseModel):
    exercise_id: int
    order_index: int
    notes: Optional[str] = None


# Need to import Exercise schema to avoid circular imports
from app.schemas.exercise import Exercise


class WorkoutExercise(BaseModel):
    id: int
    workout_id: int
    exercise_id: int
    exercise: Exercise
    order_index: int
    notes: Optional[str] = None
    sets: List[ExerciseSet] = Field(default_factory=list)


class WorkoutCreate(BaseModel):
    name: Optional[str] = None
    template_id: Optional[int] = None
    notes: Optional[str] = None


class WorkoutUpdate(BaseModel):
    name: Optional[str] = None
    notes: Optional[str] = None
    completed_at: Optional[datetime] = None


class WorkoutHistory(BaseModel):
    id: int
    user_id: int
    name: Optional[str] = None
    started_at: datetime
    completed_at: Optional[datetime] = None
    notes: Optional[str] = None
    template_id: Optional[int] = None


class Workout(BaseModel):
    id: int
    user_id: int
    name: Optional[str] = None
    started_at: datetime
    completed_at: Optional[datetime] = None
    notes: Optional[str] = None
    template_id: Optional[int] = None
    workout_exercises: List[WorkoutExercise] = Field(default_factory=list)


class WorkoutNotesUpdate(BaseModel):
    notes: str