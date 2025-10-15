import type { ExerciseType as ExerciseTypeEnum } from "./types.gen";

export const ExerciseType = {
  WEIGHT_BASED: "WEIGHT_BASED",
  TIME_BASED: "TIME_BASED"
} as const satisfies Record<ExerciseTypeEnum, ExerciseTypeEnum>;

export type ExerciseType = ExerciseTypeEnum;
