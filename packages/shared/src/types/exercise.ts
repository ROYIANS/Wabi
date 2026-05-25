export type ExerciseType =
  | 'dumbbell'
  | 'resistance-band'
  | 'yoga'
  | 'walk'
  | 'desk-stretch'
  | 'stairs'
  | 'other';

export type ExerciseIntensity = 'low' | 'medium' | 'high';

export interface ExerciseLog {
  id: string;
  userId: string;
  type: ExerciseType;
  durationMins: number;
  intensity: ExerciseIntensity | null;
  note: string | null;
  loggedAt: string;
  createdAt: string;
}

export interface CreateExerciseLogDto {
  type: ExerciseType;
  durationMins: number;
  intensity?: ExerciseIntensity;
  note?: string;
  loggedAt?: string;
}
