export interface DietAnalysis {
  estimatedCalories: number;
  protein: number | null;
  carbs: number | null;
  fat: number | null;
  items: Array<{
    name: string;
    calories: number;
    portion: string;
  }>;
  notes: string;
  warnings: string[];
}

export interface AnalyzeDietDto {
  imageBase64: string;
  mimeType: string;
  context?: string;
}

export interface ScheduleAdjustmentRequest {
  date: string;
  completionRate: number;
  moodScore: number | null;
  weightTrend: 'up' | 'down' | 'stable' | null;
  pendingItems: Array<{
    id: string;
    title: string;
    startAt: string;
    type: string;
  }>;
}

export interface ScheduleAdjustmentResponse {
  adjustments: Array<{
    itemId: string;
    newStartAt: string;
    reason: string;
  }>;
  summary: string;
}
