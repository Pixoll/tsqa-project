import { api } from "@/api";

import  {
  type ExerciseSetCreate,
  type ExerciseSetUpdate,
  type Result,
  type Workout,
  type WorkoutCreate,
  type WorkoutExerciseCreate
} from "@/api";
import {
  createContext,
  type JSX,
  type ReactNode,
  useCallback,
  useContext,
  useEffect,
  useEffectEvent,
  useState
} from "react";

type ActiveWorkoutContextType = {
  // State
  activeWorkout: Workout | null;
  loading: boolean;
  error: string | null;
  workoutTimer: number; // seconds since workout started

  // Actions
  loadActiveWorkout: () => Promise<void>;
  startWorkout: (workoutData: WorkoutCreate) => Promise<Result<undefined>>;
  startWorkoutFromTemplate: (templateId: number, workoutData: WorkoutCreate) => Promise<Result<undefined>>;
  completeWorkout: () => Promise<Result<undefined>>;
  cancelWorkout: () => Promise<Result<undefined>>;
  updateWorkoutNotes: (notes: string) => Promise<Result<undefined>>;

  // Exercise management
  addExerciseToWorkout: (exerciseData: WorkoutExerciseCreate) => Promise<Result<undefined>>;
  updateExerciseNotes: (workoutExerciseId: number, notes: string) => Promise<Result<undefined>>;

  // Set management
  addSet: (workoutExerciseId: number, setData: ExerciseSetCreate) => Promise<Result<undefined>>;
  updateSet: (workoutExerciseId: number, setId: number, setData: ExerciseSetUpdate) => Promise<Result<undefined>>;
  deleteSet: (workoutExerciseId: number, setId: number) => Promise<Result<undefined>>;
  completeSet: (workoutExerciseId: number, setId: number) => Promise<Result<undefined>>;

  // Utility
  refreshActiveWorkout: () => Promise<Result<undefined>>;
  clearError: () => void;
};

const ActiveWorkoutContext = createContext<ActiveWorkoutContextType | undefined>(undefined);

export const useActiveWorkout = (): ActiveWorkoutContextType => {
  const context = useContext(ActiveWorkoutContext);
  if (!context) {
    throw new Error("useActiveWorkout must be used within an ActiveWorkoutProvider");
  }
  return context;
};

type ActiveWorkoutProviderProps = {
  children: ReactNode;
};

export function ActiveWorkoutProvider({ children }: ActiveWorkoutProviderProps): JSX.Element {
  const [activeWorkout, setActiveWorkout] = useState<Workout | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [workoutTimer, setWorkoutTimer] = useState(0);
  const [timerInterval, setTimerInterval] = useState<number | null>(null);

  const calculateTimer = useCallback((workout: Workout) => {
    if (workout.started_at) {
      const startTime = new Date(workout.started_at).getTime();
      const currentTime = new Date().getTime();
      const elapsedSeconds = Math.floor((currentTime - startTime) / 1000);
      setWorkoutTimer(elapsedSeconds);
    }
  }, []);

  const loadActiveWorkout = useCallback(async () => {
    setLoading(true);

    try {
      const result = await api.getActiveWorkoutApiWorkoutsActiveGet();

      if (result.error) {
        console.error("Failed to load active workout:", result.error);
        setActiveWorkout(null);
      } else if (result.data) {
        setActiveWorkout(result.data);
        calculateTimer(result.data);
      }
    } catch (err) {
      console.error("Failed to load active workout:", err);
      setActiveWorkout(null);
    } finally {
      setLoading(false);
    }
  }, [calculateTimer]);

  const startTimer = useEffectEvent(() => {
    if (timerInterval) return;

    const interval = setInterval(() => {
      setWorkoutTimer(prev => prev + 1);
    }, 1000);

    setTimerInterval(interval);
  });

  const stopTimer = useEffectEvent(() => {
    if (timerInterval) {
      clearInterval(timerInterval);
      setTimerInterval(null);
    }
  });

  // Load active workout on mount
  useEffect(() => {
    void loadActiveWorkout();
  }, [loadActiveWorkout]);

  // Timer effect
  useEffect(() => {
    if (activeWorkout && !activeWorkout.completed_at) {
      startTimer();
    } else {
      stopTimer();
    }

    return () => {
      stopTimer();
    };
  }, [activeWorkout]);

  const startWorkout = useCallback(async (workoutData: WorkoutCreate): Promise<Result<undefined>> => {
    setLoading(true);
    setError(null);

    try {
      const result = await api.createWorkoutApiWorkoutsPost({
        body: workoutData,
      });

      if (result.error) {
        const errorMessage = api.parseError(result.error, "Failed to start workout");

        setLoading(false);
        setError(errorMessage);

        return {
          ok: false,
          error: errorMessage,
        };
      }

      setActiveWorkout(result.data);
      setWorkoutTimer(0);
      setLoading(false);

      return {
        ok: true,
        data: undefined,
      };
    } catch (error) {
      const errorMessage = api.parseError(error, "Failed to start workout");

      setLoading(false);
      setError(errorMessage);

      return {
        ok: false,
        error: errorMessage,
      };
    }
  }, []);

  const startWorkoutFromTemplate = useCallback(async (
    templateId: number,
    workoutData: WorkoutCreate
  ): Promise<Result<undefined>> => {
    setLoading(true);
    setError(null);

    try {
      const result = await api.createWorkoutFromTemplateApiWorkoutsTemplatesTemplateIdCreateWorkoutPost({
        path: {
          template_id: templateId,
        },
        body: workoutData,
      });

      if (result.error) {
        const errorMessage = api.parseError(result.error, "Failed to start workout from template");

        setLoading(false);
        setError(errorMessage);

        return {
          ok: false,
          error: errorMessage,
        };
      }

      setActiveWorkout(result.data);
      setWorkoutTimer(0);
      setLoading(false);

      return {
        ok: true,
        data: undefined,
      };
    } catch (error) {
      const errorMessage = api.parseError(error, "Failed to start workout from template");

      setLoading(false);
      setError(errorMessage);

      return {
        ok: false,
        error: errorMessage,
      };
    }
  }, []);

  const completeWorkout = useCallback(async (): Promise<Result<undefined>> => {
    if (!activeWorkout) {
      return {
        ok: false,
        error: "No active workout",
      };
    }

    setLoading(true);
    setError(null);

    try {
      const result = await api.completeWorkoutApiWorkoutsWorkoutIdCompletePut({
        path: {
          workout_id: activeWorkout.id,
        },
      });

      if (result.error) {
        const errorMessage = api.parseError(result.error, "Failed to complete workout");

        setLoading(false);
        setError(errorMessage);

        return {
          ok: false,
          error: errorMessage,
        };
      }

      setActiveWorkout(null);
      setWorkoutTimer(0);
      setLoading(false);

      return {
        ok: true,
        data: undefined,
      };
    } catch (error) {
      const errorMessage = api.parseError(error, "Failed to complete workout");

      setLoading(false);
      setError(errorMessage);

      return {
        ok: false,
        error: errorMessage,
      };
    }
  }, [activeWorkout]);

  const cancelWorkout = useCallback(async (): Promise<Result<undefined>> => {
    if (!activeWorkout) {
      return {
        ok: false,
        error: "No active workout",
      };
    }

    setLoading(true);
    setError(null);

    try {
      const result = await api.cancelWorkoutApiWorkoutsWorkoutIdDelete({
        path: {
          workout_id: activeWorkout.id,
        },
      });

      if (result.error) {
        const errorMessage = api.parseError(result.error, "Failed to cancel workout");

        setLoading(false);
        setError(errorMessage);

        return {
          ok: false,
          error: errorMessage,
        };
      }

      setActiveWorkout(null);
      setWorkoutTimer(0);
      setLoading(false);

      if (timerInterval) {
        clearInterval(timerInterval);
        setTimerInterval(null);
      }

      return {
        ok: true,
        data: undefined,
      };
    } catch (error) {
      const errorMessage = api.parseError(error, "Failed to cancel workout");

      setLoading(false);
      setError(errorMessage);

      return {
        ok: false,
        error: errorMessage,
      };
    }
  }, [activeWorkout, timerInterval]);

  const updateWorkoutNotes = useCallback(async (notes: string): Promise<Result<undefined>> => {
    if (!activeWorkout) {
      return {
        ok: false,
        error: "No active workout",
      };
    }

    setError(null);

    try {
      const result = await api.updateWorkoutNotesApiWorkoutsWorkoutIdNotesPut({
        path: {
          workout_id: activeWorkout.id,
        },
        body: {
          notes,
        },
      });

      if (result.error) {
        const errorMessage = api.parseError(result.error, "Failed to update workout notes");

        setError(errorMessage);

        return {
          ok: false,
          error: errorMessage,
        };
      }

      setActiveWorkout({
        ...activeWorkout,
        notes,
      });

      return {
        ok: true,
        data: undefined,
      };
    } catch (error) {
      const errorMessage = api.parseError(error, "Failed to update workout notes");

      setError(errorMessage);

      return {
        ok: false,
        error: errorMessage,
      };
    }
  }, [activeWorkout]);

  const addExerciseToWorkout = useCallback(async (exerciseData: WorkoutExerciseCreate): Promise<Result<undefined>> => {
    if (!activeWorkout) {
      return {
        ok: false,
        error: "No active workout",
      };
    }

    setError(null);

    try {
      const result = await api.addExerciseToWorkoutApiWorkoutsWorkoutIdExercisesPost({
        path: {
          workout_id: activeWorkout.id,
        },
        body: exerciseData,
      });

      if (result.error) {
        const errorMessage = api.parseError(result.error, "Failed to add exercise to workout");

        setError(errorMessage);

        return {
          ok: false,
          error: errorMessage,
        };
      }

      setActiveWorkout(prev => {
        if (!prev) return prev;
        return {
          ...prev,
          workout_exercises: [...(prev.workout_exercises ?? []), result.data]
        };
      });

      return {
        ok: true,
        data: undefined,
      };
    } catch (error) {
      const errorMessage = api.parseError(error, "Failed to add exercise to workout");

      setError(errorMessage);

      return {
        ok: false,
        error: errorMessage,
      };
    }
  }, [activeWorkout]);

  const updateExerciseNotes = useCallback(async (
    workoutExerciseId: number,
    notes: string
  ): Promise<Result<undefined>> => {
    if (!activeWorkout) {
      return {
        ok: false,
        error: "No active workout",
      };
    }

    setError(null);

    try {
      const result = await api.updateExerciseNotesApiWorkoutsWorkoutIdExercisesExerciseIdNotesPut({
        path: {
          workout_id: activeWorkout.id,
          exercise_id: workoutExerciseId,
        },
        body: {
          notes,
        },
      });

      if (result.error) {
        const errorMessage = api.parseError(result.error, "Failed to update exercise notes");

        setError(errorMessage);

        return {
          ok: false,
          error: errorMessage,
        };
      }

      setActiveWorkout(prev => {
        if (!prev) return prev;
        return {
          ...prev,
          workout_exercises: prev.workout_exercises?.map(we =>
            we.id === workoutExerciseId ? result.data : we
          ) ?? []
        };
      });

      return {
        ok: true,
        data: undefined,
      };
    } catch (error) {
      const errorMessage = api.parseError(error, "Failed to update exercise notes");

      setError(errorMessage);

      return {
        ok: false,
        error: errorMessage,
      };
    }
  }, [activeWorkout]);

  const addSet = useCallback(async (
    workoutExerciseId: number,
    setData: ExerciseSetCreate
  ): Promise<Result<undefined>> => {
    if (!activeWorkout) {
      return {
        ok: false,
        error: "No active workout",
      };
    }

    setError(null);

    try {
      const result = await api.addSetToExerciseApiWorkoutsWorkoutIdExercisesExerciseIdSetsPost({
        path: {
          workout_id: activeWorkout.id,
          exercise_id: workoutExerciseId,
        },
        body: setData,
      });

      if (result.error) {
        const errorMessage = api.parseError(result.error, "Failed to add set");

        setError(errorMessage);

        return {
          ok: false,
          error: errorMessage,
        };
      }

      setActiveWorkout(prev => {
        if (!prev) return prev;
        return {
          ...prev,
          workout_exercises: prev.workout_exercises?.map(we =>
            we.id === workoutExerciseId
              ? { ...we, sets: [...(we.sets ?? []), result.data] }
              : we
          ) ?? []
        };
      });

      return {
        ok: true,
        data: undefined,
      };
    } catch (error) {
      const errorMessage = api.parseError(error, "Failed to add set");

      setError(errorMessage);

      return {
        ok: false,
        error: errorMessage,
      };
    }
  }, [activeWorkout]);

  const updateSet = useCallback(async (
    workoutExerciseId: number,
    setId: number,
    setData: ExerciseSetUpdate
  ): Promise<Result<undefined>> => {
    if (!activeWorkout) {
      return {
        ok: false,
        error: "No active workout",
      };
    }

    setError(null);

    try {
      const result = await api.updateExerciseSetApiWorkoutsWorkoutIdExercisesExerciseIdSetsSetIdPut({
        path: {
          workout_id: activeWorkout.id,
          exercise_id: workoutExerciseId,
          set_id: setId,
        },
        body: setData,
      });

      if (result.error) {
        const errorMessage = api.parseError(result.error, "Failed to update set");

        setError(errorMessage);

        return {
          ok: false,
          error: errorMessage,
        };
      }

      setActiveWorkout(prev => {
        if (!prev) return prev;
        return {
          ...prev,
          workout_exercises: prev.workout_exercises?.map(we =>
            we.id === workoutExerciseId
              ? {
                ...we,
                sets: we.sets?.map(set =>
                  set.id === setId ? result.data : set
                ) ?? []
              }
              : we
          ) ?? []
        };
      });

      return {
        ok: true,
        data: undefined,
      };
    } catch (error) {
      const errorMessage = api.parseError(error, "Failed to update set");

      setError(errorMessage);

      return {
        ok: false,
        error: errorMessage,
      };
    }
  }, [activeWorkout]);

  const deleteSet = useCallback(async (workoutExerciseId: number, setId: number): Promise<Result<undefined>> => {
    if (!activeWorkout) {
      return {
        ok: false,
        error: "No active workout",
      };
    }

    setError(null);

    try {
      const result = await api.deleteExerciseSetApiWorkoutsWorkoutIdExercisesExerciseIdSetsSetIdDelete({
        path: {
          workout_id: activeWorkout.id,
          exercise_id: workoutExerciseId,
          set_id: setId,
        },
      });

      if (result.error) {
        const errorMessage = api.parseError(result.error, "Failed to delete set");

        setError(errorMessage);

        return {
          ok: false,
          error: errorMessage,
        };
      }

      setActiveWorkout(prev => {
        if (!prev) return prev;
        return {
          ...prev,
          workout_exercises: prev.workout_exercises?.map(we =>
            we.id === workoutExerciseId
              ? {
                ...we,
                sets: we.sets?.filter(set => set.id !== setId) ?? []
              }
              : we
          ) ?? []
        };
      });

      return {
        ok: true,
        data: undefined,
      };
    } catch (error) {
      const errorMessage = api.parseError(error, "Failed to delete set");

      setError(errorMessage);

      return {
        ok: false,
        error: errorMessage,
      };
    }
  }, [activeWorkout]);

  const completeSet = useCallback(async (workoutExerciseId: number, setId: number): Promise<Result<undefined>> => {
    return await updateSet(workoutExerciseId, setId, { completed: true });
  }, [updateSet]);

  const refreshActiveWorkout = useCallback(async (): Promise<Result<undefined>> => {
    if (!activeWorkout) {
      return {
        ok: true,
        data: undefined,
      };
    }

    setError(null);

    try {
      const result = await api.readWorkoutApiWorkoutsWorkoutIdGet({
        path: {
          workout_id: activeWorkout.id
        },
      });

      if (result.error) {
        const errorMessage = api.parseError(result.error, "Failed to refresh workout");

        setError(errorMessage);

        return {
          ok: false,
          error: errorMessage,
        };
      }

      setActiveWorkout(result.data);
      calculateTimer(result.data);

      return {
        ok: true,
        data: undefined,
      };
    } catch (error) {
      const errorMessage = api.parseError(error, "Failed to refresh workout");

      setError(errorMessage);

      return {
        ok: false,
        error: errorMessage,
      };
    }
  }, [activeWorkout, calculateTimer]);

  const clearError = () => {
    setError(null);
  };

  const value: ActiveWorkoutContextType = {
    activeWorkout,
    loading,
    error,
    workoutTimer,
    loadActiveWorkout,
    startWorkout,
    startWorkoutFromTemplate,
    completeWorkout,
    cancelWorkout,
    updateWorkoutNotes,
    addExerciseToWorkout,
    updateExerciseNotes,
    addSet,
    updateSet,
    deleteSet,
    completeSet,
    refreshActiveWorkout,
    clearError,
  };

  return (
    <ActiveWorkoutContext.Provider value={value}>
      {children}
    </ActiveWorkoutContext.Provider>
  );
}
