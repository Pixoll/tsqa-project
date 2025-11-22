"""Módulo CRUD para operaciones relacionadas con entrenamientos y plantillas de entrenamiento."""

from typing import List, Dict, Any
from sqlalchemy.orm import Session, joinedload

from app.crud.base import CRUDBase
from app.models.workout import (
    WorkoutTemplate,
    Workout,
    WorkoutExercise,
    WorkoutTemplateExercise,
    ExerciseSet
)
from app.schemas.workout import (
    WorkoutTemplateCreate,
    WorkoutTemplateUpdate,
    WorkoutCreate,
    WorkoutUpdate
)


class CRUDWorkoutTemplate(
        CRUDBase[WorkoutTemplate, WorkoutTemplateCreate, WorkoutTemplateUpdate]):
    """ Clase CRUD para gestionar plantillas de entrenamiento (WorkoutTemplate). """

    def create(self, db: Session, *, obj_in: WorkoutTemplateCreate,
               created_by: int) -> WorkoutTemplate:
        """
        Crea una nueva plantilla de entrenamiento con los ejercicios asociados.
        """
        db_obj = WorkoutTemplate(
            name=obj_in.name,
            description=obj_in.description,
            is_public=obj_in.is_public,
            created_by=created_by
        )
        db.add(db_obj)
        db.flush()
        for exercise_data in obj_in.exercises:
            db.add(WorkoutTemplateExercise(
                template_id=db_obj.id,
                exercise_id=exercise_data.exercise_id,
                order_index=exercise_data.order_index,
                suggested_sets=exercise_data.suggested_sets,
                suggested_reps=exercise_data.suggested_reps,
                suggested_weight=exercise_data.suggested_weight,
                suggested_duration=exercise_data.suggested_duration
            ))
        db.commit()
        db.refresh(db_obj)
        return db_obj

    def get_by_user(self, db: Session, *, user_id: int) -> List[WorkoutTemplate]:
        """Obtiene todas las plantillas creadas por un usuario específico."""
        return db.query(WorkoutTemplate).filter(
            WorkoutTemplate.created_by == user_id).all()

    def get_public(self, db: Session, *, skip: int = 0,
                   limit: int = 100) -> List[WorkoutTemplate]:
        """Obtiene las plantillas públicas disponibles."""
        return db.query(WorkoutTemplate).filter(
            WorkoutTemplate.is_public.is_(True)).offset(skip).limit(limit).all()

    def get_with_exercises(self, db: Session, id: int) -> WorkoutTemplate:
        """Obtiene una plantilla junto con sus ejercicios relacionados."""
        return db.query(WorkoutTemplate).options(
            joinedload(
                WorkoutTemplate.template_exercises).joinedload(
                WorkoutTemplateExercise.exercise)
        ).filter(WorkoutTemplate.id == id).first()

    def get_multi_with_exercises(
            self, db: Session, *, skip: int = 0, limit: int = 100) -> List[WorkoutTemplate]:
        """Obtiene múltiples plantillas con sus ejercicios."""
        return db.query(WorkoutTemplate).options(
            joinedload(
                WorkoutTemplate.template_exercises).joinedload(
                WorkoutTemplateExercise.exercise)
        ).offset(skip).limit(limit).all()

    def add_exercise_to_template(self, db: Session, *, template_id: int,
                                 exercise_data: Dict[str, Any]) -> WorkoutTemplateExercise:
        """Agrega un nuevo ejercicio a una plantilla existente."""
        template_exercise = WorkoutTemplateExercise(
            template_id=template_id, **exercise_data)
        db.add(template_exercise)
        db.commit()
        db.refresh(template_exercise)
        return template_exercise

    def remove_exercise_from_template(
            self, db: Session, *, template_id: int, template_exercise_id: int) -> bool:
        """Elimina un ejercicio específico de una plantilla."""
        template_exercise = db.query(WorkoutTemplateExercise).filter(
            WorkoutTemplateExercise.template_id == template_id,
            WorkoutTemplateExercise.id == template_exercise_id
        ).first()
        if not template_exercise:
            return False
        db.delete(template_exercise)
        db.commit()
        return True

    def update_template_exercises(self, db: Session, *, template_id: int,
                                  exercises_data: List[Dict[str, Any]]) -> List[WorkoutTemplateExercise]:
        """Reemplaza todos los ejercicios asociados a una plantilla."""
        db.query(WorkoutTemplateExercise).filter(
            WorkoutTemplateExercise.template_id == template_id).delete()
        new_exercises = []
        for exercise_data in exercises_data:
            new_exercise = WorkoutTemplateExercise(
                template_id=template_id, **exercise_data)
            db.add(new_exercise)
            new_exercises.append(new_exercise)
        db.commit()
        for exercise in new_exercises:
            db.refresh(exercise)
        return new_exercises

    def remove(self, db: Session, *, id: int) -> WorkoutTemplate:
        """Elimina una plantilla y todos sus ejercicios asociados."""
        db.query(WorkoutTemplateExercise).filter(
            WorkoutTemplateExercise.template_id == id).delete()
        template = db.query(WorkoutTemplate).filter(
            WorkoutTemplate.id == id).first()
        if template:
            db.delete(template)
            db.commit()
        return template


class CRUDWorkout(CRUDBase[Workout, WorkoutCreate, WorkoutUpdate]):
    """ Clase CRUD para gestionar entrenamientos realizados por los usuarios. """

    def create(self, db: Session, *, obj_in: Dict[str, Any]) -> Workout:
        """Crea una nueva sesión de entrenamiento."""
        db_obj = Workout(
            user_id=obj_in["user_id"],
            name=obj_in.get("name"),
            notes=obj_in.get("notes"),
            template_id=obj_in.get("template_id")
        )
        db.add(db_obj)
        db.commit()
        db.refresh(db_obj)
        return db_obj

    def get_by_user(self, db: Session, *, user_id: int,
                    skip: int = 0, limit: int = 100) -> List[Workout]:
        """Obtiene los entrenamientos de un usuario ordenados por fecha."""
        return db.query(Workout).filter(Workout.user_id == user_id).order_by(
            Workout.started_at.desc()).offset(skip).limit(limit).all()

    def get(self, db: Session, id: int) -> Workout:
        """Obtiene un entrenamiento junto con sus ejercicios y series."""
        return db.query(Workout).options(
            joinedload(
                Workout.workout_exercises).joinedload(
                WorkoutExercise.exercise),
            joinedload(
                Workout.workout_exercises).joinedload(
                WorkoutExercise.sets)
        ).filter(Workout.id == id).first()

    def get_active_by_user(self, db: Session, *, user_id: int) -> Workout:
        """Obtiene el entrenamiento activo (no completado) de un usuario."""
        return db.query(Workout).options(
            joinedload(
                Workout.workout_exercises).joinedload(
                WorkoutExercise.exercise),
            joinedload(
                Workout.workout_exercises).joinedload(
                WorkoutExercise.sets)
        ).filter(Workout.user_id == user_id, Workout.completed_at.is_(None)).first()

    def get_completed_by_user(self, db: Session, *, user_id: int,
                              skip: int = 0, limit: int = 100) -> List[Workout]:
        """Obtiene los entrenamientos completados por un usuario."""
        return db.query(Workout).options(
            joinedload(
                Workout.workout_exercises).joinedload(
                WorkoutExercise.exercise),
            joinedload(
                Workout.workout_exercises).joinedload(
                WorkoutExercise.sets)
        ).filter(
            Workout.user_id == user_id,
            Workout.completed_at.isnot(None)
        ).order_by(Workout.completed_at.desc()).offset(skip).limit(limit).all()

    def create_from_template(
            self, db: Session, *, template, workout_data: Dict[str, Any]) -> Workout:
        """Crea un nuevo entrenamiento a partir de una plantilla existente."""
        new_workout = self.create(db, obj_in=workout_data)
        for template_exercise in template.template_exercises:
            workout_exercise = WorkoutExercise(
                workout_id=new_workout.id,
                exercise_id=template_exercise.exercise_id,
                order_index=template_exercise.order_index,
                notes=None
            )
            db.add(workout_exercise)
            db.flush()
            for i in range(1, (template_exercise.suggested_sets or 1) + 1):
                db.add(ExerciseSet(
                    workout_exercise_id=workout_exercise.id,
                    set_number=i,
                    reps=template_exercise.suggested_reps,
                    weight=template_exercise.suggested_weight,
                    duration=template_exercise.suggested_duration,
                    rest_duration=None,
                    completed=False
                ))
        db.commit()
        return db.query(Workout).options(
            joinedload(
                Workout.workout_exercises).joinedload(
                WorkoutExercise.exercise),
            joinedload(
                Workout.workout_exercises).joinedload(
                WorkoutExercise.sets)
        ).filter(Workout.id == new_workout.id).first()

    def cancel_workout(self, db: Session, *, workout_id: int) -> None:
        """Cancela un entrenamiento y elimina sus ejercicios y series."""
        exercises = db.query(WorkoutExercise).filter(
            WorkoutExercise.workout_id == workout_id).all()
        for ex in exercises:
            db.query(ExerciseSet).filter(
                ExerciseSet.workout_exercise_id == ex.id).delete()
            db.delete(ex)
        workout_obj = self.get(db, id=workout_id)
        if workout_obj:
            db.delete(workout_obj)
        db.commit()

    def add_exercise_to_workout(
            self, db: Session, *, workout_id: int, exercise_data) -> WorkoutExercise:
        """Agrega un nuevo ejercicio con sus series a un entrenamiento."""
        workout_exercise = WorkoutExercise(
            workout_id=workout_id,
            exercise_id=exercise_data.exercise_id,
            order_index=exercise_data.order_index,
            notes=exercise_data.notes if hasattr(exercise_data, "notes") else None
        )
        db.add(workout_exercise)
        db.flush()
        for set_data in exercise_data.sets:
            db.add(
                ExerciseSet(
                    workout_exercise_id=workout_exercise.id,
                    **set_data.model_dump()))
        db.commit()
        db.refresh(workout_exercise)
        return db.query(WorkoutExercise).options(
            joinedload(WorkoutExercise.exercise),
            joinedload(WorkoutExercise.sets)
        ).filter(WorkoutExercise.id == workout_exercise.id).first()

    def add_set_to_exercise(self, db: Session, *, workout_id: int,
                            exercise_id: int, set_data) -> ExerciseSet:
        """Agrega una nueva serie a un ejercicio existente."""
        workout_exercise = db.query(WorkoutExercise).filter(
            WorkoutExercise.workout_id == workout_id,
            WorkoutExercise.id == exercise_id
        ).first()
        if not workout_exercise:
            raise ValueError("Exercise not found in workout")
        exercise_set = ExerciseSet(
            workout_exercise_id=exercise_id,
            **set_data.model_dump())
        db.add(exercise_set)
        db.commit()
        db.refresh(exercise_set)
        return exercise_set

    def update_exercise_set(self, db: Session, *, workout_id: int,
                            exercise_id: int, set_id: int, set_data) -> ExerciseSet:
        """Actualiza los valores de una serie existente."""
        exercise_set = db.query(ExerciseSet).filter(
            ExerciseSet.id == set_id,
            ExerciseSet.workout_exercise_id == exercise_id
        ).first()
        if not exercise_set:
            raise ValueError("Exercise set not found")
        for field, value in set_data.model_dump(exclude_unset=True).items():
            setattr(exercise_set, field, value)
        db.commit()
        db.refresh(exercise_set)
        return exercise_set

    def delete_exercise_set(
            self, db: Session, *, workout_id: int, exercise_id: int, set_id: int) -> None:
        """Elimina una serie específica de un ejercicio."""
        exercise_set = db.query(ExerciseSet).filter(
            ExerciseSet.id == set_id,
            ExerciseSet.workout_exercise_id == exercise_id
        ).first()
        if not exercise_set:
            raise ValueError("Exercise set not found")
        db.delete(exercise_set)
        db.commit()

    def get_exercise_progression(
            self, db: Session, *, user_id: int, exercise_id: int, limit: int = 10) -> list:
        """Obtiene la progresión histórica de un ejercicio para un usuario."""
        previous = db.query(WorkoutExercise).options(
            joinedload(WorkoutExercise.workout),
            joinedload(WorkoutExercise.sets)
        ).join(Workout).filter(
            Workout.user_id == user_id,
            WorkoutExercise.exercise_id == exercise_id,
            Workout.completed_at.isnot(None)
        ).order_by(Workout.started_at.desc()).limit(limit).all()
        return [
            {
                "workout_id": ex.workout_id,
                "date": ex.workout.started_at,
                "sets": [
                    {
                        "set_number": s.set_number,
                        "reps": s.reps,
                        "weight": s.weight,
                        "duration": s.duration,
                        "completed": s.completed
                    } for s in ex.sets
                ]
            } for ex in previous
        ]

    def update_exercise_notes(self, db: Session, *,
                              workout_id: int, exercise_id: int, notes: str):
        """Actualiza las notas de un ejercicio dentro de un entrenamiento."""
        workout_exercise = db.query(WorkoutExercise).filter(
            WorkoutExercise.id == exercise_id,
            WorkoutExercise.workout_id == workout_id
        ).first()
        if not workout_exercise:
            raise ValueError("Exercise not found in workout")
        workout_exercise.notes = notes
        db.commit()
        db.refresh(workout_exercise)
        return db.query(WorkoutExercise).options(
            joinedload(WorkoutExercise.exercise),
            joinedload(WorkoutExercise.sets)
        ).filter(WorkoutExercise.id == exercise_id).first()


# Instancias CRUD reutilizables
workout_template = CRUDWorkoutTemplate(WorkoutTemplate)
workout = CRUDWorkout(Workout)
