import  {api, type Exercise, type ExerciseCreate, type ExerciseUpdate, type Result } from "@/api";
import { useCallback, useEffect, useState } from "react";

type UseExercisesReturn = {
  exercises: Exercise[];
  loading: boolean;
  loadError: string;
  loadExercises: () => Promise<void>;
  createExercise: (exerciseData: ExerciseCreate) => Promise<Result<Exercise>>;
  updateExercise: (id: number, exerciseData: Partial<Exercise>) => Promise<Result<Exercise>>;
  deleteExercise: (id: number) => Promise<Result<undefined>>;
};

export function useExercises(): UseExercisesReturn {
  const [exercises, setExercises] = useState<Exercise[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");

  const loadExercises = useCallback(async () => {
    setLoading(true);
    setLoadError("");

    try {
      const result = await api.readExercisesApiExercisesGet({
        query: {
          skip: 0,
          limit: 1000,
        },
      });

      if (result.error) {
        setLoadError(api.parseError(result.error, "Failed to load exercises"));
      } else {
        setExercises(result.data);
      }
    } catch (error) {
      setLoadError(api.parseError(error, "Failed to load exercises"));
    } finally {
      setLoading(false);
    }
  }, []);

  const createExercise = useCallback(async (exerciseData: ExerciseCreate): Promise<Result<Exercise>> => {
    try {
      const result = await api.createExerciseApiExercisesPost({
        body: exerciseData,
      });

      if (!result.data) {
        return {
          ok: false,
          error: api.parseError(result.error, "Failed to create exercise"),
        };
      }

      setExercises(prev => [...prev, result.data]);

      return {
        ok: true,
        data: result.data,
      };
    } catch (error) {
      return {
        ok: false,
        error: api.parseError(error, "Failed to create exercise"),
      };
    }
  }, []);

  const updateExercise = useCallback(async (id: number, exerciseData: ExerciseUpdate): Promise<Result<Exercise>> => {
    try {
      const result = await api.updateExerciseApiExercisesExerciseIdPut({
        path: {
          exercise_id: id,
        },
        body: exerciseData,
      });

      if (!result.data) {
        return {
          ok: false,
          error: api.parseError(result.error, "Failed to update exercise"),
        };
      }

      setExercises(prev => prev.map(e => e.id === id ? result.data : e));

      return {
        ok: true,
        data: result.data,
      };
    } catch (error) {
      return {
        ok: false,
        error: api.parseError(error, "Failed to update exercise"),
      };
    }
  }, []);

  const deleteExercise = useCallback(async (id: number): Promise<Result<undefined>> => {
    try {
      const result = await api.deleteExerciseApiExercisesExerciseIdDelete({
        path: {
          exercise_id: id,
        },
      });

      if (result.error) {
        return {
          ok: false,
          error: api.parseError(result.error, "Failed to delete exercise"),
        };
      }

      setExercises(prev => prev.filter(e => e.id !== id));

      return {
        ok: true,
        data: undefined,
      };
    } catch (error) {
      return {
        ok: false,
        error: api.parseError(error, "Failed to delete exercise"),
      };
    }
  }, []);

  useEffect(() => {
    void loadExercises();
  }, [loadExercises]);

  return {
    exercises,
    loading,
    loadError,
    loadExercises,
    createExercise,
    updateExercise,
    deleteExercise,
  };
}
