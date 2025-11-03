"""Rutas de la API para gestionar entrenamientos, ejercicios, plantillas y su progreso."""
from types import SimpleNamespace
from typing import Any, List
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from sqlalchemy.sql import func

from app.api import dependencies
from app.crud.crud_workout import workout, workout_template
from app.models.user import User
from app.schemas.workout import (
    Workout as WorkoutSchema,
    WorkoutCreate,
    WorkoutNotesUpdate, WorkoutUpdate,
    WorkoutTemplate as WorkoutTemplateSchema,
    WorkoutExercise as WorkoutExerciseSchema,
    WorkoutExerciseCreate,
    ExerciseSet as ExerciseSetSchema,
    ExerciseSetCreate,
    ExerciseSetUpdate,
)

router = APIRouter()


@router.get("/templates", response_model=List[WorkoutTemplateSchema])
def read_workout_templates(
    db: Session = Depends(dependencies.get_db),
    skip: int = 0,
    limit: int = 100,
    current_user: User = Depends(dependencies.get_current_active_user),
) -> Any:
    """Obtiene las plantillas de entrenamiento públicas disponibles."""
    all_templates = workout_template.get_multi_with_exercises(
        db, skip=0, limit=1000)
    public_templates = [t for t in all_templates if t.is_public]
    return public_templates[skip: skip + limit]


@router.get("/templates/{template_id}", response_model=WorkoutTemplateSchema)
def read_workout_template(
    *,
    db: Session = Depends(dependencies.get_db),
    template_id: int,
    current_user: User = Depends(dependencies.get_current_active_user),
) -> Any:
    """Obtiene una plantilla específica, verificando permisos."""
    template = workout_template.get_with_exercises(db, id=template_id)
    if not template:
        raise HTTPException(status_code=404, detail="Template not found")
    if not template.is_public and template.created_by != current_user.id:
        raise HTTPException(status_code=403, detail="Not enough permissions")
    return template


@router.post("/templates/{template_id}/create-workout", response_model=WorkoutSchema)
def create_workout_from_template(
    *,
    db: Session = Depends(dependencies.get_db),
    template_id: int,
    workout_in: WorkoutCreate,
    current_user: User = Depends(dependencies.get_current_active_user),
) -> Any:
    """Crea un entrenamiento a partir de una plantilla existente."""
    if workout.get_active_by_user(db, user_id=current_user.id):
        raise HTTPException(
            status_code=400,
            detail="You already have an active workout. Complete it before starting a new one.",
        )

    template = workout_template.get_with_exercises(db, id=template_id)
    if not template:
        raise HTTPException(status_code=404, detail="Template not found")
    if not template.is_public and template.created_by != current_user.id:
        raise HTTPException(status_code=403, detail="Not enough permissions")

    if getattr(workout_in, "template_id", None) is not None and workout_in.template_id != template_id:
        raise HTTPException(status_code=400, detail="template_id in body must match path parameter")

    workout_data = {
        "name": workout_in.name or template.name,
        "notes": workout_in.notes,
        "template_id": template_id,
        "user_id": current_user.id,
    }

    return workout.create_from_template(db, template=template, workout_data=workout_data)


@router.get("/", response_model=List[WorkoutSchema])
def read_workouts(
    db: Session = Depends(dependencies.get_db),
    skip: int = 0,
    limit: int = 100,
    current_user: User = Depends(dependencies.get_current_active_user),
) -> Any:
    """Obtiene todos los entrenamientos del usuario actual (historial)."""
    return workout.get_by_user(
        db, user_id=current_user.id, skip=skip, limit=limit)


@router.get("/active", response_model=WorkoutSchema)
def get_active_workout(
    db: Session = Depends(dependencies.get_db),
    current_user: User = Depends(dependencies.get_current_active_user),
) -> Any:
    """Obtiene el entrenamiento activo actual del usuario."""
    active_workout = workout.get_active_by_user(db, user_id=current_user.id)
    if not active_workout:
        raise HTTPException(status_code=404, detail="No active workout found")
    return active_workout


@router.post("/", response_model=WorkoutSchema)
def create_workout(
    *,
    db: Session = Depends(dependencies.get_db),
    workout_in: WorkoutCreate,
    current_user: User = Depends(dependencies.get_current_active_user),
) -> Any:
    """Crea un nuevo entrenamiento para el usuario actual."""
    if workout.get_active_by_user(db, user_id=current_user.id):
        raise HTTPException(
            status_code=400,
            detail="You already have an active workout. Complete it before starting a new one.",
        )

    workout_data = workout_in.dict()
    workout_data["user_id"] = current_user.id
    return workout.create(db, obj_in=workout_data)


@router.put("/{workout_id}", response_model=WorkoutSchema)
def update_workout(
    *,
    db: Session = Depends(dependencies.get_db),
    workout_id: int,
    workout_in: WorkoutUpdate,
    current_user: User = Depends(dependencies.get_current_active_user),
) -> Any:
    """Actualiza los datos de un entrenamiento existente."""
    workout_obj = workout.get(db, id=workout_id)
    if not workout_obj:
        raise HTTPException(status_code=404, detail="Workout not found")
    if workout_obj.user_id != current_user.id:
        raise HTTPException(status_code=403, detail="Not enough permissions")

    incoming = workout_in.model_dump(exclude_unset=True)

    if "user_id" in incoming and incoming["user_id"] != workout_obj.user_id:
        raise HTTPException(status_code=400, detail="Changing user_id is not allowed")


    if "completed_at" in incoming and incoming["completed_at"] is None:
        active = workout.get_active_by_user(db, user_id=current_user.id)
        if active and active.id != workout_id:
            raise HTTPException(
                status_code=400,
                detail="You already have an active workout. Complete it before reactivating another one."
            )

    return workout.update(db, db_obj=workout_obj, obj_in=workout_in)

@router.put("/{workout_id}/complete")
def complete_workout(
    *,
    db: Session = Depends(dependencies.get_db),
    workout_id: int,
    current_user: User = Depends(dependencies.get_current_active_user),
) -> Any:
    """Marca un entrenamiento como completado."""
    workout_obj = workout.get(db, id=workout_id)
    if not workout_obj:
        raise HTTPException(status_code=404, detail="Workout not found")
    if workout_obj.user_id != current_user.id:
        raise HTTPException(status_code=403, detail="Not enough permissions")
    if workout_obj.completed_at:
        raise HTTPException(
            status_code=400,
            detail="Workout already completed")

    workout.update(db, db_obj=workout_obj, obj_in={"completed_at": func.now()})
    return {"message": "Workout completed successfully"}


@router.delete("/{workout_id}")
def cancel_workout(
    *,
    db: Session = Depends(dependencies.get_db),
    workout_id: int,
    current_user: User = Depends(dependencies.get_current_active_user),
) -> Any:
    """Cancela un entrenamiento no completado."""
    workout_obj = workout.get(db, id=workout_id)
    if not workout_obj:
        raise HTTPException(status_code=404, detail="Workout not found")
    if workout_obj.user_id != current_user.id:
        raise HTTPException(status_code=403, detail="Not enough permissions")
    if workout_obj.completed_at:
        raise HTTPException(status_code=400,
                            detail="Cannot cancel a completed workout")

    workout.cancel_workout(db, workout_id=workout_id)
    return {"message": "Workout cancelled and removed successfully"}


@router.get("/history", response_model=List[WorkoutSchema])
def get_workout_history(
    *,
    db: Session = Depends(dependencies.get_db),
    skip: int = 0,
    limit: int = 100,
    current_user: User = Depends(dependencies.get_current_active_user),
) -> Any:
    """Obtiene el historial de entrenamientos completados del usuario."""
    return workout.get_completed_by_user(
        db, user_id=current_user.id, skip=skip, limit=limit)


@router.get("/{workout_id}", response_model=WorkoutSchema)
def read_workout(
    *,
    db: Session = Depends(dependencies.get_db),
    workout_id: int,
    current_user: User = Depends(dependencies.get_current_active_user),
) -> Any:
    """Obtiene un entrenamiento específico por su ID."""
    workout_obj = workout.get(db, id=workout_id)
    if not workout_obj:
        raise HTTPException(status_code=404, detail="Workout not found")
    if workout_obj.user_id != current_user.id:
        raise HTTPException(status_code=403, detail="Not enough permissions")
    return workout_obj


@router.post("/{workout_id}/exercises", response_model=WorkoutExerciseSchema)
def add_exercise_to_workout(
    *,
    db: Session = Depends(dependencies.get_db),
    workout_id: int,
    exercise_in: WorkoutExerciseCreate,
    current_user: User = Depends(dependencies.get_current_active_user),
) -> Any:
    """Agrega un ejercicio a un entrenamiento."""
    workout_obj = workout.get(db, id=workout_id)
    if not workout_obj:
        raise HTTPException(status_code=404, detail="Workout not found")
    if workout_obj.user_id != current_user.id:
        raise HTTPException(status_code=403, detail="Not enough permissions")
    if workout_obj.completed_at:
        raise HTTPException(status_code=400, detail="Cannot modify completed workout")

    try:
        incoming = exercise_in.model_dump(exclude_unset=True)  # pydantic v2
    except Exception:
        incoming = exercise_in.dict(exclude_unset=True)  # pydantic v1 fallback

    sets_value = incoming.get("sets", []) or []

    exercise_data = SimpleNamespace(**incoming, sets=sets_value)

    return workout.add_exercise_to_workout(
        db, workout_id=workout_id, exercise_data=exercise_data)


@router.post("/{workout_id}/exercises/{exercise_id}/sets",
             response_model=ExerciseSetSchema)
def add_set_to_exercise(
    *,
    db: Session = Depends(dependencies.get_db),
    workout_id: int,
    exercise_id: int,
    set_in: ExerciseSetCreate,
    current_user: User = Depends(dependencies.get_current_active_user),
) -> Any:
    """Agrega un nuevo set a un ejercicio dentro de un entrenamiento."""
    workout_obj = workout.get(db, id=workout_id)
    if not workout_obj:
        raise HTTPException(status_code=404, detail="Workout not found")
    if workout_obj.user_id != current_user.id:
        raise HTTPException(status_code=403, detail="Not enough permissions")
    if workout_obj.completed_at:
        raise HTTPException(status_code=400,
                            detail="Cannot modify completed workout")

    try:
        return workout.add_set_to_exercise(
            db, workout_id=workout_id, exercise_id=exercise_id, set_data=set_in
        )
    except ValueError as e:
        raise HTTPException(status_code=404, detail=str(e)) from e


@router.put("/{workout_id}/exercises/{exercise_id}/sets/{set_id}",
            response_model=ExerciseSetSchema)
def update_exercise_set(
    *,
    db: Session = Depends(dependencies.get_db),
    workout_id: int,
    exercise_id: int,
    set_id: int,
    set_in: ExerciseSetUpdate,
    current_user: User = Depends(dependencies.get_current_active_user),
) -> Any:
    """Actualiza los datos de un set de ejercicio existente."""
    workout_obj = workout.get(db, id=workout_id)
    if not workout_obj:
        raise HTTPException(status_code=404, detail="Workout not found")
    if workout_obj.user_id != current_user.id:
        raise HTTPException(status_code=403, detail="Not enough permissions")

    try:
        return workout.update_exercise_set(
            db, workout_id=workout_id, exercise_id=exercise_id, set_id=set_id, set_data=set_in
        )
    except ValueError as e:
        raise HTTPException(status_code=404, detail=str(e)) from e


@router.delete("/{workout_id}/exercises/{exercise_id}/sets/{set_id}")
def delete_exercise_set(
    *,
    db: Session = Depends(dependencies.get_db),
    workout_id: int,
    exercise_id: int,
    set_id: int,
    current_user: User = Depends(dependencies.get_current_active_user),
) -> Any:
    """Elimina un set de un ejercicio dentro de un entrenamiento."""
    workout_obj = workout.get(db, id=workout_id)
    if not workout_obj:
        raise HTTPException(status_code=404, detail="Workout not found")
    if workout_obj.user_id != current_user.id:
        raise HTTPException(status_code=403, detail="Not enough permissions")
    if workout_obj.completed_at:
        raise HTTPException(status_code=400,
                            detail="Cannot modify completed workout")

    try:
        workout.delete_exercise_set(
            db, workout_id=workout_id, exercise_id=exercise_id, set_id=set_id
        )
        return {"message": "Exercise set deleted successfully"}
    except ValueError as e:
        raise HTTPException(status_code=404, detail=str(e)) from e


@router.get("/{workout_id}/progression/{exercise_id}")
def get_exercise_progression(
    *,
    db: Session = Depends(dependencies.get_db),
    workout_id: int,
    exercise_id: int,
    current_user: User = Depends(dependencies.get_current_active_user),
) -> Any:
    """Obtiene los datos de progreso de un ejercicio a lo largo de los entrenamientos."""
    progression_data = workout.get_exercise_progression(
        db, user_id=current_user.id, exercise_id=exercise_id, limit=10
    )
    return {"exercise_id": exercise_id, "progression": progression_data}


@router.put("/{workout_id}/notes")
def update_workout_notes(
    *,
    db: Session = Depends(dependencies.get_db),
    workout_id: int,
    notes_data: WorkoutNotesUpdate,
    current_user: User = Depends(dependencies.get_current_active_user),
) -> Any:
    """Actualiza las notas generales de un entrenamiento."""
    workout_obj = workout.get(db, id=workout_id)
    if not workout_obj:
        raise HTTPException(status_code=404, detail="Workout not found")
    if workout_obj.user_id != current_user.id:
        raise HTTPException(status_code=403, detail="Not enough permissions")

    workout.update(
        db, db_obj=workout_obj, obj_in={
            "notes": notes_data.notes})
    return {"message": "Workout notes updated successfully"}


@router.put("/{workout_id}/exercises/{exercise_id}/notes",
            response_model=WorkoutExerciseSchema)
def update_exercise_notes(
    *,
    db: Session = Depends(dependencies.get_db),
    workout_id: int,
    exercise_id: int,
    notes_data: WorkoutNotesUpdate,
    current_user: User = Depends(dependencies.get_current_active_user),
) -> Any:
    """Actualiza las notas asociadas a un ejercicio dentro de un entrenamiento."""
    workout_obj = workout.get(db, id=workout_id)
    if not workout_obj:
        raise HTTPException(status_code=404, detail="Workout not found")
    if workout_obj.user_id != current_user.id:
        raise HTTPException(status_code=403, detail="Not enough permissions")

    try:
        incoming = notes_data.model_dump(exclude_unset=True)  # pydantic v2
    except Exception:
        incoming = notes_data.dict(exclude_unset=True)       # fallback pydantic v1

    notes = incoming.get("notes", "")
    if notes is None:
        notes = ""
    else:
        notes = str(notes)

    try:
        return workout.update_exercise_notes(
            db, workout_id=workout_id, exercise_id=exercise_id, notes=notes
        )
    except ValueError as e:
        raise HTTPException(status_code=404, detail=str(e)) from e