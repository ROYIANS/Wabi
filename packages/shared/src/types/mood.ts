export type MoodTag =
  | 'happy'
  | 'calm'
  | 'tired'
  | 'anxious'
  | 'sad'
  | 'energetic'
  | 'focused'
  | 'stressed'
  | 'grateful'
  | 'motivated';

export interface MoodRecord {
  id: string;
  userId: string;
  score: number;
  tags: MoodTag[];
  note: string | null;
  date: string;
  createdAt: string;
}

export interface CreateMoodRecordDto {
  score: number;
  tags?: MoodTag[];
  note?: string;
  date: string;
}
