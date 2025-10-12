import type { Exercise, ExerciseCreate, ExerciseUpdate } from "../types/exercise";
import { api } from "./api";

export const exerciseService = {
  async getExercises(skip = 0, limit = 100): Promise<Exercise[]> {
    const response = await api.get(`/exercises?skip=${skip}&limit=${limit}`);
    return response.data as Exercise[];
  },

  async getExercise(exerciseId: number): Promise<Exercise> {
    const response = await api.get(`/exercises/${exerciseId}`);
    return response.data as Exercise;
  },

  async createExercise(exerciseData: ExerciseCreate): Promise<Exercise> {
    const response = await api.post("/exercises", exerciseData);
    return response.data as Exercise;
  },

  async updateExercise(exerciseId: number, exerciseData: ExerciseUpdate): Promise<Exercise> {
    const response = await api.put(`/exercises/${exerciseId}`, exerciseData);
    return response.data as Exercise;
  },

  async deleteExercise(exerciseId: number): Promise<void> {
    await api.delete(`/exercises/${exerciseId}`);
  },
};
