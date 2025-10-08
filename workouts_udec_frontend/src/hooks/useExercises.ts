import { useState, useEffect, useCallback } from 'react';
import { exerciseService } from '../services/exerciseService';
import type { Exercise, ExerciseCreate } from '../types/exercise';

type UseExercisesReturn = {
  exercises: Exercise[];
  loading: boolean;
  error: string;
  loadExercises: () => Promise<void>;
  createExercise: (exerciseData: ExerciseCreate) => Promise<void>;
  updateExercise: (id: number, exerciseData: Partial<Exercise>) => Promise<void>;
  deleteExercise: (id: number) => Promise<void>;
  clearError: () => void;
}

export const useExercises = (): UseExercisesReturn => {
  const [exercises, setExercises] = useState<Exercise[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadExercises = useCallback(async () => {
    try {
      setLoading(true);
      setError('');
      const data = await exerciseService.getExercises(0, 1000);
      setExercises(data);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to load exercises';
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  }, []);

  const createExercise = useCallback(async (exerciseData: ExerciseCreate) => {
    const newExercise = await exerciseService.createExercise(exerciseData);
    setExercises(prev => [...prev, newExercise]);
  }, []);

  const updateExercise = useCallback(async (id: number, exerciseData: Partial<Exercise>) => {
    const updatedExercise = await exerciseService.updateExercise(id, exerciseData);
    setExercises(prev => prev.map(e => e.id === id ? updatedExercise : e));
  }, []);

  const deleteExercise = useCallback(async (id: number) => {
    await exerciseService.deleteExercise(id);
    setExercises(prev => prev.filter(e => e.id !== id));
  }, []);

  const clearError = useCallback(() => {
    setError('');
  }, []);

  useEffect(() => {
    void loadExercises();
  }, [loadExercises]);

  return {
    exercises,
    loading,
    error,
    loadExercises,
    createExercise,
    updateExercise,
    deleteExercise,
    clearError,
  };
};