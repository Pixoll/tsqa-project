"""Modelo de datos para representar ejercicios y sus tipos en el sistema."""

from sqlalchemy import Column, Integer, String, Boolean, Text, Enum, DateTime
from sqlalchemy.sql import func
import enum

from app.db.base_class import Base


class ExerciseType(enum.Enum):
    """Enumeración de tipos de ejercicios disponibles."""
    WEIGHT_BASED = "WEIGHT_BASED"
    TIME_BASED = "TIME_BASED"


class Exercise(Base):
    """Modelo que representa un ejercicio físico dentro del sistema."""
    __tablename__ = "exercises"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, nullable=False, index=True)
    description = Column(Text, nullable=True)
    exercise_type = Column(Enum(ExerciseType), nullable=False)
    muscle_group = Column(String, nullable=True)
    equipment = Column(String, nullable=True)
    instructions = Column(Text, nullable=True)
    is_active: Column[bool] = Column(Boolean, default=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())
