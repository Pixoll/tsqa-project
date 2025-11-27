"""Módulo CRUD para la gestión de usuarios y sus relaciones asociadas."""

from typing import Any, Dict, Optional, Union
from sqlalchemy.orm import Session

from app.core.security import get_password_hash, verify_password
from app.crud.base import CRUDBase
from app.models.user import User
from app.schemas.user import UserCreate, UserUpdate
from app.models.workout import Workout, WorkoutExercise, ExerciseSet, WorkoutTemplate


class CRUDUser(CRUDBase[User, UserCreate, UserUpdate]):
    """Clase encargada de las operaciones CRUD relacionadas con usuarios."""

    def get_by_email(self, db: Session, *, email: str) -> Optional[User]:
        """Obtiene un usuario por su correo electrónico."""
        return db.query(User).filter(User.email == email).first()

    def get_by_username(self, db: Session, *, username: str) -> Optional[User]:
        """Obtiene un usuario por su nombre de usuario."""
        return db.query(User).filter(User.username == username).first()

    def create(self, db: Session, *, obj_in: UserCreate) -> User:
        """Crea un nuevo usuario con contraseña hasheada."""
        db_obj = User(
            email=obj_in.email,
            username=obj_in.username,
            hashed_password=get_password_hash(obj_in.password),
            full_name=obj_in.full_name,
            is_active=obj_in.is_active,
            is_admin=obj_in.is_admin,
        )
        db.add(db_obj)
        db.commit()
        db.refresh(db_obj)
        return db_obj

    def update(self, db: Session, *, db_obj: User,
               obj_in: Union[UserUpdate, Dict[str, Any]]) -> User:
        """Actualiza los datos de un usuario, manejando el hash de la contraseña si corresponde."""
        update_data = obj_in if isinstance(
            obj_in, dict) else obj_in.model_dump(
            exclude_unset=True)

        password = update_data.pop("password", None)
        if password:
            update_data["hashed_password"] = get_password_hash(password)

        return super().update(db, db_obj=db_obj, obj_in=update_data)

    def authenticate(self, db: Session, *, email: str,
                     password: str) -> Optional[User]:
        """Autentica un usuario verificando sus credenciales."""
        user = self.get_by_email(db, email=email)
        if not user or not verify_password(password, user.hashed_password):
            return None
        return user

    def is_active(self, user: User) -> bool:
        """Retorna si el usuario está activo."""
        return user.is_active

    def is_admin(self, user: User) -> bool:
        """Retorna si el usuario tiene privilegios de administrador."""
        return user.is_admin

    def delete_with_cascade(self, db: Session, *, user_id: int) -> None:
        """Delete user and all associated data in proper order to respect foreign key constraints."""
        # 1. Delete exercise sets for all user's workouts
        user_workout_ids = db.query(
            Workout.id).filter(
            Workout.user_id == user_id).subquery()
        workout_exercise_ids = db.query(WorkoutExercise.id).filter(
            WorkoutExercise.workout_id.in_(user_workout_ids)
        ).subquery()

        db.query(ExerciseSet).filter(
            ExerciseSet.workout_exercise_id.in_(workout_exercise_ids)
        ).delete(synchronize_session=False)

        # 2. Delete workout exercises
        db.query(WorkoutExercise).filter(
            WorkoutExercise.workout_id.in_(user_workout_ids)
        ).delete(synchronize_session=False)

        # 3. Delete workouts
        db.query(Workout).filter(Workout.user_id == user_id).delete()

        # 4. Delete workout templates created by user
        db.query(WorkoutTemplate).filter(
            WorkoutTemplate.created_by == user_id).delete()

        # 5. Finally delete the user
        self.remove(db, id=user_id)

        db.commit()


user = CRUDUser(User)
