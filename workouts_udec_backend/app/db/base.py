from app.db.base_class import Base

from app.models import user as user_model  # noqa: F401
from app.models import exercise as exercise_model  # noqa: F401
from app.models import workout as workout_model  # noqa: F401

metadata = Base.metadata


def create_tables(engine) -> None:
    metadata.create_all(bind=engine)


if __name__ == "__main__":
    try:
        from app.db.session import engine
        create_tables(engine)
        print("Tablas creadas correctamente.")
    except Exception as e:
        print("Error creando tablas:", e)
